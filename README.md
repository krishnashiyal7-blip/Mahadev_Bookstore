# MAHADEV BOOKSTORE

A responsive, multi-page student bookstore built with HTML, CSS, JavaScript, PHP, and MySQL.

## Run with XAMPP

1. Install XAMPP with Apache, MySQL/MariaDB, PHP PDO MySQL, and PHP cURL enabled.
2. Copy the project folder into `xampp/htdocs/mahadev-bookstore`.
3. Start Apache and MySQL in the XAMPP Control Panel.
4. In phpMyAdmin, import `mahadev-bookstore-setup.sql`. It creates the database and required tables and inserts the four categories and all 121 current books.
5. Open `http://localhost/mahadev-bookstore/`; the storefront requests its catalog and customer data from the PHP/MySQL API.

The Reviews page creates or upgrades its `reviews` table on first use, including the customer and book name columns, so existing installations do not need a full database re-import.

The local MySQL defaults are configured for XAMPP (`127.0.0.1`, database `mahadev_bookstore`, user `root`, blank password). If your settings differ or you use Razorpay/Brevo, create `config.local.php` in the project root:

```php
<?php
return [
    'DB_HOST' => '127.0.0.1',
    'DB_PORT' => '3306',
    'DB_NAME' => 'mahadev_bookstore',
    'DB_USER' => 'root',
    'DB_PASSWORD' => '',
    'APP_ORIGIN' => 'http://localhost',
    'RAZORPAY_MODE' => 'test',
    'RAZORPAY_KEY_ID' => '',
    'RAZORPAY_KEY_SECRET' => '',
    'BREVO_API_KEY' => '',
    'BREVO_SENDER_EMAIL' => '',
    'BREVO_SENDER_NAME' => 'Mahadev Bookstore',
];
```

`config.local.php` is ignored by Git and blocked from direct web access. Keep its credentials on the server; never put secrets in JavaScript or commit them. Razorpay Test Mode is the safe default. The site has no npm dependencies. Live Server and `file://` can preview static content, but database-backed features and checkout require Apache/PHP through localhost. `APP_ORIGIN` should be the origin used to open the site (for example, `http://localhost:8080` if using a non-default port).

## Pages

Home, Login, Register, Books, Categories, Book Details, Cart, Checkout, My Orders, Payment Successful, Payment Failed, About Us, Contact Us, Wishlist, My Profile, Track Order, Reviews & Ratings, FAQ, and Admin Dashboard.

## Features

- Save books to a customer wishlist and remove or add wishlist books to the cart.
- Update customer profile name, email, phone, address, city and password.
- Track a real MySQL order status using the order ID and checkout email.
- Submit and update customer ratings and comments for books.
- Use the college-project demo admin account (`admin@mahadev.com` / `Admin@123`) on first setup to manage books, categories, customers, orders, messages and reviews.
- The Admin Dashboard stores catalog, order and message actions in MySQL.

- Search books by title, author, subject, and description; filter by category.
- Browse books in the 12 COMMERCE, BCA, MCA, and GENERAL KNOWLEDGE categories, with descriptions, authors, prices, and cover images.
- Use category dashboards to browse Commerce by English or Gujarati medium and BCA/MCA by semester.
- Browse six subject books in every BCA and MCA semester, with semester filters on the Books page.
- Cream (#F5EBDD) backgrounds and Navy Blue (#172D4D) accents are used consistently across the storefront.
- Add books to a persistent cart, choose quantities, use Buy Now, and review the total.
- MySQL stores accounts (with hashed passwords), books, categories, carts, orders, order items, payments, delivery tracking, and contact messages.
- The database schema includes `users`, `books`, `categories`, `cart`, `orders`, `order_items`, `payments`, `delivery`, and `contact_messages`.
- Books and categories are loaded dynamically from MySQL. The first visit imports any existing browser-only accounts, cart, and order history into the database; imported passwords are immediately hashed.
- Choose COD, Google Pay or PhonePe through Razorpay's verified UPI Checkout, the local Demo Payment simulation, or Razorpay Checkout for other supported methods.
- Razorpay orders are priced from the MySQL catalog; online orders are saved in My Orders only after PHP verifies that Razorpay captured the payment.
- Razorpay Standard Checkout provides the UPI and card methods enabled for the merchant account; Google Pay and PhonePe are UPI app options where Razorpay makes them available.
- The backend sends a welcome email after registration, an order confirmation after order placement, and an order/payment confirmation after Razorpay verifies successful payment. Order emails include the student name, book details, server-calculated total, and order ID.
- The Razorpay success page displays a server-verified payment receipt. The failure page distinguishes failed, cancelled, and unverified attempts.
- View persisted order and item details, saved delivery status/location/estimated arrival, and Google Maps view of the destination city in My Orders; cancel eligible pending orders (verified Razorpay payments require contacting the bookstore).
- Create an account and sign in/out to view order history associated with the account.
- Responsive layouts and navigation for mobile and desktop.

`RAZORPAY_MODE=test` accepts only Test Mode keys (`rzp_test_...`). For real payments, explicitly set `RAZORPAY_MODE=live` and use Live keys (`rzp_live_...`); this can collect real money. Configure the merchant's UPI ID and supported payment methods in the Razorpay Dashboard; this app does not generate direct-VPA QR codes or claim payment success without server verification. Keep `RAZORPAY_KEY_SECRET` and `BREVO_API_KEY` only in the ignored `config.local.php` file and never place them in frontend code or share them. Brevo requires a verified sender address in `BREVO_SENDER_EMAIL`. If email delivery is unavailable, the account/order/payment still succeeds and the page reports that its email could not be sent. The SQL setup uses `INSERT IGNORE` so importing it again will not overwrite existing catalog or customer data; edit existing book rows in MySQL when changing catalog details.

This project remains a student/demo app, not a production payment system. Use Razorpay Test Mode for testing; live keys can collect real money. Do not expose a default XAMPP installation or phpMyAdmin to the public internet. Production use requires HTTPS, webhook reconciliation, production monitoring, and a security review. COD is recorded only; Demo Payment remains a local simulation. Delivery status, location, and ETA are saved in MySQL but advance on a simulated schedule; Google Maps shows the destination city rather than live courier GPS. Book cover artwork is generated locally; maps, fonts, and Razorpay Checkout require an internet connection.
