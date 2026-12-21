<?php

declare(strict_types=1);

final class OrdersController
{
    private const FREE_SHIPPING_AT = 75.0;
    private const SHIPPING_FEE = 6.0;

    public function __construct(
        private Store $store,
        private AuthController $auth
    ) {}

    public function handle(string $method, string $subPath, array $body): void
    {
        if ($method === 'GET' && ($subPath === '' || $subPath === '/')) {
            $this->list();
        }

        if ($method === 'POST' && ($subPath === '' || $subPath === '/')) {
            $this->create($body);
        }

        if ($method === 'PATCH' && preg_match('#^/([^/]+)/deliver$#', $subPath, $m)) {
            $this->markDelivered(urldecode($m[1]));
        }

        if ($method === 'POST' && preg_match('#^/([^/]+)/return$#', $subPath, $m)) {
            $this->requestReturn(urldecode($m[1]), $body);
        }

        Response::json(['message' => "Not found: {$method} /api/orders{$subPath}"], 404);
    }

    private function list(): void
    {
        $user = $this->auth->requireAuthenticatedUser();
        $all = $this->store->read('orders', []);
        $mine = array_values(array_filter(
            $all,
            static fn(array $order): bool => ($order['userId'] ?? '') === $user['id']
        ));

        usort($mine, static fn(array $a, array $b): int => strcmp((string) ($b['createdAt'] ?? ''), (string) ($a['createdAt'] ?? '')));

        $totalSpent = 0.0;
        $paymentModes = [];
        foreach ($mine as $order) {
            $totalSpent += (float) ($order['total'] ?? 0);
            $channel = (string) ($order['payment']['channel'] ?? ($order['payment']['method'] ?? 'Other'));
            $paymentModes[$channel] = ($paymentModes[$channel] ?? 0) + 1;
        }

        Response::json([
            'orders' => $mine,
            'summary' => [
                'totalOrders' => count($mine),
                'totalSpent' => round($totalSpent, 2),
                'paymentModes' => $paymentModes,
            ],
        ]);
    }

