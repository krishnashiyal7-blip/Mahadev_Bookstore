const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const CATALOG_PRICES = require("./catalog-prices.json");

const ROOT = __dirname;
const PENDING_TTL_MS = 30 * 60 * 1000;
const RECEIPT_TTL_MS = 24 * 60 * 60 * 1000;
const pendingOrders = new Map();
const completedOrders = new Map();
const verifiedReceipts = new Map();
const emailRequestTimes = new Map();

function loadEnvironmentFile() {
  const envFile = path.join(ROOT, ".env");
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    const value = match[2].replace(/^(['"])(.*)\1$/, "$2");
    process.env[match[1]] = value;
  }
}

loadEnvironmentFile();

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const RAZORPAY_MODE = (process.env.RAZORPAY_MODE || "test").toLowerCase();
const BREVO_API_KEY = process.env.BREVO_API_KEY || "";
const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || "";
const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || "Mahadev Bookstore";

if (Boolean(KEY_ID) !== Boolean(KEY_SECRET)) {
  throw new Error("Set both RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.");
}
if (!["test", "live"].includes(RAZORPAY_MODE)) {
  throw new Error("RAZORPAY_MODE must be either test or live.");
}
if (KEY_ID && !(RAZORPAY_MODE === "test" && KEY_ID.startsWith("rzp_test_")) &&
  !(RAZORPAY_MODE === "live" && KEY_ID.startsWith("rzp_live_"))) {
  throw new Error(`Use Razorpay ${RAZORPAY_MODE === "live" ? "Live" : "Test Mode"} keys matching the configured RAZORPAY_MODE.`);
}
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function cleanExpiredEntries(now = Date.now()) {
  for (const [id, order] of pendingOrders) {
    if (now - order.createdAt > PENDING_TTL_MS) pendingOrders.delete(id);
  }
  for (const [id, order] of completedOrders) {
    if (now - order.expiresAt > 0) completedOrders.delete(id);
  }
  for (const [token, entry] of verifiedReceipts) {
    if (now - entry.expiresAt > 0) verifiedReceipts.delete(token);
  }
}

function calculateOrder(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
    throw new HttpError(400, "The order must contain between 1 and 50 book entries.");
  }
  const seen = new Set();
  const normalizedItems = items.map((item) => {
    if (!item || typeof item.id !== "string" || !Object.hasOwn(CATALOG_PRICES, item.id)) {
      throw new HttpError(400, "The order contains an unknown book.");
    }
    if (seen.has(item.id)) throw new HttpError(400, "Each book can only appear once in the order.");
    seen.add(item.id);
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      throw new HttpError(400, "Book quantities must be whole numbers from 1 to 99.");
    }
    const unitPrice = CATALOG_PRICES[item.id];
    return { id: item.id, quantity: item.quantity, unitPrice };
  });
  const totalRupees = normalizedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const amount = totalRupees * 100;
  if (!Number.isSafeInteger(amount) || amount < 100) {
    throw new HttpError(400, "The calculated order amount is invalid.");
  }
  return { items: normalizedItems, totalRupees, amount };
}

function requiredText(value, field, maxLength) {
  if (typeof value !== "string") throw new HttpError(400, `Enter a valid ${field}.`);
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) {
    throw new HttpError(400, `Enter a valid ${field}.`);
  }
  return normalized;
}

function validateCustomer(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Customer and delivery details are required.");
  }
  const name = requiredText(value.name, "name", 100);
  const email = requiredText(value.email, "email address", 254).toLowerCase();
  const accountEmail = requiredText(value.accountEmail || value.email, "account email", 254).toLowerCase();
  const phone = requiredText(value.phone, "mobile number", 24).replace(/[()\s-]/g, "");
  const address = requiredText(value.address, "delivery address", 300);
  const city = requiredText(value.city, "city", 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail)) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  if (!/^\+?[0-9]{7,15}$/.test(phone)) {
    throw new HttpError(400, "Enter a valid mobile number.");
  }
  return { name, email, accountEmail, phone, address, city };
}

function escapeEmailHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}

function requireBrevoConfig() {
  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) {
    throw new HttpError(503, "Email confirmations are not configured. Add Brevo settings to the server .env file.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(BREVO_SENDER_EMAIL)) {
    throw new HttpError(503, "The configured Brevo sender email address is invalid.");
  }
}

function limitEmailRequests(request) {
  const now = Date.now();
  const address = request.socket.remoteAddress || "unknown";
  const recent = (emailRequestTimes.get(address) || []).filter((timestamp) => now - timestamp < 60_000);
  if (recent.length >= 10) throw new HttpError(429, "Too many email requests. Please try again later.");
  recent.push(now);
  emailRequestTimes.set(address, recent);
  if (emailRequestTimes.size > 2000) {
    for (const [key, timestamps] of emailRequestTimes) {
      if (!timestamps.some((timestamp) => now - timestamp < 60_000)) emailRequestTimes.delete(key);
    }
  }
}

