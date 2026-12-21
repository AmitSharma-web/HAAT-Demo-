<?php

declare(strict_types=1);

final class Mailer
{
    public static function isSmtpConfigured(): bool
    {
        return Env::get('SMTP_HOST') !== ''
            && Env::get('SMTP_USER') !== ''
            && Env::get('SMTP_PASS') !== '';
    }

    public static function sendMail(string $to, string $subject, string $text, string $html): array
    {
        $host = Env::get('SMTP_HOST');
        $user = Env::get('SMTP_USER');
        $pass = Env::get('SMTP_PASS');
        if ($host === '' || $user === '' || $pass === '') {
            return ['sent' => false, 'reason' => 'SMTP_HOST, SMTP_USER, or SMTP_PASS not configured'];
        }

        $port = Env::int('SMTP_PORT', 587);
        $secure = Env::bool('SMTP_SECURE', false);
        $from = Env::get('SMTP_FROM', 'Haat <no-reply@haat.local>');
        $fromAddress = self::extractEmail($from) ?: $user;

        $remote = ($secure ? 'ssl://' : '') . $host . ':' . $port;
        $context = stream_context_create([
            'ssl' => [
                'verify_peer' => true,
                'verify_peer_name' => true,
                'allow_self_signed' => false,
            ],
        ]);

        $socket = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
        if (!is_resource($socket)) {
            throw new RuntimeException("SMTP connection failed: {$errstr} ({$errno})");
        }

        stream_set_timeout($socket, 15);

        try {
            self::expect($socket, 220);
            self::command($socket, 'EHLO localhost', 250);

            if (!$secure && $port === 587) {
                self::command($socket, 'STARTTLS', 220);
                if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    throw new RuntimeException('Failed to enable STARTTLS encryption.');
                }
                self::command($socket, 'EHLO localhost', 250);
            }

            if ($user !== '') {
                self::command($socket, 'AUTH LOGIN', 334);
                self::command($socket, base64_encode($user), 334);
                self::command($socket, base64_encode($pass), 235);
            }

            self::command($socket, "MAIL FROM:<{$fromAddress}>", 250);
            self::command($socket, "RCPT TO:<{$to}>", 250);
            self::command($socket, 'DATA', 354);

            $boundary = 'haat_' . bin2hex(random_bytes(8));
            $headers = [
                'Date: ' . date('r'),
                'Message-ID: <' . bin2hex(random_bytes(16)) . '@haat.local>',
                'From: ' . $from,
                'To: ' . $to,
                'Subject: ' . self::encodeHeader($subject),
                'MIME-Version: 1.0',
                "Content-Type: multipart/alternative; boundary=\"{$boundary}\"",
            ];

            $body = implode("\r\n", [
                "--{$boundary}",
                'Content-Type: text/plain; charset=UTF-8',
                'Content-Transfer-Encoding: base64',
                '',
                chunk_split(base64_encode($text)),
                "--{$boundary}",
                'Content-Type: text/html; charset=UTF-8',
                'Content-Transfer-Encoding: base64',
                '',
                chunk_split(base64_encode($html)),
                "--{$boundary}--",
                '.',
            ]);

            $payload = implode("\r\n", $headers) . "\r\n\r\n" . $body . "\r\n";
            fwrite($socket, $payload);
            self::expect($socket, 250);
            self::command($socket, 'QUIT', 221);

            return ['sent' => true];
        } finally {
            fclose($socket);
        }
    }

    public static function sendOtpEmail(string $to, string $name, string $otp, int $expiresMinutes): array
    {
        $safeName = htmlspecialchars($name !== '' ? $name : 'there', ENT_QUOTES, 'UTF-8');
        $subject = "{$otp} is your Haat verification code";
        $text = implode("\n", [
            "Hi {$name},",
            '',
            "Your Haat verification code is: {$otp}",
            "This code expires in {$expiresMinutes} minutes.",
            '',
            "If you didn't request this code, you can safely ignore this email.",
        ]);

        $html = <<<HTML
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e0; border-radius: 16px; background: #faf9f6; color: #1f1f1c;">
  <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #6f6e68;">Haat Verification</p>
  <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 600;">Confirm your email address</h2>
  <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.5;">Hi {$safeName}, use the 6-digit code below to verify your email:</p>
  <div style="margin: 20px 0; padding: 16px; text-align: center; background: #ffffff; border: 1px solid #e5e5e0; border-radius: 12px; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1f1f1c;">
    {$otp}
  </div>
  <p style="margin: 0; font-size: 13px; color: #6f6e68;">This code expires in {$expiresMinutes} minutes. If you didn't request it, ignore this email.</p>
</div>
HTML;

        $result = self::sendMail($to, $subject, $text, $html);
        if (!$result['sent']) {
            error_log("[otp:email] Verification code for {$to}: {$otp} (valid {$expiresMinutes}m)");
        }
        return $result;
    }

    public static function sendPasswordResetEmail(string $to, string $name, string $resetUrl): array
    {
        $safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
        $safeUrl = htmlspecialchars($resetUrl, ENT_QUOTES, 'UTF-8');
        $text = "Hi {$name},\n\nReset your password with this link (valid for 15 minutes):\n{$resetUrl}\n\nIf you didn't ask for this, ignore this email.";
        $html = "<p>Hi {$safeName},</p><p>Reset your password with this link (valid for 15 minutes):</p><p><a href=\"{$safeUrl}\">{$safeUrl}</a></p><p>If you didn't ask for this, ignore this email.</p>";

        $result = self::sendMail($to, 'Reset your Haat password', $text, $html);
        if (!$result['sent']) {
            error_log("[auth] Password reset link for {$to}: {$resetUrl}");
        }
        return $result;
    }

    private static function command($socket, string $cmd, int $expectedCode): string
    {
        fwrite($socket, $cmd . "\r\n");
        return self::expect($socket, $expectedCode);
    }

    private static function expect($socket, int $expectedCode): string
    {
        $response = '';
        while (($line = fgets($socket, 512)) !== false) {
            $response .= $line;
            if (strlen($line) >= 4 && $line[3] === ' ') {
                break;
            }
        }

        $code = (int) substr($response, 0, 3);
        if ($code !== $expectedCode) {
            throw new RuntimeException("SMTP error (expected {$expectedCode}, got {$code}): " . trim($response));
        }

        return $response;
    }

    private static function extractEmail(string $from): string
    {
        if (preg_match('/<([^>]+)>/', $from, $m)) {
            return trim($m[1]);
        }
        return trim($from);
    }

    private static function encodeHeader(string $value): string
    {
        return '=?UTF-8?B?' . base64_encode($value) . '?=';
    }
}
