<?php
declare(strict_types=1);

function bookstore_config(): array
{
    $local = [];
    $localFile = __DIR__ . DIRECTORY_SEPARATOR . 'config.local.php';
    if (is_file($localFile)) {
        $loaded = require $localFile;
        if (is_array($loaded)) {
            $local = $loaded;
        }
    }

    $value = static function (string $key, $default = '') use ($local) {
        $environment = getenv($key);
        return $environment !== false && $environment !== '' ? $environment : ($local[$key] ?? $default);
    };

    return [
        'db_host' => $value('DB_HOST', '127.0.0.1'),
        'db_port' => $value('DB_PORT', '3306'),
        'db_name' => $value('DB_NAME', 'mahadev_bookstore'),
        'db_user' => $value('DB_USER', 'root'),
        'db_password' => $value('DB_PASSWORD', ''),
        'app_origin' => $value('APP_ORIGIN', ''),
        'razorpay_key_id' => $value('RAZORPAY_KEY_ID'),
        'razorpay_key_secret' => $value('RAZORPAY_KEY_SECRET'),
        'razorpay_mode' => strtolower((string) $value('RAZORPAY_MODE', 'test')),
        'brevo_api_key' => $value('BREVO_API_KEY'),
        'brevo_sender_email' => $value('BREVO_SENDER_EMAIL'),
        'brevo_sender_name' => $value('BREVO_SENDER_NAME', 'Mahadev Bookstore'),
    ];
}

function bookstore_db(?array $config = null): PDO
{
    $config = $config ?? bookstore_config();
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $config['db_host'],
        $config['db_port'],
        $config['db_name']
    );
    return new PDO($dsn, $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}
