<?php

declare(strict_types=1);

final class Env
{
    private static array $values = [];

    public static function load(string $envPath): void
    {
        if (!is_file($envPath)) {
            return;
        }

        $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return;
        }

        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                continue;
            }

            $pos = strpos($trimmed, '=');
            if ($pos === false) {
                continue;
            }

            $key = trim(substr($trimmed, 0, $pos));
            $val = trim(substr($trimmed, $pos + 1));

            if (
                (str_starts_with($val, '"') && str_ends_with($val, '"')) ||
                (str_starts_with($val, "'") && str_ends_with($val, "'"))
            ) {
                $val = substr($val, 1, -1);
            }

            self::$values[$key] = $val;
            $_ENV[$key] = $val;
        }
    }

    public static function get(string $key, string $default = ''): string
    {
        if (array_key_exists($key, self::$values)) {
            return self::$values[$key];
        }
        $envVal = getenv($key);
        return $envVal !== false ? (string) $envVal : $default;
    }

    public static function int(string $key, int $default): int
    {
        $val = self::get($key, '');
        return $val !== '' ? (int) $val : $default;
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $val = strtolower(self::get($key, ''));
        if ($val === '') {
            return $default;
        }
        return in_array($val, ['1', 'true', 'yes', 'on'], true);
    }

    public static function isProduction(): bool
    {
        return strtolower(self::get('NODE_ENV', 'development')) === 'production';
    }

    public static function clientUrls(): array
    {
        $raw = self::get('CLIENT_URL', 'http://localhost:5173');
        $parts = array_map(
            static fn(string $origin): string => rtrim(trim($origin), '/'),
            explode(',', $raw)
        );
        return array_values(array_filter($parts, static fn(string $v): bool => $v !== ''));
    }
}
