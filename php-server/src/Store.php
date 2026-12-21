<?php

declare(strict_types=1);

final class Store
{
    private string $dataDir;

    public function __construct(string $dataDir)
    {
        $this->dataDir = rtrim($dataDir, '/\\');
        if (!is_dir($this->dataDir)) {
            mkdir($this->dataDir, 0775, true);
        }
    }

    public function read(string $name, array $default = []): array
    {
        $path = $this->path($name);
        if (!is_file($path)) {
            return $default;
        }

        $fp = fopen($path, 'rb');
        if ($fp === false) {
            return $default;
        }

        try {
            flock($fp, LOCK_SH);
            $raw = stream_get_contents($fp);
            flock($fp, LOCK_UN);
        } finally {
            fclose($fp);
        }

        if ($raw === false || trim($raw) === '') {
            return $default;
        }

        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : $default;
    }

    public function update(string $name, callable $mutator, array $default = []): mixed
    {
        $path = $this->path($name);
        $fp = fopen($path, 'c+b');
        if ($fp === false) {
            throw new RuntimeException("Unable to open data store: {$name}");
        }

        try {
            flock($fp, LOCK_EX);
            $raw = stream_get_contents($fp);
            $current = $default;
            if ($raw !== false && trim($raw) !== '') {
                $decoded = json_decode($raw, true);
                if (is_array($decoded)) {
                    $current = $decoded;
                }
            }

            $result = null;
            $updated = $mutator($current, $result);

            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, json_encode($updated, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            fflush($fp);
            flock($fp, LOCK_UN);

            return $result;
        } finally {
            fclose($fp);
        }
    }

    private function path(string $name): string
    {
        return $this->dataDir . DIRECTORY_SEPARATOR . $name . '.json';
    }
}
