<?php

declare(strict_types=1);

if ($argc < 2) {
    exit(1);
}

require_once __DIR__ . '/src/Env.php';
require_once __DIR__ . '/src/Mailer.php';

Env::load(__DIR__ . '/.env');

$raw = base64_decode((string) $argv[1], true);
if (!is_string($raw)) {
    exit(1);
}

$job = json_decode($raw, true);
if (!is_array($job) || empty($job['to']) || empty($job['otp'])) {
    exit(1);
}

try {
    Mailer::sendOtpEmail(
        (string) $job['to'],
        (string) ($job['name'] ?? 'there'),
        (string) $job['otp'],
        (int) ($job['expiresMinutes'] ?? 10)
    );
} catch (Throwable $e) {
    error_log('[otp:email:async] delivery failed: ' . $e->getMessage());
}