    private function create(array $body): void
    {
        $user = $this->auth->requireAuthenticatedUser();

        $items = $body['items'] ?? [];
        if (!is_array($items) || $items === []) {
            Response::json(['message' => 'Your bag is empty.'], 400);
        }

        $shipping = is_array($body['shipping'] ?? null) ? $body['shipping'] : [];
        $fullName = trim((string) ($shipping['fullName'] ?? ''));
        $email = strtolower(trim((string) ($shipping['email'] ?? $user['email'])));
        $phone = trim((string) ($shipping['phone'] ?? ''));
        $address = trim((string) ($shipping['address'] ?? ''));
        $city = trim((string) ($shipping['city'] ?? ''));
        $state = trim((string) ($shipping['state'] ?? ''));
        $postalCode = trim((string) ($shipping['postalCode'] ?? ''));

        if (mb_strlen($fullName) < 2) {
            Response::json(['message' => 'Enter your full name for delivery.'], 400);
        }
        if ($address === '' || $city === '' || $postalCode === '') {
            Response::json(['message' => 'Complete your street address, city, and PIN/ZIP code.'], 400);
        }
        if ($phone === '') {
            Response::json(['message' => 'Enter a contact phone number for delivery.'], 400);
        }

        $paymentMethod = (string) ($body['paymentMethod'] ?? 'razorpay');
        if (!in_array($paymentMethod, ['razorpay', 'cod'], true)) {
            Response::json(['message' => 'Unsupported payment method.'], 400);
        }

        $catalog = $this->store->read('products', []);
        $byId = [];
        foreach ($catalog as $product) {
            $pid = (int) ($product['id'] ?? $product['productId'] ?? 0);
            if ($pid > 0) {
                $byId[$pid] = $product;
            }
        }

        $lineItems = [];
        $subtotal = 0.0;
        foreach ($items as $entry) {
            $pid = (int) ($entry['id'] ?? 0);
            $qty = (int) ($entry['quantity'] ?? 0);
            if ($pid <= 0 || $qty <= 0 || !isset($byId[$pid])) {
                continue;
            }
            $product = $byId[$pid];
            $price = (float) ($product['price'] ?? 0);
            $lineItems[] = [
                'productId' => $pid,
                'name' => $product['name'] ?? '',
                'price' => $price,
                'quantity' => $qty,
                'image' => $product['image'] ?? '',
            ];
            $subtotal += $price * $qty;
        }

        if ($lineItems === []) {
            Response::json(['message' => 'No valid products found in your bag.'], 400);
        }

        $promoCode = strtoupper(trim((string) ($body['promoCode'] ?? '')));
        $discount = $promoCode === 'HAAT10' ? round($subtotal * 0.10, 2) : 0.0;
        $discountedSubtotal = max(0.0, $subtotal - $discount);
        $shippingCost = $discountedSubtotal >= self::FREE_SHIPPING_AT ? 0.0 : self::SHIPPING_FEE;
        $total = round($discountedSubtotal + $shippingCost, 2);

        $paymentId = $paymentMethod === 'razorpay'
            ? trim((string) ($body['razorpayPaymentId'] ?? ('pay_demo_' . bin2hex(random_bytes(6)))))
            : ('cod_' . bin2hex(random_bytes(5)));
        $paymentChannel = trim((string) ($body['razorpayMethod'] ?? ($paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Demo')));

        $order = [
            'id' => 'ORD-' . strtoupper(bin2hex(random_bytes(4))),
            'userId' => $user['id'],
            'status' => 'placed',
            'deliveredAt' => null,
            'items' => $lineItems,
            'subtotal' => round($subtotal, 2),
            'discount' => $discount,
            'promoCode' => $promoCode === 'HAAT10' ? 'HAAT10' : '',
            'shippingCost' => $shippingCost,
            'total' => $total,
            'shipping' => [
                'fullName' => $fullName,
                'email' => $email,
                'phone' => $phone,
                'address' => $address,
                'city' => $city,
                'state' => $state,
                'postalCode' => $postalCode,
            ],
            'payment' => [
                'method' => $paymentMethod,
                'channel' => $paymentChannel,
                'paymentId' => $paymentId,
                'status' => $paymentMethod === 'razorpay' ? 'paid_demo' : 'pending_cod',
            ],
            'createdAt' => gmdate('c'),
        ];

        $this->store->update('orders', static function (array $orders) use ($order): array {
            $orders[] = $order;
            return $orders;
        });

        Response::json([
            'order' => $order,
            'message' => 'Order placed successfully!',
        ], 201);
    }

    private function markDelivered(string $orderId): void
    {
        $user = $this->auth->requireAuthenticatedUser();
        $updatedOrder = null;

        $this->store->update('orders', static function (array $orders) use ($orderId, $user, &$updatedOrder): array {
            foreach ($orders as &$order) {
                if (($order['id'] ?? '') === $orderId && ($order['userId'] ?? '') === $user['id']) {
                    $order['status'] = 'delivered';
                    $order['deliveredAt'] = $order['deliveredAt'] ?? gmdate('c');
                    $updatedOrder = $order;
                    break;
                }
            }
            return $orders;
        });

        if (!$updatedOrder) {
            Response::json(['message' => 'Order not found.'], 404);
        }

        Response::json([
            'order' => $updatedOrder,
            'message' => "Order {$orderId} marked as delivered.",
        ]);
    }

    private function requestReturn(string $orderId, array $body): void
    {
        $user = $this->auth->requireAuthenticatedUser();
        $productId = (int) ($body['productId'] ?? 0);
        $reason = trim((string) ($body['reason'] ?? ''));
        $note = trim((string) ($body['note'] ?? ''));

        if ($productId <= 0) {
            Response::json(['message' => 'Select a product to return.'], 400);
        }
        if (mb_strlen($reason) < 3) {
            Response::json(['message' => 'Please select a return reason.'], 400);
        }

        $errorMsg = '';
        $errorStatus = 404;
        $updatedOrder = null;

        $this->store->update('orders', static function (array $orders) use ($orderId, $user, $productId, $reason, $note, &$updatedOrder, &$errorMsg, &$errorStatus): array {
            foreach ($orders as &$order) {
                if (($order['id'] ?? '') !== $orderId || ($order['userId'] ?? '') !== $user['id']) {
                    continue;
                }

                if (($order['status'] ?? 'placed') !== 'delivered') {
                    $errorStatus = 400;
                    $errorMsg = 'Only delivered orders can be returned.';
                    return $orders;
                }

                $foundItem = false;
                foreach ($order['items'] as &$item) {
                    if ((int) ($item['productId'] ?? 0) === $productId) {
                        $foundItem = true;
                        if (!empty($item['returnRequest'])) {
                            $errorStatus = 409;
                            $errorMsg = 'A return has already been requested for this item.';
                            return $orders;
                        }
                        $item['returnRequest'] = [
                            'returnId' => 'RET-' . strtoupper(bin2hex(random_bytes(3))),
                            'status' => 'return_requested',
                            'reason' => $reason,
                            'note' => mb_substr($note, 0, 300),
                            'requestedAt' => gmdate('c'),
                        ];
                        break;
                    }
                }

                if (!$foundItem) {
                    $errorStatus = 404;
                    $errorMsg = 'Product not found in this order.';
                    return $orders;
                }

                $order['hasReturns'] = true;
                $updatedOrder = $order;
                return $orders;
            }

            $errorStatus = 404;
            $errorMsg = 'Order not found.';
            return $orders;
        });

        if (!$updatedOrder) {
            Response::json(['message' => $errorMsg ?: 'Order not found.'], $errorStatus);
        }

        Response::json([
            'order' => $updatedOrder,
            'message' => 'Return request submitted successfully.',
        ]);
    }
}