async function sendBrevoEmail({ email, subject, htmlContent }) {
  requireBrevoConfig();
  let response;
  try {
    response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        sender: { email: BREVO_SENDER_EMAIL, name: BREVO_SENDER_NAME },
        to: [{ email }],
        subject,
        htmlContent
      }),
      signal: AbortSignal.timeout(15000)
    });
  } catch (error) {
    console.error("Brevo email request failed:", error.message);
    throw new HttpError(502, "Brevo could not send the confirmation email. Please try again later.");
  }
  if (!response.ok) {
    console.error("Brevo email request failed with status", response.status);
    throw new HttpError(502, "Brevo could not send the confirmation email. Please try again later.");
  }
}

function validateNotificationCustomer(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Customer details are required.");
  }
  const name = requiredText(value.name, "name", 100);
  const email = requiredText(value.email, "email address", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  return { name, email };
}

async function sendRegistrationEmail(body) {
  const customer = validateNotificationCustomer(body);
  const safeName = escapeEmailHtml(customer.name);
  await sendBrevoEmail({
    email: customer.email,
    subject: "Welcome to Mahadev Bookstore",
    htmlContent: `<div style="font-family:Arial,sans-serif;color:#172D4D"><h1>Welcome, ${safeName}!</h1><p>Your Mahadev Bookstore account was created successfully.</p><p>We’re glad to help you find your next great read.</p></div>`
  });
}

async function sendOrderConfirmation(body, paymentStatus) {
  const customer = validateNotificationCustomer(body?.customer);
  const orderId = requiredText(body?.orderId, "order ID", 64);
  if (!/^[A-Za-z0-9-]+$/.test(orderId)) throw new HttpError(400, "Enter a valid order ID.");
  const calculated = calculateOrder(body?.items);
  if (!Array.isArray(body.items) || body.items.some((item) =>
    typeof item.title !== "string" || !item.title.trim() || item.title.length > 200 ||
    (item.author !== undefined && (typeof item.author !== "string" || item.author.length > 200))
  )) {
    throw new HttpError(400, "The order must include valid book details.");
  }
  const lines = body.items.map((item, index) => {
    const book = escapeEmailHtml(item.title.trim());
    const author = item.author ? `<br><small>by ${escapeEmailHtml(item.author.trim())}</small>` : "";
    const lineTotal = calculated.items[index].unitPrice * calculated.items[index].quantity;
    return `<tr><td style="padding:8px;border-bottom:1px solid #ddd">${book}${author}<br>Quantity: ${calculated.items[index].quantity}</td><td style="padding:8px;border-bottom:1px solid #ddd;text-align:right">₹${lineTotal.toLocaleString("en-IN")}</td></tr>`;
  }).join("");
  const htmlContent = `<div style="font-family:Arial,sans-serif;color:#172D4D"><h1>Order confirmation</h1><p>Hello ${escapeEmailHtml(customer.name)},</p><p>Thank you for your order. Here are the details:</p><p><strong>Order ID:</strong> ${escapeEmailHtml(orderId)}</p><table style="border-collapse:collapse;width:100%"><thead><tr><th style="text-align:left;padding:8px">Book</th><th style="text-align:right;padding:8px">Amount</th></tr></thead><tbody>${lines}</tbody><tfoot><tr><td style="padding:8px"><strong>Total amount</strong></td><td style="padding:8px;text-align:right"><strong>₹${calculated.totalRupees.toLocaleString("en-IN")}</strong></td></tr></tfoot></table><p><strong>${escapeEmailHtml(paymentStatus)}</strong></p><p>Thank you for shopping with Mahadev Bookstore.</p></div>`;
  await sendBrevoEmail({
    email: customer.email,
    subject: `Order confirmation - ${orderId}`,
    htmlContent
  });
}

function verifyPaymentSignature(orderId, paymentId, signature, secret = KEY_SECRET) {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(orderId) ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
    typeof signature !== "string" ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return false;
  }
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

function requireSameOrigin(request) {
  const origin = request.headers.origin;
  const expectedOrigin = process.env.APP_ORIGIN || `http://${request.headers.host}`;
  let actual;
  let expected;
  try {
    actual = new URL(origin);
    expected = new URL(expectedOrigin);
  } catch {
    throw new HttpError(403, "Requests must come from the bookstore.");
  }
  if (actual.origin !== expected.origin) {
    throw new HttpError(403, "Requests must come from the bookstore.");
  }
}

