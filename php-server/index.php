<?php

declare(strict_types=1);

require_once __DIR__ . '/src/Env.php';
require_once __DIR__ . '/src/Response.php';
require_once __DIR__ . '/src/Store.php';
require_once __DIR__ . '/src/Jwt.php';
require_once __DIR__ . '/src/Mailer.php';
require_once __DIR__ . '/src/Sms.php';
require_once __DIR__ . '/src/AuthController.php';
require_once __DIR__ . '/src/ProductsController.php';
require_once __DIR__ . '/src/OrdersController.php';

Env::load(__DIR__ . '/.env');

$origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
$allowedOrigins = Env::clientUrls();
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$uriPath = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);

set_exception_handler(static function (Throwable $e): void {
    error_log('[error] ' . $e->getMessage());
    Response::json(['message' => 'Something went wrong. Please try again.'], 500);
});

if ($uriPath === '/api/health' && $method === 'GET') {
    Response::json([
        'ok' => true,
        'service' => 'haat-php-api',
        'time' => gmdate('c'),
    ]);
}

$rawBody = file_get_contents('php://input');
$body = [];
if (is_string($rawBody) && trim($rawBody) !== '') {
    $decoded = json_decode($rawBody, true);
    if (is_array($decoded)) {
        $body = $decoded;
    }
}

$store = new Store(__DIR__ . '/data');

if ($uriPath === '/api/auth' || str_starts_with($uriPath, '/api/auth/')) {
    $subPath = substr($uriPath, strlen('/api/auth'));
    $auth = new AuthController($store);
    $auth->handle($method, $subPath === false ? '' : $subPath, $body);
}

if ($uriPath === '/api/products' || str_starts_with($uriPath, '/api/products/')) {
    $subPath = substr($uriPath, strlen('/api/products'));
    $products = new ProductsController($store);
    $products->handle($method, $subPath === false ? '' : $subPath, $_GET);
}

if ($uriPath === '/api/orders' || str_starts_with($uriPath, '/api/orders/')) {
    $subPath = substr($uriPath, strlen('/api/orders'));
    $auth = new AuthController($store);
    $orders = new OrdersController($store, $auth);
    $orders->handle($method, $subPath === false ? '' : $subPath, $body);
}

Response::json(['message' => "Not found: {$method} {$uriPath}"], 404);
