<?php
declare(strict_types=1);

require_once __DIR__ . DIRECTORY_SEPARATOR . 'config.php';

final class ApiError extends RuntimeException
{
    public $status;

    public function __construct(int $status, string $message)
    {
        parent::__construct($message);
        $this->status = $status;
    }
}

function api_json(int $status, array $data): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function api_require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header('Allow: ' . $method);
        throw new ApiError(405, 'Method not allowed.');
    }
}

function api_require_same_origin(array $config): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $expected = $config['app_origin'] !== '' ? $config['app_origin'] : $scheme . '://' . $host;
    $originParts = parse_url($origin);
    $expectedParts = parse_url($expected);
    if (
        !$originParts || !$expectedParts ||
        empty($originParts['scheme']) || empty($originParts['host']) ||
        strtolower($originParts['scheme'] . '://' . $originParts['host'] . (isset($originParts['port']) ? ':' . $originParts['port'] : '')) !==
        strtolower($expectedParts['scheme'] . '://' . $expectedParts['host'] . (isset($expectedParts['port']) ? ':' . $expectedParts['port'] : ''))
    ) {
        throw new ApiError(403, 'Requests must come from the bookstore origin.');
    }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
        throw new ApiError(403, 'Cross-site requests are not allowed.');
    }
}

function api_body(): array
{
    $length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > 1048576) {
        throw new ApiError(413, 'Request body is too large.');
    }
    $raw = file_get_contents('php://input');
    $raw = $raw === false ? '' : $raw;
    $object = json_decode($raw);
    if (!($object instanceof stdClass)) {
        throw new ApiError(400, 'Request body must be a JSON object.');
    }
    $body = json_decode($raw, true);
    return $body;
}

function api_text($value, string $field, int $maxLength): string
{
    if (!is_string($value)) {
        throw new ApiError(400, 'Enter a valid ' . $field . '.');
    }
    $value = trim($value);
    if ($value === '' || mb_strlen($value, 'UTF-8') > $maxLength) {
        throw new ApiError(400, 'Enter a valid ' . $field . '.');
    }
    return $value;
}

function api_email($value, string $field = 'email address'): string
{
    $email = strtolower(api_text($value, $field, 254));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new ApiError(400, 'Enter a valid email address.');
    }
    return $email;
}

function api_customer($value, string $defaultAccountEmail = ''): array
{
    if (!is_array($value)) {
        throw new ApiError(400, 'Customer and delivery details are required.');
    }
    $phone = preg_replace('/[()\s-]/', '', api_text($value['phone'] ?? null, 'mobile number', 24));
    if (!preg_match('/^\+?[0-9]{7,15}$/', $phone)) {
        throw new ApiError(400, 'Enter a valid mobile number.');
    }
    $email = api_email($value['email'] ?? null);
    return [
        'name' => api_text($value['name'] ?? null, 'name', 100),
        'email' => $email,
        'account_email' => api_email($value['accountEmail'] ?? ($defaultAccountEmail ?: $email), 'account email'),
        'phone' => $phone,
        'address' => api_text($value['address'] ?? null, 'delivery address', 300),
        'city' => api_text($value['city'] ?? null, 'city', 100),
    ];
}

function api_user(PDO $pdo): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    $query = $pdo->prepare('SELECT id, name, email FROM users WHERE id = ?');
    $query->execute([(int) $_SESSION['user_id']]);
    $user = $query->fetch();
    if (!$user) {
        unset($_SESSION['user_id']);
        return null;
    }
    return $user;
}

function api_is_list(array $value): bool
{
    $expectedKey = 0;
    foreach ($value as $key => $_) {
        if ($key !== $expectedKey) {
            return false;
        }
        $expectedKey++;
    }
    return true;
}

function api_cart_key(): string
{
    if (!empty($_SESSION['user_id'])) {
        return 'user:' . (int) $_SESSION['user_id'];
    }
    return 'guest:' . $GLOBALS['api_guest_token'];
}

function api_wishlist_key(): string
{
    if (!empty($_SESSION['user_id'])) {
        return 'user:' . (int) $_SESSION['user_id'];
    }
    return 'guest:' . $GLOBALS['api_guest_token'];
}

function api_ensure_reviews_schema(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS reviews (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            user_id BIGINT UNSIGNED NOT NULL,
            book_id VARCHAR(100) NOT NULL,
            customer_name VARCHAR(100) NULL,
            book_name VARCHAR(255) NULL,
            rating TINYINT UNSIGNED NOT NULL,
            comment TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY uq_review_user_book (user_id, book_id),
            KEY idx_review_book (book_id, created_at),
            CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
            CONSTRAINT fk_review_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $columns = [
        'customer_name' => 'VARCHAR(100) NULL',
        'book_name' => 'VARCHAR(255) NULL',
    ];
    $checkColumn = $pdo->prepare(
        'SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?'
    );
    foreach ($columns as $name => $definition) {
        $checkColumn->execute(['reviews', $name]);
        if ((int) $checkColumn->fetchColumn() === 0) {
            $pdo->exec('ALTER TABLE reviews ADD COLUMN ' . $name . ' ' . $definition);
        }
    }
}

function api_require_user(?array $user): array
{
    if (!$user) {
        throw new ApiError(401, 'Please sign in to continue.');
    }
    return $user;
}

function api_require_admin(): void
{
    if (empty($_SESSION['admin_id'])) {
        throw new ApiError(401, 'Please sign in to the admin dashboard.');
    }
}

function api_merge_cart_key(PDO $pdo, string $sourceKey, string $targetKey, ?int $userId): void
{
    if ($sourceKey === $targetKey) {
        return;
    }
    $merge = $pdo->prepare(
        'INSERT INTO cart (cart_key, user_id, book_id, quantity)
         SELECT ?, ?, source.book_id, source.quantity FROM cart AS source WHERE source.cart_key = ?
         ON DUPLICATE KEY UPDATE
           quantity = LEAST(cart.quantity + VALUES(quantity), 99),
           user_id = VALUES(user_id)'
    );
    $merge->execute([$targetKey, $userId, $sourceKey]);
    $pdo->prepare('DELETE FROM cart WHERE cart_key = ?')->execute([$sourceKey]);
}

function api_merge_guest_owner(PDO $pdo, string $guestKey, int $userId): void
{
    $userKey = 'user:' . $userId;
    api_merge_cart_key($pdo, $guestKey, $userKey, $userId);
    $pdo->prepare(
        'INSERT IGNORE INTO wishlists (wishlist_key, user_id, book_id)
         SELECT ?, ?, book_id FROM wishlists WHERE wishlist_key = ?'
    )->execute([$userKey, $userId, $guestKey]);
    $pdo->prepare('DELETE FROM wishlists WHERE wishlist_key = ?')->execute([$guestKey]);
    $pdo->prepare(
        'UPDATE orders SET user_id = ?, session_key = ?
         WHERE session_key = ? AND user_id IS NULL'
    )->execute([$userId, $userKey, $guestKey]);
}

function api_migrate_session_guest_key(PDO $pdo): void
{
    if (!empty($_SESSION['user_id'])) {
        return;
    }
    $legacySessionKey = session_id();
    $guestKey = api_cart_key();
    if ($legacySessionKey === '' || $legacySessionKey === $guestKey) {
        return;
    }
    $pdo->beginTransaction();
    api_merge_cart_key($pdo, $legacySessionKey, $guestKey, null);
    $pdo->prepare(
        'UPDATE orders SET session_key = ? WHERE session_key = ? AND user_id IS NULL'
    )->execute([$guestKey, $legacySessionKey]);
    $pdo->commit();
}

function api_items_from_catalog(PDO $pdo, $items): array
{
    if (!is_array($items) || count($items) < 1 || count($items) > 50) {
        throw new ApiError(400, 'The order must contain between 1 and 50 books.');
    }
    $seen = [];
    $result = [];
    $lookup = $pdo->prepare('SELECT id, title, author, price FROM books WHERE id = ? AND active = 1');
    foreach ($items as $item) {
        if (!is_array($item) || !isset($item['id']) || !is_string($item['id'])) {
            throw new ApiError(400, 'The order contains an unknown book.');
        }
        $id = $item['id'];
        if (isset($seen[$id])) {
            throw new ApiError(400, 'Each book can only appear once in the order.');
        }
        $seen[$id] = true;
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        if ($quantity === false || $quantity < 1 || $quantity > 99) {
            throw new ApiError(400, 'Book quantities must be whole numbers from 1 to 99.');
        }
        $lookup->execute([$id]);
        $book = $lookup->fetch();
        if (!$book) {
            throw new ApiError(400, 'The order contains an unavailable book.');
        }
        $book['price'] = (float) $book['price'];
        $book['quantity'] = $quantity;
        $book['lineTotal'] = $book['price'] * $quantity;
        $result[] = $book;
    }
    return $result;
}

function api_order_total(array $items): float
{
    return array_reduce($items, static function ($sum, $item) {
        return $sum + $item['lineTotal'];
    }, 0.0);
}

function api_save_delivery_tracking(PDO $pdo, array $order): array
{
    $placedAt = strtotime((string) $order['created_at']);
    if ($placedAt === false) {
        throw new RuntimeException('The order has an invalid creation time.');
    }
    $cancelled = ($order['status'] ?? '') === 'Cancelled';
    $stages = [
        ['afterHours' => 0, 'label' => 'Order confirmed', 'location' => 'Order received by MAHADEV BOOKSTORE'],
        ['afterHours' => 4, 'label' => 'Packed', 'location' => 'Parcel packed at the dispatch center'],
        ['afterHours' => 10, 'label' => 'Dispatched', 'location' => 'Parcel handed to the delivery network'],
        ['afterHours' => 24, 'label' => 'In transit', 'location' => 'Parcel moving through a regional transit hub'],
        ['afterHours' => 48, 'label' => 'Out for delivery', 'location' => 'Local delivery area'],
        ['afterHours' => 72, 'label' => 'Delivered', 'location' => 'Delivered to the delivery address'],
    ];
    $elapsedHours = max(0, (time() - $placedAt) / 3600);
    $stageIndex = 0;
    if (!$cancelled) {
        foreach ($stages as $index => $stage) {
            if ($elapsedHours >= $stage['afterHours']) {
                $stageIndex = $index;
            }
        }
    }
    $stage = $stages[$stageIndex];
    $city = trim((string) ($order['city'] ?? ''));
    $location = $cancelled
        ? 'Order cancelled'
        : ($stageIndex >= 3 && $city !== ''
        ? $stage['location'] . ' — ' . $city
        : $stage['location']);
    $eta = $placedAt + (72 * 3600);
    $tracking = [
        'stageIndex' => $stageIndex,
        'status' => $cancelled ? 'Cancelled' : $stage['label'],
        'currentLocation' => $location,
        'estimatedDeliveryAt' => $cancelled ? null : date('Y-m-d H:i:s', $eta),
        'deliveredAt' => !$cancelled && $stageIndex === count($stages) - 1 ? date('Y-m-d H:i:s', $eta) : null,
    ];
    $save = $pdo->prepare(
        'INSERT INTO delivery (order_id, status, current_location, estimated_delivery_at, delivered_at)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status = VALUES(status), current_location = VALUES(current_location),
           estimated_delivery_at = VALUES(estimated_delivery_at), delivered_at = VALUES(delivered_at)'
    );
    $save->execute([
        (int) $order['id'],
        $tracking['status'],
        $tracking['currentLocation'],
        $tracking['estimatedDeliveryAt'],
        $tracking['deliveredAt'],
    ]);
    return $tracking;
}

function api_send_brevo(array $config, string $email, string $subject, string $html): bool
{
    if (
        $config['brevo_api_key'] === '' ||
        !filter_var($config['brevo_sender_email'], FILTER_VALIDATE_EMAIL) ||
        !function_exists('curl_init')
    ) {
        return false;
    }
    $payload = json_encode([
        'sender' => [
            'email' => $config['brevo_sender_email'],
            'name' => $config['brevo_sender_name'],
        ],
        'to' => [['email' => $email]],
        'subject' => $subject,
        'htmlContent' => $html,
    ]);
    $curl = curl_init('https://api.brevo.com/v3/smtp/email');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => [
            'api-key: ' . $config['brevo_api_key'],
            'Content-Type: application/json',
            'Accept: application/json',
        ],
        CURLOPT_POSTFIELDS => $payload,
    ]);
    curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    return $status >= 200 && $status < 300;
}

