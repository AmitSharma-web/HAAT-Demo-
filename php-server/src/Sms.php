<?php

declare(strict_types=1);

final class Sms
{
    public const CARRIER_GATEWAYS = [
        'att' => 'txt.att.net',
        'tmobile' => 'tmomail.net',
        'verizon' => 'vtext.com',
        'sprint' => 'messaging.sprintpcs.com',
        'cricket' => 'sms.cricketwireless.net',
        'boost' => 'sms.myboostmobile.com',
        'metro' => 'mymetropcs.com',
        'uscellular' => 'email.uscc.net',
        'fi' => 'msg.fi.google.com',
    ];

    public static function sendOtpSms(
        string $to,
        string $otp,
        int $expiresMinutes,
        string $carrierGateway = ''
    ): array {
        $message = "Your Haat verification code is {$otp}. Valid for {$expiresMinutes} minutes.";
        $gatewayDomain = self::resolveGatewayDomain($carrierGateway);

        if ($gatewayDomain !== '') {
            $digits = preg_replace('/\D/', '', $to) ?? '';
            $localDigits = substr($digits, -10);
            $gatewayAddress = "{$localDigits}@{$gatewayDomain}";
            try {
                $mailResult = Mailer::sendMail($gatewayAddress, 'Haat OTP', $message, "<p>{$message}</p>");
                if (!empty($mailResult['sent'])) {
                    return ['sent' => true, 'provider' => 'smtp-gateway', 'target' => $gatewayAddress];
                }
            } catch (Throwable $e) {
                error_log('[otp:sms] smtp-gateway failed: ' . $e->getMessage());
            }
        }

        $provider = strtolower(Env::get('SMS_PROVIDER', 'console'));
        if ($provider === 'textbelt' && function_exists('curl_init')) {
            $ch = curl_init('https://textbelt.com/text');
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 10,
                CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                CURLOPT_POSTFIELDS => json_encode([
                    'phone' => $to,
                    'message' => $message,
                    'key' => Env::get('TEXTBELT_KEY', 'textbelt') ?: 'textbelt',
                ]),
            ]);
            $raw = curl_exec($ch);
            curl_close($ch);

            if (is_string($raw)) {
                $data = json_decode($raw, true);
                if (!empty($data['success'])) {
                    return ['sent' => true, 'provider' => 'textbelt', 'textId' => $data['textId'] ?? null];
                }
                error_log('[otp:sms] Textbelt did not deliver: ' . ($data['error'] ?? 'unknown error'));
            }
        }

        error_log("[otp:sms] Mobile verification code for {$to}: {$otp} (valid {$expiresMinutes}m)");
        return ['sent' => false, 'provider' => 'console'];
    }

    private static function resolveGatewayDomain(string $carrierGateway): string
    {
        $key = strtolower(trim($carrierGateway));
        if ($key === '') {
            return '';
        }
        return self::CARRIER_GATEWAYS[$key] ?? ltrim($key, '@');
    }
}