function requireGatewayKeys() {
  if (!KEY_ID || !KEY_SECRET) {
    throw new HttpError(503, `Razorpay ${RAZORPAY_MODE === "live" ? "Live" : "Test Mode"} is not configured. Add the matching keys to .env.`);
  }
}

async function readJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 16 * 1024) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

async function razorpayRequest(endpoint, method, body) {
  const response = await fetch(`https://api.razorpay.com/v1/${endpoint}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")}`,
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000)
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Razorpay returned an unreadable response.");
  }
  if (!response.ok) {
    const error = new Error(result?.error?.description || "Razorpay API request failed.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function validateRazorpayOrder(order, expected) {
  if (
    !order ||
    typeof order.id !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(order.id) ||
    order.amount !== expected.amount ||
    order.currency !== "INR" ||
    order.status !== "created"
  ) {
    throw new Error("Razorpay returned an order that did not match the calculated total.");
  }
}

async function createGatewayOrder(body) {
  requireGatewayKeys();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "A valid checkout request is required.");
  }
  const calculated = calculateOrder(body.items);
  const customer = validateCustomer(body.customer);
  const emailItems = body.items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    title: requiredText(item.title, "book title", 200),
    author: item.author === undefined ? "" : requiredText(item.author, "book author", 200)
  }));
  const receiptRef = `MHB-${crypto.randomBytes(12).toString("hex")}`;
  const gatewayOrder = await razorpayRequest("orders", "POST", {
    amount: calculated.amount,
    currency: "INR",
    receipt: receiptRef,
    partial_payment: false
  });
  validateRazorpayOrder(gatewayOrder, calculated);
  pendingOrders.set(gatewayOrder.id, {
    amount: calculated.amount,
    items: calculated.items,
    emailItems,
    customer,
    receiptRef,
    createdAt: Date.now()
  });
  cleanExpiredEntries();
  return {
    orderId: gatewayOrder.id,
    receiptRef,
    amount: calculated.amount,
    currency: "INR",
    keyId: KEY_ID,
    mode: RAZORPAY_MODE
  };
}

async function captureIfNeeded(payment, expectedAmount) {
  if (payment.status === "authorized") {
    try {
      payment = await razorpayRequest(
        `payments/${encodeURIComponent(payment.id)}/capture`,
        "POST",
        { amount: expectedAmount, currency: "INR" }
      );
    } catch (error) {
      const currentPayment = await razorpayRequest(
        `payments/${encodeURIComponent(payment.id)}`,
        "GET"
      );
      if (currentPayment.status !== "captured") throw error;
      payment = currentPayment;
    }
  }
  if (payment.status !== "captured") {
    throw new HttpError(409, "Razorpay has not captured this payment.");
  }
  return payment;
}

async function verifyGatewayPayment(body) {
  requireGatewayKeys();
  const orderId = body?.razorpay_order_id;
  const paymentId = body?.razorpay_payment_id;
  const signature = body?.razorpay_signature;
  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    throw new HttpError(400, "The Razorpay payment signature is invalid.");
  }

  cleanExpiredEntries();
  const completed = completedOrders.get(orderId);
  if (completed) {
    if (completed.paymentId !== paymentId) {
      throw new HttpError(409, "This Razorpay order is already associated with another payment.");
    }
    const receipt = verifiedReceipts.get(completed.receiptToken);
    if (receipt) return { receiptToken: completed.receiptToken, receipt: receipt.data };
  }

  const pending = pendingOrders.get(orderId);
  if (!pending) throw new HttpError(404, "The Razorpay order was not found or has expired.");
  let payment = await razorpayRequest(`payments/${encodeURIComponent(paymentId)}`, "GET");
  if (
    payment.order_id !== orderId ||
    payment.amount !== pending.amount ||
    payment.currency !== "INR"
  ) {
    throw new HttpError(400, "The payment details do not match the Razorpay order.");
  }
  payment = await captureIfNeeded(payment, pending.amount);
  if (
    payment.order_id !== orderId ||
    payment.amount !== pending.amount ||
    payment.currency !== "INR"
  ) {
    throw new HttpError(400, "The captured payment details do not match the Razorpay order.");
  }

  const gatewayOrder = await razorpayRequest(`orders/${encodeURIComponent(orderId)}`, "GET");
  if (
    gatewayOrder.status !== "paid" ||
    gatewayOrder.amount_paid !== pending.amount ||
    gatewayOrder.currency !== "INR"
  ) {
    throw new HttpError(409, "Razorpay has not marked this order as paid.");
  }

  const receiptToken = crypto.randomBytes(32).toString("hex");
  const receipt = {
    receiptRef: pending.receiptRef,
    razorpayOrderId: orderId,
    paymentId,
    amount: pending.amount,
    currency: "INR",
    status: "captured",
    paymentMode: RAZORPAY_MODE,
    paymentMethod: payment.method || "Not provided",
    paidAt: new Date().toISOString(),
    customer: pending.customer,
    items: pending.items
  };
  try {
    await sendOrderConfirmation({
      customer: { name: pending.customer.name, email: pending.customer.email },
      orderId: pending.receiptRef,
      items: pending.emailItems.map((item, index) => ({
        ...item,
        unitPrice: pending.items[index].unitPrice
      }))
    }, "Payment received and verified.");
    receipt.emailNotificationSent = true;
  } catch (error) {
    receipt.emailNotificationSent = false;
    console.error("Could not send verified payment confirmation email:", error.message);
  }
  verifiedReceipts.set(receiptToken, { data: receipt, expiresAt: Date.now() + RECEIPT_TTL_MS });
  completedOrders.set(orderId, {
    paymentId,
    receiptToken,
    expiresAt: Date.now() + RECEIPT_TTL_MS
  });
  pendingOrders.delete(orderId);
  return { receiptToken, receipt };
}