function api_h($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function api_order_email(array $config, array $customer, string $orderId, array $items, float $total, string $paymentText): bool
{
    $rows = '';
    foreach ($items as $item) {
        $rows .= '<tr><td>' . api_h($item['title']) . ' × ' . (int) $item['quantity'] .
            '</td><td>₹' . number_format($item['lineTotal'], 2) . '</td></tr>';
    }
    $html = '<div style="font-family:Arial,sans-serif;color:#172D4D"><h1>Order confirmation</h1><p>Hello ' .
        api_h($customer['name']) . ',</p><p>Order ' . api_h($orderId) . '</p><table>' . $rows .
        '<tr><th>Total</th><td>₹' . number_format($total, 2) . '</td></tr></table><p>' .
        api_h($paymentText) . '</p></div>';
    return api_send_brevo($config, $customer['email'], 'Order confirmation - ' . $orderId, $html);
}

function api_insert_order(PDO $pdo, array $customer, array $items, string $method, bool $quickOrder, ?array $user, string $publicId): int
{
    $total = api_order_total($items);
    $insert = $pdo->prepare(
        'INSERT INTO orders (public_id, user_id, session_key, customer_name, customer_email, account_email,
          phone, address, city, total, payment_method, status, quick_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "Pending", ?)'
    );
    $insert->execute([
        $publicId,
        $user ? (int) $user['id'] : null,
        api_cart_key(),
        $customer['name'],
        $customer['email'],
        $customer['account_email'],
        $customer['phone'],
        $customer['address'],
        $customer['city'],
        $total,
        $method,
        $quickOrder ? 1 : 0,
    ]);
    $orderId = (int) $pdo->lastInsertId();
    $detail = $pdo->prepare(
        'INSERT INTO order_items (order_id, book_id, title_snapshot, author_snapshot, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    foreach ($items as $item) {
        $detail->execute([$orderId, $item['id'], $item['title'], $item['author'], $item['quantity'], $item['price']]);
    }
    if (strtolower($method) !== 'razorpay') {
        $deliveryOrder = $pdo->prepare('SELECT id, created_at, city, status FROM orders WHERE id = ?');
        $deliveryOrder->execute([$orderId]);
        $savedDeliveryOrder = $deliveryOrder->fetch();
        if (!$savedDeliveryOrder) {
            throw new RuntimeException('Could not load delivery tracking for the new order.');
        }
        api_save_delivery_tracking($pdo, $savedDeliveryOrder);
    }
    return $orderId;
}

function api_public_order(array $row, array $items, ?array $payment = null, ?array $deliveryTracking = null): array
{
    $metadata = json_decode($payment['metadata'] ?? '{}', true);
    if (!is_array($metadata)) {
        $metadata = [];
    }
    $lines = array_map(static function ($item) {
        $price = (float) ($item['unit_price'] ?? $item['price']);
        return [
            'id' => $item['book_id'] ?? $item['id'],
            'bookName' => $item['title_snapshot'] ?? $item['title'],
            'author' => $item['author_snapshot'] ?? $item['author'],
            'quantity' => (int) $item['quantity'],
            'price' => $price,
            'unitPrice' => $price,
        ];
    }, $items);
    $method = strtolower($row['payment_method']);
    $labels = [
        'cod' => 'Cash on Delivery (COD)',
        'demo' => 'Demo Payment (simulation)',
        'razorpay' => 'Razorpay',
    ];
    $status = 'Payment status unavailable';
    if (($payment['status'] ?? '') === 'captured') {
        $status = 'Paid — verified by Razorpay';
    } elseif (($payment['status'] ?? '') === 'pending') {
        $status = 'Pay on delivery';
    } elseif (($payment['status'] ?? '') === 'simulated') {
        $status = 'SIMULATED — no money transferred';
    } elseif (($payment['status'] ?? '') === 'imported') {
        $status = 'Imported historical payment';
    }
    $paymentData = [
        'method' => $method,
        'label' => $labels[$method] ?? $row['payment_method'],
        'status' => $status,
        'transactionId' => $payment['gateway_payment_id'] ?? ($metadata['transactionId'] ?? null),
        'gatewayOrderId' => $payment['gateway_order_id'] ?? null,
        'receiptRef' => $method === 'razorpay' ? $row['public_id'] : null,
    ];
    return [
        'id' => $row['public_id'],
        'date' => $row['created_at'],
        'orderDate' => $row['created_at'],
        'email' => $row['customer_email'],
        'customerEmail' => $row['account_email'],
        'name' => $row['customer_name'],
        'items' => $lines,
        'total' => (float) $row['total'],
        'totalAmount' => (float) $row['total'],
        'paymentMethod' => $labels[$method] ?? $row['payment_method'],
        'orderStatus' => $row['status'],
        'payment' => $paymentData,
        'delivery' => [
            'phone' => $row['phone'],
            'address' => $row['address'],
            'city' => $row['city'],
        ],
        'deliveryTracking' => $deliveryTracking,
        'deliveryAddress' => $row['address'] . ', ' . $row['city'],
        'emailNotificationSent' => (bool) ($metadata['emailSent'] ?? false),
    ];
}

