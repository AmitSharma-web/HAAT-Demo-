<?php

declare(strict_types=1);

final class ProductsController
{
    private const VALID_SORTS = ['featured', 'price-asc', 'price-desc', 'rating', 'newest'];

    public function __construct(private Store $store) {}

    public function handle(string $method, string $subPath, array $query): void
    {
        if ($method !== 'GET') {
            Response::json(['message' => "Not found: {$method} /api/products{$subPath}"], 404);
        }

        if ($subPath === '' || $subPath === '/') {
            $this->list($query);
        }

        if (preg_match('#^/([^/]+)/related$#', $subPath, $m)) {
            $this->related(urldecode($m[1]));
        }

        if (preg_match('#^/([^/]+)$#', $subPath, $m)) {
            $this->show(urldecode($m[1]));
        }

        Response::json(['message' => "Not found: {$method} /api/products{$subPath}"], 404);
    }

    private function list(array $query): void
    {
        $search = mb_substr(trim((string) ($query['search'] ?? '')), 0, 80);
        $category = trim((string) ($query['category'] ?? 'All'));
        $sort = in_array($query['sort'] ?? '', self::VALID_SORTS, true) ? (string) $query['sort'] : 'featured';
        $page = max(1, (int) ($query['page'] ?? 1));
        $limit = min(200, max(1, (int) ($query['limit'] ?? 24)));

        $all = $this->store->read('products', []);
        $filtered = array_values(array_filter($all, static function (array $item) use ($search, $category): bool {
            if ($category !== '' && $category !== 'All' && ($item['category'] ?? '') !== $category) {
                return false;
            }
            if ($search !== '') {
                $needle = mb_strtolower($search);
                $haystack = mb_strtolower(
                    ($item['name'] ?? '') . ' ' .
                    ($item['description'] ?? '') . ' ' .
                    ($item['category'] ?? '')
                );
                if (!str_contains($haystack, $needle)) {
                    return false;
                }
            }
            return true;
        }));

        usort($filtered, static function (array $a, array $b) use ($sort): int {
            return match ($sort) {
                'price-asc' => ((float) ($a['price'] ?? 0)) <=> ((float) ($b['price'] ?? 0)),
                'price-desc' => ((float) ($b['price'] ?? 0)) <=> ((float) ($a['price'] ?? 0)),
                'rating' => ((float) ($b['rating'] ?? 0)) <=> ((float) ($a['rating'] ?? 0)),
                'newest' => ((int) ($b['productId'] ?? 0)) <=> ((int) ($a['productId'] ?? 0)),
                default => ((int) ($a['productId'] ?? 0)) <=> ((int) ($b['productId'] ?? 0)),
            };
        });

        $total = count($filtered);
        $offset = ($page - 1) * $limit;
        $items = array_map([self::class, 'normalize'], array_slice($filtered, $offset, $limit));

        Response::json([
            'products' => $items,
            'total' => $total,
            'page' => $page,
            'pages' => max(1, (int) ceil($total / $limit)),
            'limit' => $limit,
            'source' => 'db',
        ]);
    }

    private function show(string $idOrSlug): void
    {
        $product = $this->findByIdOrSlug($idOrSlug);
        if (!$product) {
            Response::json(['message' => 'We could not find that product.'], 404);
        }

        Response::json(['product' => self::normalize($product), 'source' => 'db']);
    }

    private function related(string $idOrSlug): void
    {
        $product = $this->findByIdOrSlug($idOrSlug);
        if (!$product) {
            Response::json(['message' => 'We could not find that product.'], 404);
        }

        $all = $this->store->read('products', []);
        $related = array_values(array_filter($all, static function (array $item) use ($product): bool {
            return ($item['category'] ?? '') === ($product['category'] ?? '')
                && ($item['productId'] ?? null) !== ($product['productId'] ?? null);
        }));

        Response::json([
            'products' => array_map([self::class, 'normalize'], array_slice($related, 0, 4)),
            'source' => 'db',
        ]);
    }

    private static function normalize(array $item): array
    {
        $id = (int) ($item['id'] ?? $item['productId'] ?? 0);
        return array_merge($item, ['id' => $id, 'productId' => $id]);
    }

    private function findByIdOrSlug(string $idOrSlug): ?array
    {
        $all = $this->store->read('products', []);
        $isNumeric = ctype_digit($idOrSlug);
        $numId = $isNumeric ? (int) $idOrSlug : null;

        foreach ($all as $item) {
            if ($numId !== null && ((int) ($item['productId'] ?? 0)) === $numId) {
                return $item;
            }
            if (($item['slug'] ?? '') === $idOrSlug) {
                return $item;
            }
        }
        return null;
    }
}