function sendJson(response, status, value) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(body);
}

function sendText(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(value),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(value);
}

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

async function serveStatic(request, response, pathname) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return sendText(response, 405, "Method not allowed.");
  }
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return sendText(response, 400, "Invalid path.");
  }
  if (decodedPath.includes("\\") || decodedPath.includes("\0")) {
    return sendText(response, 400, "Invalid path.");
  }
  const relativePath = decodedPath === "/" ? "index.html" : decodedPath.slice(1);
  const filePath = path.resolve(ROOT, relativePath);
  if (!filePath.startsWith(`${ROOT}${path.sep}`)) {
    return sendText(response, 404, "Not found.");
  }
  const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()];
  if (!contentType) return sendText(response, 404, "Not found.");
  let stat;
  try {
    stat = await fs.promises.stat(filePath);
  } catch {
    return sendText(response, 404, "Not found.");
  }
  if (!stat.isFile()) return sendText(response, 404, "Not found.");
  response.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  });
  if (request.method === "HEAD") return response.end();
  fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    if (url.pathname === "/api/razorpay/orders" && request.method === "POST") {
      requireSameOrigin(request);
      const order = await createGatewayOrder(await readJson(request));
      return sendJson(response, 201, order);
    }
    if (url.pathname === "/api/razorpay/verify" && request.method === "POST") {
      requireSameOrigin(request);
      const result = await verifyGatewayPayment(await readJson(request));
      return sendJson(response, 200, result);
    }
    if (url.pathname === "/api/brevo/registration" && request.method === "POST") {
      requireSameOrigin(request);
      limitEmailRequests(request);
      await sendRegistrationEmail(await readJson(request));
      return sendJson(response, 200, { emailSent: true });
    }
    if (url.pathname === "/api/brevo/orders" && request.method === "POST") {
      requireSameOrigin(request);
      limitEmailRequests(request);
      const body = await readJson(request);
      const paymentMethod = body?.paymentMethod;
      if (!["cod", "demo"].includes(paymentMethod)) {
        throw new HttpError(400, "This order email request has an invalid payment method.");
      }
      const paymentStatus = paymentMethod === "cod"
        ? "Payment due on delivery."
        : "Demo payment simulated; no money was transferred.";
      await sendOrderConfirmation(body, paymentStatus);
      return sendJson(response, 200, { emailSent: true });
    }
    const receiptMatch = url.pathname.match(/^\/api\/razorpay\/receipts\/([a-f0-9]{64})$/);
    if (receiptMatch && request.method === "GET") {
      cleanExpiredEntries();
      const receipt = verifiedReceipts.get(receiptMatch[1]);
      if (!receipt) return sendJson(response, 404, { error: "Verified receipt not found or expired." });
      return sendJson(response, 200, receipt.data);
    }
    if (url.pathname.startsWith("/api/")) {
      return sendJson(response, 404, { error: "Not found." });
    }
    return await serveStatic(request, response, url.pathname);
  } catch (error) {
    if (response.headersSent) {
      response.destroy(error);
      return;
    }
    if (error instanceof HttpError) {
      return sendJson(response, error.status, { error: error.message });
    }
    console.error("Request failed:", error.message);
    return sendJson(response, 502, { error: "The server could not complete the request. Please try again." });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`MAHADEV BOOKSTORE listening on http://${HOST}:${PORT}`);
    if (!KEY_ID) console.warn(`Razorpay is disabled until ${RAZORPAY_MODE} mode keys are added to .env.`);
  });
}

module.exports = {
  calculateOrder,
  server,
  validateCustomer,
  verifyPaymentSignature
};