function api_receipt_payload(PDO $pdo, array $config, string $token): array
{
    $query = $pdo->prepare(
        'SELECT p.*, o.id AS order_row_id, o.public_id, o.customer_name, o.customer_email,
                o.account_email, o.phone, o.address, o.city
         FROM payments p JOIN orders o ON o.id = p.order_id
         WHERE p.receipt_token = ? AND p.status = "captured" LIMIT 1'
    );
    $query->execute([$token]);
    $receipt = $query->fetch();
    if (!$receipt) {
        throw new ApiError(404, 'Verified receipt not found.');
    }
    $details = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
    $details->execute([(int) $receipt['order_row_id']]);
    $items = array_map(static function ($item) {
        return [
            'id' => $item['book_id'],
            'quantity' => (int) $item['quantity'],
            'unitPrice' => (float) $item['unit_price'],
        ];
    }, $details->fetchAll());
    $metadata = json_decode($receipt['metadata'] ?? '{}', true);
    if (!is_array($metadata)) {
        $metadata = [];
    }
    return [
        'receiptRef' => $receipt['public_id'],
        'razorpayOrderId' => $receipt['gateway_order_id'],
        'paymentId' => $receipt['gateway_payment_id'],
        'amount' => (int) round((float) $receipt['amount'] * 100),
        'currency' => $receipt['currency'],
        'status' => 'captured',
        'paymentMode' => $metadata['mode'] ?? $config['razorpay_mode'],
        'paymentMethod' => $receipt['payment_method'],
        'paidAt' => date(DATE_ATOM, strtotime((string) $receipt['paid_at'])),
        'customer' => [
            'name' => $receipt['customer_name'],
            'email' => $receipt['customer_email'],
            'accountEmail' => $receipt['account_email'],
            'phone' => $receipt['phone'],
            'address' => $receipt['address'],
            'city' => $receipt['city'],
        ],
        'items' => $items,
        'emailNotificationSent' => (bool) ($metadata['emailSent'] ?? false),
    ];
}

function api_gateway_request(array $config, string $endpoint, string $method = 'GET', ?array $body = null): array
{
    if ($config['razorpay_key_id'] === '' || $config['razorpay_key_secret'] === '' || !function_exists('curl_init')) {
        throw new ApiError(503, 'Razorpay is not configured on this server.');
    }
    $curl = curl_init('https://api.razorpay.com/v1/' . ltrim($endpoint, '/'));
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_USERPWD => $config['razorpay_key_id'] . ':' . $config['razorpay_key_secret'],
        CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
    ];
    if ($body !== null) {
        $options[CURLOPT_HTTPHEADER][] = 'Content-Type: application/json';
        $options[CURLOPT_POSTFIELDS] = json_encode($body);
    }
    curl_setopt_array($curl, $options);
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $curlError = curl_error($curl);
    curl_close($curl);
    if ($raw === false) {
        error_log('Razorpay request failed: ' . $curlError);
        throw new ApiError(502, 'The payment gateway could not be reached.');
    }
    $result = json_decode($raw, true);
    if (!is_array($result)) {
        throw new ApiError(502, 'The payment gateway returned an unreadable response.');
    }
    if ($status < 200 || $status >= 300) {
        error_log('Razorpay API returned HTTP ' . $status);
        throw new ApiError(502, 'The payment gateway could not complete the request.');
    }
    return $result;
}

function api_handle(PDO $pdo, array $config, string $action): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $user = api_user($pdo);
    if ($method === 'GET') {
        if ($action === 'books') {
            $query = $pdo->query(
                'SELECT b.id, b.title, b.subject, b.author, c.name AS category, b.semester,
                        b.price, b.description
                 FROM books b JOIN categories c ON c.id = b.category_id
                 WHERE b.active = 1 ORDER BY b.sort_order'
            );
            $books = array_map(static function ($book) {
                $book['price'] = (float) $book['price'];
                $book['semester'] = $book['semester'] === null ? null : (int) $book['semester'];
                return $book;
            }, $query->fetchAll());
            api_json(200, ['books' => $books]);
        }
        if ($action === 'categories') {
            $query = $pdo->query(
                'SELECT c.id, c.name, c.slug, COUNT(b.id) AS bookCount
                 FROM categories c LEFT JOIN books b ON b.category_id = c.id AND b.active = 1
                 GROUP BY c.id ORDER BY c.id'
            );
            $categories = array_map(static function ($category) {
                $category['bookCount'] = (int) $category['bookCount'];
                return $category;
            }, $query->fetchAll());
            api_json(200, ['categories' => $categories]);
        }
        if ($action === 'session') {
            api_json(200, ['user' => $user ? ['name' => $user['name'], 'email' => $user['email']] : null]);
        }
        if ($action === 'cart') {
            $query = $pdo->prepare(
                'SELECT b.id, b.title, b.subject, b.author, c.name AS category, b.semester,
                        b.price, b.description, cart.quantity
                 FROM cart JOIN books b ON b.id = cart.book_id
                 JOIN categories c ON c.id = b.category_id
                 WHERE cart.cart_key = ? AND b.active = 1 ORDER BY cart.id'
            );
            $query->execute([api_cart_key()]);
            $items = array_map(static function ($item) {
                $item['price'] = (float) $item['price'];
                $item['quantity'] = (int) $item['quantity'];
                $item['semester'] = $item['semester'] === null ? null : (int) $item['semester'];
                return $item;
            }, $query->fetchAll());
            api_json(200, ['items' => $items]);
        }
        if ($action === 'orders') {
            $query = $pdo->prepare(
                'SELECT * FROM orders WHERE status != "awaiting_payment" AND ' .
                ($user ? 'user_id = ?' : 'session_key = ?') . ' ORDER BY created_at DESC'
            );
            $query->execute([$user ? (int) $user['id'] : api_cart_key()]);
            $orders = [];
            $detailQuery = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
            $paymentQuery = $pdo->prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1');
            $deliveryQuery = $pdo->prepare('SELECT id, created_at, city, status FROM orders WHERE id = ?');
            foreach ($query->fetchAll() as $row) {
                $detailQuery->execute([(int) $row['id']]);
                $paymentQuery->execute([(int) $row['id']]);
                $deliveryQuery->execute([(int) $row['id']]);
                $payment = $paymentQuery->fetch() ?: null;
                $deliveryOrder = $deliveryQuery->fetch();
                if (!$deliveryOrder) {
                    throw new RuntimeException('Could not load delivery tracking for an order.');
                }
                $tracking = api_save_delivery_tracking($pdo, $deliveryOrder);
                $orders[] = api_public_order($row, $detailQuery->fetchAll(), $payment, $tracking);
            }
            api_json(200, ['orders' => $orders]);
        }
        if ($action === 'receipt') {
            $token = $_GET['token'] ?? '';
            if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/', $token)) {
                throw new ApiError(400, 'A valid receipt token is required.');
            }
            api_json(200, api_receipt_payload($pdo, $config, $token));
        }
        if ($action === 'wishlist') {
            $query = $pdo->prepare(
                'SELECT b.id, b.title, b.subject, b.author, c.name AS category, b.semester, b.price, b.description
                 FROM wishlists w JOIN books b ON b.id = w.book_id
                 JOIN categories c ON c.id = b.category_id
                 WHERE w.wishlist_key = ? AND b.active = 1 ORDER BY w.created_at DESC'
            );
            $query->execute([api_wishlist_key()]);
            api_json(200, ['items' => array_map(static function ($book) {
                $book['price'] = (float) $book['price'];
                $book['semester'] = $book['semester'] === null ? null : (int) $book['semester'];
                return $book;
            }, $query->fetchAll())]);
        }
        if ($action === 'profile') {
            $account = api_require_user($user);
            $profile = $pdo->prepare('SELECT phone, address, city FROM customer_profiles WHERE user_id = ?');
            $profile->execute([(int) $account['id']]);
            $details = $profile->fetch() ?: ['phone' => '', 'address' => '', 'city' => ''];
            api_json(200, ['profile' => [
                'name' => $account['name'],
                'email' => $account['email'],
                'phone' => $details['phone'] ?: '',
                'address' => $details['address'] ?: '',
                'city' => $details['city'] ?: '',
            ]]);
        }
        if ($action === 'reviews') {
            api_ensure_reviews_schema($pdo);
            $bookId = isset($_GET['book']) && is_string($_GET['book']) ? $_GET['book'] : '';
            $sql = 'SELECT r.id, r.rating, r.comment, r.created_at, r.book_id,
                           COALESCE(r.customer_name, u.name) AS customer_name,
                           COALESCE(r.book_name, b.title) AS book_name
                    FROM reviews r JOIN users u ON u.id = r.user_id
                    JOIN books b ON b.id = r.book_id';
            $parameters = [];
            if ($bookId !== '') {
                $sql .= ' WHERE r.book_id = ?';
                $parameters[] = $bookId;
            }
            $sql .= ' ORDER BY r.created_at DESC';
            $query = $pdo->prepare($sql);
            $query->execute($parameters);
            $reviews = array_map(static function ($review) {
                $review['rating'] = (int) $review['rating'];
                return $review;
            }, $query->fetchAll());
            api_json(200, ['reviews' => $reviews]);
        }
        if ($action === 'track') {
            $publicId = isset($_GET['id']) && is_string($_GET['id']) ? trim($_GET['id']) : '';
            $email = isset($_GET['email']) && is_string($_GET['email']) ? strtolower(trim($_GET['email'])) : '';
            if (!preg_match('/^MD-[A-F0-9]+$/i', $publicId)) {
                throw new ApiError(400, 'Enter a valid order ID.');
            }
            $query = $pdo->prepare(
                'SELECT o.*, d.tracking_number, d.carrier, d.status AS delivery_status,
                        d.current_location, d.estimated_delivery_at, d.delivered_at
                 FROM orders o LEFT JOIN delivery d ON d.order_id = o.id
                 WHERE o.public_id = ? AND o.status != "awaiting_payment"
                 AND (' . ($user ? 'o.user_id = ?' : 'o.session_key = ? OR o.customer_email = ? OR o.account_email = ?') . ')'
            );
            if ($user) {
                $query->execute([$publicId, (int) $user['id']]);
            } else {
                if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    throw new ApiError(400, 'Enter the email address used for the order.');
                }
                $query->execute([$publicId, api_cart_key(), $email, $email]);
            }
            $order = $query->fetch();
            if (!$order) {
                throw new ApiError(404, 'Order not found. Check the order ID and email address.');
            }
            api_json(200, ['order' => [
                'id' => $order['public_id'],
                'status' => $order['status'],
                'paymentMethod' => $order['payment_method'],
                'total' => (float) $order['total'],
                'placedAt' => $order['created_at'],
                'trackingNumber' => $order['tracking_number'],
                'carrier' => $order['carrier'],
                'deliveryStatus' => $order['delivery_status'] ?: 'Order confirmed',
                'currentLocation' => $order['current_location'],
                'estimatedDeliveryAt' => $order['estimated_delivery_at'],
                'deliveredAt' => $order['delivered_at'],
            ]]);
        }
        if ($action === 'admin-data') {
            api_require_admin();
            api_ensure_reviews_schema($pdo);
            $stats = [
                'books' => (int) $pdo->query('SELECT COUNT(*) FROM books')->fetchColumn(),
                'categories' => (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn(),
                'customers' => (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
                'orders' => (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn(),
                'messages' => (int) $pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn(),
                'reviews' => (int) $pdo->query('SELECT COUNT(*) FROM reviews')->fetchColumn(),
            ];
            $categories = $pdo->query('SELECT id, name, slug FROM categories ORDER BY id')->fetchAll();
            $books = $pdo->query(
                'SELECT b.id, b.title, b.subject, b.author, b.category_id, b.semester, b.price, b.active,
                        c.name AS category
                 FROM books b JOIN categories c ON c.id = b.category_id ORDER BY b.sort_order, b.title'
            )->fetchAll();
            $customers = $pdo->query('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC')->fetchAll();
            $orders = $pdo->query(
                'SELECT o.id, o.public_id, o.customer_name, o.customer_email, o.total, o.status, o.created_at,
                        d.status AS delivery_status
                 FROM orders o LEFT JOIN delivery d ON d.order_id = o.id
                 ORDER BY o.created_at DESC'
            )->fetchAll();
            $messages = $pdo->query('SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC')->fetchAll();
            $reviews = $pdo->query(
                'SELECT r.id, r.rating, r.comment, r.created_at, r.book_id,
                        COALESCE(r.book_name, b.title) AS book_name,
                        COALESCE(r.customer_name, u.name) AS customer_name
                 FROM reviews r JOIN users u ON u.id = r.user_id
                 JOIN books b ON b.id = r.book_id ORDER BY r.created_at DESC'
            )->fetchAll();
            api_json(200, [
                'stats' => $stats,
                'categories' => $categories,
                'books' => array_map(static function ($book) {
                    $book['price'] = (float) $book['price'];
                    $book['active'] = (bool) $book['active'];
                    $book['semester'] = $book['semester'] === null ? null : (int) $book['semester'];
                    return $book;
                }, $books),
                'customers' => $customers,
                'orders' => $orders,
                'messages' => $messages,
                'reviews' => $reviews,
            ]);
        }
        throw new ApiError(404, 'Unknown API action.');
    }

    api_require_method('POST');
    api_require_same_origin($config);
    $body = api_body();
    if ($action === 'register') {
        $name = api_text($body['name'] ?? null, 'name', 100);
        $email = api_email($body['email'] ?? null);
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (strlen($password) < 6 || strlen($password) > 200) {
            throw new ApiError(400, 'Password must be between 6 and 200 characters.');
        }
        try {
            $guestKey = $user ? null : api_cart_key();
            $pdo->beginTransaction();
            $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
            $insert->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
            $id = (int) $pdo->lastInsertId();
            if ($guestKey !== null) {
                api_merge_guest_owner($pdo, $guestKey, $id);
            }
            $pdo->commit();
        } catch (PDOException $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            if ($error->getCode() === '23000') {
                throw new ApiError(409, 'An account with that email already exists.');
            }
            throw $error;
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = $id;
        $emailSent = api_send_brevo(
            $config,
            $email,
            'Welcome to Mahadev Bookstore',
            '<div style="font-family:Arial,sans-serif;color:#172D4D"><h1>Welcome, ' . api_h($name) .
                '!</h1><p>Your Mahadev Bookstore account was created successfully.</p></div>'
        );
        api_json(201, ['user' => ['name' => $name, 'email' => $email], 'emailSent' => $emailSent]);
    }
    if ($action === 'login') {
        $email = api_email($body['email'] ?? null);
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        $query = $pdo->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
        $query->execute([$email]);
        $account = $query->fetch();
        if (!$account || !password_verify($password, $account['password_hash'])) {
            throw new ApiError(401, 'Email or password is incorrect.');
        }
        $guestKey = $user ? null : api_cart_key();
        if ($guestKey !== null) {
            $pdo->beginTransaction();
            api_merge_guest_owner($pdo, $guestKey, (int) $account['id']);
            $pdo->commit();
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $account['id'];
        api_json(200, ['user' => ['name' => $account['name'], 'email' => $account['email']]]);
    }
    if ($action === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'domain' => $params['domain'],
                'secure' => $params['secure'],
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
        }
        session_destroy();
        api_json(200, ['ok' => true]);
    }
    if ($action === 'wishlist') {
        $operation = $body['operation'] ?? '';
        if (!in_array($operation, ['add', 'remove', 'clear'], true)) {
            throw new ApiError(400, 'Unknown wishlist operation.');
        }
        if ($operation === 'clear') {
            $pdo->prepare('DELETE FROM wishlists WHERE wishlist_key = ?')->execute([api_wishlist_key()]);
        } elseif ($operation === 'remove') {
            $id = api_text($body['id'] ?? null, 'book id', 100);
            $pdo->prepare('DELETE FROM wishlists WHERE wishlist_key = ? AND book_id = ?')
                ->execute([api_wishlist_key(), $id]);
        } else {
            $id = api_text($body['id'] ?? null, 'book id', 100);
            $book = $pdo->prepare('SELECT id FROM books WHERE id = ? AND active = 1');
            $book->execute([$id]);
            if (!$book->fetchColumn()) {
                throw new ApiError(404, 'Book not found.');
            }
            $pdo->prepare(
                'INSERT INTO wishlists (wishlist_key, user_id, book_id) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)'
            )->execute([api_wishlist_key(), $user ? (int) $user['id'] : null, $id]);
        }
        api_json(200, ['ok' => true]);
    }
    if ($action === 'profile') {
        $account = api_require_user($user);
        $name = api_text($body['name'] ?? null, 'name', 100);
        $email = api_email($body['email'] ?? null);
        $phone = is_string($body['phone'] ?? null) ? trim($body['phone']) : '';
        if (strlen($phone) > 24) throw new ApiError(400, 'Enter a valid phone number.');
        if ($phone !== '' && !preg_match('/^\+?[0-9]{7,15}$/', preg_replace('/[()\s-]/', '', $phone))) {
            throw new ApiError(400, 'Enter a valid phone number.');
        }
        $address = is_string($body['address'] ?? null) ? trim($body['address']) : '';
        $city = is_string($body['city'] ?? null) ? trim($body['city']) : '';
        if (strlen($address) > 300 || strlen($city) > 100) {
            throw new ApiError(400, 'Enter valid profile details.');
        }
        $password = $body['password'] ?? '';
        try {
            $pdo->beginTransaction();
            if (is_string($password) && $password !== '') {
                if (strlen($password) < 6 || strlen($password) > 200) {
                    throw new ApiError(400, 'Password must be between 6 and 200 characters.');
                }
                $pdo->prepare('UPDATE users SET name = ?, email = ?, password_hash = ? WHERE id = ?')
                    ->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), (int) $account['id']]);
            } else {
                $pdo->prepare('UPDATE users SET name = ?, email = ? WHERE id = ?')
                    ->execute([$name, $email, (int) $account['id']]);
            }
            $pdo->prepare(
                'INSERT INTO customer_profiles (user_id, phone, address, city) VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE phone = VALUES(phone), address = VALUES(address), city = VALUES(city)'
            )->execute([(int) $account['id'], $phone, $address, $city]);
            $pdo->commit();
        } catch (PDOException $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            if ($error->getCode() === '23000') {
                throw new ApiError(409, 'An account with that email already exists.');
            }
            throw $error;
        }
        api_json(200, ['profile' => ['name' => $name, 'email' => $email, 'phone' => $phone, 'address' => $address, 'city' => $city]]);
    }
    if ($action === 'reviews') {
        $account = api_require_user($user);
        $bookId = api_text($body['bookId'] ?? null, 'book id', 100);
        $rating = filter_var($body['rating'] ?? null, FILTER_VALIDATE_INT);
        $comment = api_text($body['comment'] ?? null, 'review comment', 2000);
        if ($rating === false || $rating < 1 || $rating > 5) {
            throw new ApiError(400, 'Choose a rating from 1 to 5 stars.');
        }
        $book = $pdo->prepare('SELECT id, title FROM books WHERE id = ? AND active = 1');
        $book->execute([$bookId]);
        $bookDetails = $book->fetch();
        if (!$bookDetails) {
            throw new ApiError(404, 'Book not found.');
        }
        api_ensure_reviews_schema($pdo);
        try {
            $insert = $pdo->prepare(
                'INSERT INTO reviews (user_id, book_id, customer_name, book_name, rating, comment)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE customer_name = VALUES(customer_name),
                    book_name = VALUES(book_name), rating = VALUES(rating), comment = VALUES(comment)'
            );
            $insert->execute([
                (int) $account['id'],
                $bookId,
                $account['name'],
                $bookDetails['title'],
                $rating,
                $comment,
            ]);
            $savedReview = $pdo->prepare(
                'SELECT id, user_id, book_id, customer_name, book_name, rating, comment, created_at
                 FROM reviews WHERE user_id = ? AND book_id = ?'
            );
            $savedReview->execute([(int) $account['id'], $bookId]);
            $review = $savedReview->fetch();
            if (!$review) {
                throw new RuntimeException('MySQL did not return the saved review after insertion.');
            }
            $review['rating'] = (int) $review['rating'];
            api_json(201, ['ok' => true, 'review' => $review]);
        } catch (PDOException $error) {
            error_log('Bookstore review insert failed: ' . $error->getMessage());
            throw new ApiError(500, 'MySQL could not save the review: ' . $error->getMessage());
        }
    }
    if ($action === 'admin-login') {
        $email = api_email($body['email'] ?? null);
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        $count = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
        if ($count === 0) {
            if ($email !== 'admin@mahadev.com' || $password !== 'Admin@123') {
                throw new ApiError(401, 'Invalid admin credentials.');
            }
            $pdo->prepare(
                'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)'
            )->execute(['Administrator', $email, password_hash($password, PASSWORD_DEFAULT)]);
            $adminId = (int) $pdo->lastInsertId();
        } else {
            $query = $pdo->prepare('SELECT id, password_hash FROM admins WHERE email = ?');
            $query->execute([$email]);
            $admin = $query->fetch();
            if (!$admin || !password_verify($password, $admin['password_hash'])) {
                throw new ApiError(401, 'Invalid admin credentials.');
            }
            $adminId = (int) $admin['id'];
        }
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $adminId;
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-logout') {
        unset($_SESSION['admin_id']);
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-update-order') {
        api_require_admin();
        $id = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT);
        $status = api_text($body['status'] ?? null, 'order status', 32);
        $allowed = ['Pending','Confirmed','Shipped','Delivered','Cancelled'];
        if ($id === false || !in_array($status, $allowed, true)) {
            throw new ApiError(400, 'Choose a valid order and status.');
        }
        $pdo->beginTransaction();
        $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$status, $id]);
        $delivery = $pdo->prepare(
            'INSERT INTO delivery (order_id, status, current_location, estimated_delivery_at)
             VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 3 DAY))
             ON DUPLICATE KEY UPDATE status = VALUES(status), current_location = VALUES(current_location)'
        );
        $location = $status === 'Delivered' ? 'Delivered to the customer' : $status;
        $delivery->execute([$id, $status, $location]);
        if ($status === 'Delivered') {
            $pdo->prepare('UPDATE delivery SET delivered_at = NOW(), estimated_delivery_at = NULL WHERE order_id = ?')->execute([$id]);
        }
        $pdo->commit();
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-save-book') {
        api_require_admin();
        $id = api_text($body['id'] ?? null, 'book id', 100);
        $title = api_text($body['title'] ?? null, 'book title', 255);
        $subject = api_text($body['subject'] ?? null, 'subject', 255);
        $author = api_text($body['author'] ?? null, 'author', 255);
        $categoryId = filter_var($body['categoryId'] ?? null, FILTER_VALIDATE_INT);
        $semester = $body['semester'] === '' || $body['semester'] === null ? null : filter_var($body['semester'], FILTER_VALIDATE_INT);
        $price = filter_var($body['price'] ?? null, FILTER_VALIDATE_FLOAT);
        $description = api_text($body['description'] ?? null, 'description', 5000);
        if ($categoryId === false || $price === false || $price < 0 || ($semester !== null && ($semester < 1 || $semester > 6))) {
            throw new ApiError(400, 'Enter valid book details.');
        }
        $category = $pdo->prepare('SELECT id FROM categories WHERE id = ?');
        $category->execute([$categoryId]);
        if (!$category->fetchColumn()) throw new ApiError(404, 'Category not found.');
        $existing = $pdo->prepare('SELECT id FROM books WHERE id = ?');
        $existing->execute([$id]);
        if ($existing->fetchColumn()) {
            $pdo->prepare(
                'UPDATE books SET title = ?, subject = ?, author = ?, category_id = ?, semester = ?, price = ?, description = ? WHERE id = ?'
            )->execute([$title, $subject, $author, $categoryId, $semester, $price, $description, $id]);
        } else {
            $sortOrder = (int) $pdo->query('SELECT COALESCE(MAX(sort_order),0)+1 FROM books')->fetchColumn();
            $pdo->prepare(
                'INSERT INTO books (id, category_id, title, subject, author, semester, sort_order, price, description, active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)'
            )->execute([$id, $categoryId, $title, $subject, $author, $semester, $sortOrder, $price, $description]);
        }
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-delete-user') {
        api_require_admin();
        $id = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false) throw new ApiError(400, 'Choose a valid customer.');
        $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-toggle-book') {
        api_require_admin();
        $id = api_text($body['id'] ?? null, 'book id', 100);
        $active = filter_var($body['active'] ?? null, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE);
        if ($active === null) {
            throw new ApiError(400, 'Choose a valid book status.');
        }
        $pdo->prepare('UPDATE books SET active = ? WHERE id = ?')->execute([$active ? 1 : 0, $id]);
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-save-category') {
        api_require_admin();
        $operation = $body['operation'] ?? '';
        if ($operation === 'add') {
            $name = api_text($body['name'] ?? null, 'category name', 100);
            $slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name));
            $slug = trim($slug, '-');
            if ($slug === '') {
                throw new ApiError(400, 'Enter a valid category name.');
            }
            $pdo->prepare('INSERT INTO categories (name, slug) VALUES (?, ?)')->execute([$name, $slug]);
        } elseif ($operation === 'delete') {
            $id = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT);
            if ($id === false) throw new ApiError(400, 'Choose a valid category.');
            $usedQuery = $pdo->prepare('SELECT COUNT(*) FROM books WHERE category_id = ?');
            $usedQuery->execute([$id]);
            if ((int) $usedQuery->fetchColumn() > 0) {
                throw new ApiError(409, 'Move or remove books from this category before deleting it.');
            }
            $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$id]);
        } else {
            throw new ApiError(400, 'Unknown category operation.');
        }
        api_json(200, ['ok' => true]);
    }
    if ($action === 'admin-delete-message') {
        api_require_admin();
        $id = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false) throw new ApiError(400, 'Choose a valid message.');
        $pdo->prepare('DELETE FROM contact_messages WHERE id = ?')->execute([$id]);
        api_json(200, ['ok' => true]);
    }
    if ($action === 'cart') {
        $operation = $body['operation'] ?? '';
        if (!in_array($operation, ['add', 'update', 'remove', 'clear'], true)) {
            throw new ApiError(400, 'Unknown cart operation.');
        }
        if ($operation === 'clear') {
            $pdo->prepare('DELETE FROM cart WHERE cart_key = ?')->execute([api_cart_key()]);
        } elseif ($operation === 'remove') {
            $id = api_text($body['id'] ?? null, 'book id', 100);
            $pdo->prepare('DELETE FROM cart WHERE cart_key = ? AND book_id = ?')->execute([api_cart_key(), $id]);
        } else {
            $id = api_text($body['id'] ?? null, 'book id', 100);
            $quantity = filter_var($body['quantity'] ?? null, FILTER_VALIDATE_INT);
            if ($quantity === false || $quantity < 1 || $quantity > 99) {
                throw new ApiError(400, 'Book quantities must be whole numbers from 1 to 99.');
            }
            $book = $pdo->prepare('SELECT id FROM books WHERE id = ? AND active = 1');
            $book->execute([$id]);
            if (!$book->fetchColumn()) {
                throw new ApiError(404, 'Book not found.');
            }
            $pdo->prepare(
                'INSERT INTO cart (cart_key, user_id, book_id, quantity) VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE quantity = ' . ($operation === 'add' ? 'LEAST(cart.quantity + VALUES(quantity), 99)' : 'VALUES(quantity)')
            )->execute([api_cart_key(), $user ? (int) $user['id'] : null, $id, $quantity]);
        }
        api_json(200, ['ok' => true]);
    }
    if ($action === 'legacy-import') {
        $cartItems = $body['cart'] ?? [];
        $legacyOrders = $body['orders'] ?? [];
        $legacyUsers = $body['users'] ?? [];
        $legacyCurrentUser = $body['currentUser'] ?? null;
        if (!is_array($legacyUsers) || !api_is_list($legacyUsers) || count($legacyUsers) > 100) {
            throw new ApiError(400, 'The legacy account list is invalid.');
        }
        if ($legacyCurrentUser !== null) {
            if (!is_array($legacyCurrentUser)) {
                throw new ApiError(400, 'The legacy current-user record is invalid.');
            }
            $legacyCurrentUser = [
                'name' => api_text($legacyCurrentUser['name'] ?? null, 'name', 100),
                'email' => api_email($legacyCurrentUser['email'] ?? null),
            ];
        }
        $preparedUsers = [];
        $userEmailsSeen = [];
        $existingUserLookup = $pdo->prepare('SELECT password_hash FROM users WHERE email = ?');
        foreach ($legacyUsers as $legacyAccount) {
            if (!is_array($legacyAccount)) {
                throw new ApiError(400, 'The legacy account list contains an invalid account.');
            }
            $name = api_text($legacyAccount['name'] ?? null, 'name', 100);
            $email = api_email($legacyAccount['email'] ?? null);
            $password = $legacyAccount['password'] ?? null;
            if (!is_string($password) || strlen($password) < 6 || strlen($password) > 200) {
                throw new ApiError(400, 'Imported passwords must be between 6 and 200 characters.');
            }
            if (isset($userEmailsSeen[$email])) {
                continue;
            }
            $userEmailsSeen[$email] = true;
            $existingUserLookup->execute([$email]);
            $existingAccount = $existingUserLookup->fetch();
            $preparedUsers[] = [
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'verified_existing' => $existingAccount
                    ? password_verify($password, $existingAccount['password_hash'])
                    : false,
            ];
            unset($password);
        }
        unset($body['users'], $legacyUsers, $legacyAccount);
        if (!is_array($cartItems) || !api_is_list($cartItems) || count($cartItems) > 100) {
            throw new ApiError(400, 'The legacy cart is invalid.');
        }
        if (!is_array($legacyOrders) || !api_is_list($legacyOrders) || count($legacyOrders) > 100) {
            throw new ApiError(400, 'The legacy order history is invalid.');
        }
        $validatedCart = [];
        $cartSeen = [];
        foreach ($cartItems as $item) {
            if (!is_array($item) || !is_string($item['id'] ?? null)) {
                throw new ApiError(400, 'The legacy cart contains an invalid book.');
            }
            $id = $item['id'];
            if (isset($cartSeen[$id])) {
                throw new ApiError(400, 'The legacy cart contains a duplicate book.');
            }
            $cartSeen[$id] = true;
            $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
            if ($quantity === false || $quantity < 1 || $quantity > 99) {
                throw new ApiError(400, 'Legacy cart quantities must be whole numbers from 1 to 99.');
            }
            $validatedCart[] = ['id' => $id, 'quantity' => $quantity];
        }
        $cartBookLookup = $pdo->prepare('SELECT id FROM books WHERE id = ? AND active = 1');
        foreach ($validatedCart as $item) {
            $cartBookLookup->execute([$item['id']]);
            if (!$cartBookLookup->fetchColumn()) {
                throw new ApiError(400, 'The legacy cart contains an unavailable book.');
            }
        }

        $preparedOrders = [];
        $legacySeen = [];
        foreach ($legacyOrders as $legacyOrder) {
            if (!is_array($legacyOrder)) {
                throw new ApiError(400, 'The legacy order history contains an invalid order.');
            }
            $legacyId = api_text($legacyOrder['id'] ?? null, 'legacy order id', 100);
            if (!preg_match('/^[A-Za-z0-9_-]+$/', $legacyId) || isset($legacySeen[$legacyId])) {
                throw new ApiError(400, 'Legacy order IDs must be unique valid identifiers.');
            }
            $legacySeen[$legacyId] = true;
            $oldItems = $legacyOrder['items'] ?? null;
            if (!is_array($oldItems) || !api_is_list($oldItems) || count($oldItems) < 1 || count($oldItems) > 50) {
                throw new ApiError(400, 'A legacy order must contain between 1 and 50 books.');
            }
            $idsAndQuantities = [];
            $oldItemMap = [];
            foreach ($oldItems as $oldItem) {
                if (!is_array($oldItem) || !is_string($oldItem['id'] ?? null)) {
                    throw new ApiError(400, 'A legacy order contains an invalid book.');
                }
                $id = $oldItem['id'];
                if (isset($oldItemMap[$id])) {
                    throw new ApiError(400, 'A legacy order contains a duplicate book.');
                }
                $quantity = filter_var($oldItem['quantity'] ?? null, FILTER_VALIDATE_INT);
                if ($quantity === false || $quantity < 1 || $quantity > 99) {
                    throw new ApiError(400, 'Legacy order quantities must be whole numbers from 1 to 99.');
                }
                $idsAndQuantities[] = ['id' => $id, 'quantity' => $quantity];
                $oldItemMap[$id] = $oldItem;
            }
            $catalogOrderItems = api_items_from_catalog($pdo, $idsAndQuantities);
            $snapshotItems = [];
            foreach ($catalogOrderItems as $catalogItem) {
                $oldItem = $oldItemMap[$catalogItem['id']];
                $title = isset($oldItem['bookName']) ? api_text($oldItem['bookName'], 'book title', 255) :
                    (isset($oldItem['title']) ? api_text($oldItem['title'], 'book title', 255) : $catalogItem['title']);
                $author = isset($oldItem['author']) ? api_text($oldItem['author'], 'book author', 255) : $catalogItem['author'];
                $oldPrice = $oldItem['unitPrice'] ?? ($oldItem['price'] ?? $catalogItem['price']);
                if (!is_numeric($oldPrice) || !is_finite((float) $oldPrice) || (float) $oldPrice < 0 || (float) $oldPrice > 1000000) {
                    throw new ApiError(400, 'A legacy order contains an invalid saved price.');
                }
                $catalogItem['title'] = $title;
                $catalogItem['author'] = $author;
                $catalogItem['price'] = (float) $oldPrice;
                $catalogItem['lineTotal'] = $catalogItem['price'] * $catalogItem['quantity'];
                $snapshotItems[] = $catalogItem;
            }
            $paymentMethod = api_text($legacyOrder['payment']['method'] ?? ($legacyOrder['paymentMethod'] ?? 'legacy'), 'payment method', 32);
            $status = $legacyOrder['orderStatus'] ?? 'Pending';
            if (!in_array($status, ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], true)) {
                $status = 'Pending';
            }
            $delivery = is_array($legacyOrder['delivery'] ?? null) ? $legacyOrder['delivery'] : [];
            $name = is_string($legacyOrder['name'] ?? null) && trim($legacyOrder['name']) !== ''
                ? api_text($legacyOrder['name'], 'name', 100) : 'Imported customer';
            $email = filter_var($legacyOrder['email'] ?? null, FILTER_VALIDATE_EMAIL)
                ? strtolower((string) $legacyOrder['email']) : 'legacy-' . substr(hash('sha256', $legacyId), 0, 20) . '@invalid.local';
            $accountEmail = filter_var($legacyOrder['customerEmail'] ?? null, FILTER_VALIDATE_EMAIL)
                ? strtolower((string) $legacyOrder['customerEmail']) : $email;
            $phone = is_string($delivery['phone'] ?? null) ? preg_replace('/[()\s-]/', '', $delivery['phone']) : '';
            if (!preg_match('/^\+?[0-9]{7,15}$/', $phone)) {
                $phone = '0000000000';
            }
            $address = is_string($delivery['address'] ?? null) && trim($delivery['address']) !== ''
                ? api_text($delivery['address'], 'delivery address', 300) : 'Not provided';
            $city = is_string($delivery['city'] ?? null) && trim($delivery['city']) !== ''
                ? api_text($delivery['city'], 'city', 100) : 'Not provided';
            $preparedOrders[] = [
                'legacyId' => $legacyId,
                'name' => $name,
                'email' => $email,
                'accountEmail' => $accountEmail,
                'phone' => $phone,
                'address' => $address,
                'city' => $city,
                'status' => $status,
                'paymentMethod' => $paymentMethod,
                'items' => $snapshotItems,
                'total' => api_order_total($snapshotItems),
            ];
        }

        $pdo->beginTransaction();
        $oldCartKey = api_cart_key();
        $insertUser = $pdo->prepare(
            'INSERT IGNORE INTO users (name, email, password_hash) VALUES (?, ?, ?)'
        );
        $newlyImportedEmails = [];
        $verifiedExistingEmails = [];
        foreach ($preparedUsers as $legacyAccount) {
            $insertUser->execute([
                $legacyAccount['name'],
                $legacyAccount['email'],
                $legacyAccount['password_hash'],
            ]);
            if ($insertUser->rowCount() === 1) {
                $newlyImportedEmails[$legacyAccount['email']] = true;
            }
            if ($legacyAccount['verified_existing']) {
                $verifiedExistingEmails[$legacyAccount['email']] = true;
            }
        }
        $effectiveUser = $user;
        if ($legacyCurrentUser !== null) {
            $currentAccountQuery = $pdo->prepare('SELECT id, name, email FROM users WHERE email = ?');
            $currentAccountQuery->execute([$legacyCurrentUser['email']]);
            $matchedAccount = $currentAccountQuery->fetch();
            $isCurrentSession = $user && $matchedAccount &&
                (int) $user['id'] === (int) $matchedAccount['id'];
            $hasImportCredentials = isset($newlyImportedEmails[$legacyCurrentUser['email']]) ||
                isset($verifiedExistingEmails[$legacyCurrentUser['email']]);
            if ($matchedAccount && ($isCurrentSession || $hasImportCredentials)) {
                $effectiveUser = $matchedAccount;
            }
        }
        $guestKey = $user ? null : $oldCartKey;
        if ($effectiveUser && $guestKey !== null) {
            api_merge_guest_owner($pdo, $guestKey, (int) $effectiveUser['id']);
        }
        $owner = $effectiveUser ? 'user:' . (int) $effectiveUser['id'] : api_cart_key();
        $upsertCart = $pdo->prepare(
            'INSERT INTO cart (cart_key, user_id, book_id, quantity) VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), user_id = VALUES(user_id)'
        );
        foreach ($validatedCart as $item) {
            $upsertCart->execute([
                $owner,
                $effectiveUser ? (int) $effectiveUser['id'] : null,
                $item['id'],
                $item['quantity'],
            ]);
        }
        foreach ($preparedOrders as $order) {
            $existing = $pdo->prepare('SELECT id FROM orders WHERE legacy_owner = ? AND legacy_id = ?');
            $existing->execute([$owner, $order['legacyId']]);
            if ($existing->fetchColumn()) {
                continue;
            }
            $publicId = $order['legacyId'];
            $collision = $pdo->prepare('SELECT id FROM orders WHERE public_id = ?');
            $collision->execute([$publicId]);
            if ($collision->fetchColumn()) {
                $publicId = 'IMP-' . strtoupper(substr(hash('sha256', $owner . ':' . $order['legacyId']), 0, 24));
            }
            $customer = [
                'name' => $order['name'],
                'email' => $order['email'],
                'account_email' => $order['accountEmail'],
                'phone' => $order['phone'],
                'address' => $order['address'],
                'city' => $order['city'],
            ];
            $orderId = api_insert_order(
                $pdo,
                $customer,
                $order['items'],
                $order['paymentMethod'],
                false,
                $effectiveUser,
                $publicId
            );
            $pdo->prepare(
                'UPDATE orders SET status = ?, legacy_id = ?, legacy_owner = ?, session_key = ? WHERE id = ?'
            )->execute([$order['status'], $order['legacyId'], $owner, $owner, $orderId]);
            $pdo->prepare(
                'INSERT INTO payments (order_id, provider, status, amount, currency, metadata)
                 VALUES (?, "legacy-import", "imported", ?, "INR", ?)'
            )->execute([
                $orderId,
                $order['total'],
                json_encode(['legacyPaymentMethod' => $order['paymentMethod'], 'emailSent' => false]),
            ]);
        }
        $pdo->commit();
        if ($effectiveUser && (!$user || (int) $effectiveUser['id'] !== (int) $user['id'])) {
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int) $effectiveUser['id'];
        }
        api_json(200, ['imported' => true]);
    }
    if ($action === 'orders') {
        $operation = $body['operation'] ?? '';
        if ($operation === 'cancel') {
            $id = api_text($body['id'] ?? null, 'order id', 100);
            $query = $pdo->prepare(
                'SELECT o.id, p.provider, p.status AS payment_status FROM orders o
                 LEFT JOIN payments p ON p.order_id = o.id
                 WHERE o.public_id = ? AND ' . ($user ? 'o.user_id = ?' : 'o.session_key = ?') . '
                 ORDER BY p.id DESC LIMIT 1'
            );
            $query->execute(array_merge([$id], [$user ? (int) $user['id'] : api_cart_key()]));
            $order = $query->fetch();
            if (!$order || $order['payment_status'] === 'captured' || $order['provider'] === 'razorpay') {
                throw new ApiError(409, 'This order is not eligible for cancellation.');
            }
            $cancel = $pdo->prepare('UPDATE orders SET status = "Cancelled" WHERE id = ? AND status = "Pending"');
            $cancel->execute([(int) $order['id']]);
            if ($cancel->rowCount() !== 1) {
                throw new ApiError(409, 'This order is no longer eligible for cancellation.');
            }
            api_json(200, ['ok' => true]);
        }
        if ($operation !== 'place') {
            throw new ApiError(400, 'Unknown order operation.');
        }
        $customer = api_customer($body['customer'] ?? null, $user['email'] ?? '');
        $items = api_items_from_catalog($pdo, $body['items'] ?? null);
        $paymentMethod = strtolower((string) ($body['paymentMethod'] ?? ''));
        if (!in_array($paymentMethod, ['cod', 'demo'], true)) {
            throw new ApiError(400, 'Choose COD or demo payment for this order.');
        }
        $quickOrder = !empty($body['quickOrder']);
        $publicId = 'MD-' . strtoupper(bin2hex(random_bytes(6)));
        $transactionId = $paymentMethod === 'demo'
            ? 'DEMO-' . strtoupper(bin2hex(random_bytes(8)))
            : null;
        $pdo->beginTransaction();
        $orderId = api_insert_order($pdo, $customer, $items, $paymentMethod, $quickOrder, $user, $publicId);
        $payment = $pdo->prepare(
            'INSERT INTO payments (order_id, provider, status, amount, currency, metadata)
             VALUES (?, ?, ?, ?, "INR", ?)'
        );
        $payment->execute([
            $orderId,
            $paymentMethod,
            $paymentMethod === 'demo' ? 'simulated' : 'pending',
            api_order_total($items),
            json_encode(['emailSent' => false, 'transactionId' => $transactionId]),
        ]);
        if (!$quickOrder) {
            $pdo->prepare('DELETE FROM cart WHERE cart_key = ?')->execute([api_cart_key()]);
        }
        $pdo->commit();
        $emailSent = api_order_email(
            $config,
            $customer,
            $publicId,
            $items,
            api_order_total($items),
            $paymentMethod === 'cod' ? 'Payment due on delivery.' : 'Demo payment simulated; no money was transferred.'
        );
        $pdo->prepare('UPDATE payments SET metadata = ? WHERE order_id = ?')
            ->execute([json_encode(['emailSent' => $emailSent, 'transactionId' => $transactionId]), $orderId]);
        $orderQuery = $pdo->prepare('SELECT * FROM orders WHERE id = ?');
        $orderQuery->execute([$orderId]);
        $savedOrder = $orderQuery->fetch();
        $detailQuery = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
        $detailQuery->execute([$orderId]);
        $paymentQuery = $pdo->prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1');
        $paymentQuery->execute([$orderId]);
        if (!$savedOrder) {
            throw new RuntimeException('The saved order could not be loaded.');
        }
        $tracking = api_save_delivery_tracking($pdo, $savedOrder);
        api_json(201, [
            'order' => api_public_order($savedOrder, $detailQuery->fetchAll(), $paymentQuery->fetch() ?: null, $tracking),
            'emailSent' => $emailSent,
        ]);
    }
    if ($action === 'contact') {
        $name = api_text($body['name'] ?? null, 'name', 100);
        $email = api_email($body['email'] ?? null);
        $message = api_text($body['message'] ?? null, 'message', 5000);
        $pdo->prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)')
            ->execute([$name, $email, $message]);
        $sent = api_send_brevo(
            $config,
            $config['brevo_sender_email'],
            'Bookstore contact message',
            '<div style="font-family:Arial,sans-serif"><p><strong>' . api_h($name) . '</strong> (' .
                api_h($email) . ')</p><p>' . nl2br(api_h($message)) . '</p></div>'
        );
        api_json(201, ['ok' => true, 'emailSent' => $sent]);
    }
    if ($action === 'razorpay-create') {
        $customer = api_customer($body['customer'] ?? null, $user['email'] ?? '');
        $items = api_items_from_catalog($pdo, $body['items'] ?? null);
        $amount = (int) round(api_order_total($items) * 100);
        if ($amount < 100 || !in_array($config['razorpay_mode'], ['test', 'live'], true)) {
            throw new ApiError(400, 'The calculated payment amount is invalid.');
        }
        $keyPrefix = $config['razorpay_mode'] === 'live' ? 'rzp_live_' : 'rzp_test_';
        if (strpos($config['razorpay_key_id'], $keyPrefix) !== 0) {
            throw new ApiError(503, 'Razorpay keys do not match the configured payment mode.');
        }
        $publicId = 'MHB-' . bin2hex(random_bytes(12));
        $gatewayOrder = api_gateway_request($config, 'orders', 'POST', [
            'amount' => $amount,
            'currency' => 'INR',
            'receipt' => $publicId,
            'partial_payment' => false,
        ]);
        if (
            !preg_match('/^order_[A-Za-z0-9]+$/', (string) ($gatewayOrder['id'] ?? '')) ||
            (int) ($gatewayOrder['amount'] ?? 0) !== $amount ||
            ($gatewayOrder['currency'] ?? '') !== 'INR' ||
            ($gatewayOrder['status'] ?? '') !== 'created'
        ) {
            throw new ApiError(502, 'The payment gateway returned an invalid order.');
        }
        $pdo->beginTransaction();
        $orderId = api_insert_order($pdo, $customer, $items, 'razorpay', !empty($body['quickOrder']), $user, $publicId);
        $pdo->prepare('UPDATE orders SET status = "awaiting_payment" WHERE id = ?')->execute([$orderId]);
        $pdo->prepare(
            'INSERT INTO payments (order_id, provider, status, amount, currency, gateway_order_id, metadata)
             VALUES (?, "razorpay", "created", ?, "INR", ?, ?)'
        )->execute([
            $orderId,
            api_order_total($items),
            $gatewayOrder['id'],
            json_encode(['mode' => $config['razorpay_mode'], 'emailSent' => false]),
        ]);
        $pdo->commit();
        api_json(201, [
            'orderId' => $gatewayOrder['id'],
            'receiptRef' => $publicId,
            'amount' => $amount,
            'currency' => 'INR',
            'keyId' => $config['razorpay_key_id'],
            'mode' => $config['razorpay_mode'],
        ]);
    }
    if ($action === 'razorpay-verify') {
        $orderId = $body['razorpay_order_id'] ?? null;
        $paymentId = $body['razorpay_payment_id'] ?? null;
        $signature = $body['razorpay_signature'] ?? null;
        if (
            !is_string($orderId) || !preg_match('/^order_[A-Za-z0-9]+$/', $orderId) ||
            !is_string($paymentId) || !preg_match('/^pay_[A-Za-z0-9]+$/', $paymentId) ||
            !is_string($signature) || !preg_match('/^[a-f0-9]{64}$/i', $signature)
        ) {
            throw new ApiError(400, 'Razorpay payment details are invalid.');
        }
        $expectedSignature = hash_hmac('sha256', $orderId . '|' . $paymentId, $config['razorpay_key_secret']);
        if ($config['razorpay_key_secret'] === '' || !hash_equals($expectedSignature, strtolower($signature))) {
            throw new ApiError(400, 'The Razorpay payment signature is invalid.');
        }
        $lookup = $pdo->prepare(
            'SELECT p.*, p.id AS payment_row_id, p.status AS payment_status,
                    o.id AS order_row_id, o.public_id, o.customer_name, o.customer_email,
                    o.account_email, o.phone, o.address, o.city, o.total, o.quick_order
             FROM payments p JOIN orders o ON o.id = p.order_id
             WHERE p.gateway_order_id = ? AND ' . ($user ? 'o.user_id = ?' : 'o.session_key = ?') . ' LIMIT 1'
        );
        $lookup->execute([$orderId, $user ? (int) $user['id'] : api_cart_key()]);
        $pending = $lookup->fetch();
        if (!$pending) {
            throw new ApiError(404, 'The Razorpay order was not found.');
        }
        if ($pending['payment_status'] === 'captured') {
            if (!hash_equals((string) $pending['gateway_payment_id'], $paymentId)) {
                throw new ApiError(409, 'This Razorpay order is associated with another payment.');
            }
            api_json(200, [
                'receiptToken' => $pending['receipt_token'],
                'receipt' => api_receipt_payload($pdo, $config, $pending['receipt_token']),
            ]);
        }
        $expectedAmount = (int) round((float) $pending['amount'] * 100);
        $gatewayPayment = api_gateway_request($config, 'payments/' . rawurlencode($paymentId));
        if (
            ($gatewayPayment['order_id'] ?? '') !== $orderId ||
            (int) ($gatewayPayment['amount'] ?? 0) !== $expectedAmount ||
            ($gatewayPayment['currency'] ?? '') !== 'INR'
        ) {
            throw new ApiError(400, 'The payment details do not match the calculated order.');
        }
        if (($gatewayPayment['status'] ?? '') === 'authorized') {
            try {
                $gatewayPayment = api_gateway_request(
                    $config,
                    'payments/' . rawurlencode($paymentId) . '/capture',
                    'POST',
                    ['amount' => $expectedAmount, 'currency' => 'INR']
                );
            } catch (Throwable $error) {
                $confirmedPayment = api_gateway_request($config, 'payments/' . rawurlencode($paymentId));
                if (($confirmedPayment['status'] ?? '') !== 'captured') {
                    throw $error;
                }
                $gatewayPayment = $confirmedPayment;
            }
        }
        if (
            ($gatewayPayment['status'] ?? '') !== 'captured' ||
            ($gatewayPayment['order_id'] ?? '') !== $orderId ||
            (int) ($gatewayPayment['amount'] ?? 0) !== $expectedAmount ||
            ($gatewayPayment['currency'] ?? '') !== 'INR'
        ) {
            throw new ApiError(409, 'Razorpay has not captured this payment.');
        }
        $gatewayOrder = api_gateway_request($config, 'orders/' . rawurlencode($orderId));
        if (
            ($gatewayOrder['status'] ?? '') !== 'paid' ||
            (int) ($gatewayOrder['amount_paid'] ?? -1) !== $expectedAmount ||
            ($gatewayOrder['currency'] ?? '') !== 'INR'
        ) {
            throw new ApiError(409, 'Razorpay has not marked this order as paid.');
        }
        $token = bin2hex(random_bytes(32));
        $paidAt = date('Y-m-d H:i:s');
        $pdo->beginTransaction();
        $captureUpdate = $pdo->prepare(
            'UPDATE payments SET status = "captured", gateway_payment_id = ?, signature = ?,
              receipt_token = ?, payment_method = ?, paid_at = ?, metadata = ?
             WHERE id = ? AND status = "created"'
        );
        $captureUpdate->execute([
            $paymentId,
            strtolower($signature),
            $token,
            (string) ($gatewayPayment['method'] ?? 'Razorpay'),
            $paidAt,
            json_encode(['mode' => $config['razorpay_mode'], 'emailSent' => false]),
            (int) $pending['payment_row_id'],
        ]);
        if ($captureUpdate->rowCount() !== 1) {
            $pdo->rollBack();
            throw new ApiError(409, 'This payment is already being verified.');
        }
        if (!(bool) $pending['quick_order']) {
            $pdo->prepare('DELETE FROM cart WHERE cart_key = ?')->execute([api_cart_key()]);
        }
        $pdo->prepare('UPDATE orders SET status = "Pending" WHERE id = ? AND status = "awaiting_payment"')
            ->execute([(int) $pending['order_row_id']]);
        $pdo->commit();

        $detailQuery = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
        $detailQuery->execute([(int) $pending['order_row_id']]);
        $details = $detailQuery->fetchAll();
        $deliveryOrderQuery = $pdo->prepare('SELECT id, created_at, city, status FROM orders WHERE id = ?');
        $deliveryOrderQuery->execute([(int) $pending['order_row_id']]);
        $deliveryOrder = $deliveryOrderQuery->fetch();
        if (!$deliveryOrder) {
            throw new RuntimeException('Could not load delivery tracking for the paid order.');
        }
        api_save_delivery_tracking($pdo, $deliveryOrder);
        $emailItems = array_map(static function ($item) {
            return [
                'title' => $item['title_snapshot'],
                'quantity' => (int) $item['quantity'],
                'lineTotal' => (float) $item['unit_price'] * (int) $item['quantity'],
            ];
        }, $details);
        $emailSent = api_order_email(
            $config,
            [
                'name' => $pending['customer_name'],
                'email' => $pending['customer_email'],
            ],
            $pending['public_id'],
            $emailItems,
            (float) $pending['total'],
            'Payment received and verified by Razorpay.'
        );
        $pdo->prepare('UPDATE payments SET metadata = ? WHERE id = ?')
            ->execute([json_encode(['mode' => $config['razorpay_mode'], 'emailSent' => $emailSent]), (int) $pending['payment_row_id']]);
        api_json(200, [
            'receiptToken' => $token,
            'receipt' => api_receipt_payload($pdo, $config, $token),
        ]);
    }
    throw new ApiError(404, 'Unknown API action.');
}

$config = bookstore_config();
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $https,
    'httponly' => true,
    'samesite' => 'Lax',
]);
$guestCookieName = 'mahadev_guest';
$guestToken = $_COOKIE[$guestCookieName] ?? '';
if (!is_string($guestToken) || !preg_match('/^[a-f0-9]{64}$/', $guestToken)) {
    $guestToken = bin2hex(random_bytes(32));
    setcookie($guestCookieName, $guestToken, [
        'expires' => time() + 31536000,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}
$GLOBALS['api_guest_token'] = $guestToken;
session_start();

$action = isset($_GET['action']) && is_string($_GET['action']) ? $_GET['action'] : '';
try {
    $pdo = bookstore_db($config);
    api_migrate_session_guest_key($pdo);
    api_handle($pdo, $config, $action);
} catch (ApiError $error) {
    api_json($error->status, ['error' => $error->getMessage()]);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Bookstore API error: ' . $error->getMessage());
    if ($action === 'reviews') {
        api_json(500, ['error' => 'Review request failed: ' . $error->getMessage()]);
    }
    api_json(500, ['error' => 'The server could not complete the request. Please try again.']);
}
