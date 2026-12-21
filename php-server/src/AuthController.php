<?php

declare(strict_types=1);

final class AuthController
{
    private const COOKIE_NAME = 'haat_token';
    private const DAY_SECONDS = 86400;

    public function __construct(private Store $store) {}

    public function handle(string $method, string $subPath, array $body): void
    {
        match (true) {
            $method === 'POST' && $subPath === '/signup/send-otp' => $this->signupSendOtp($body),
            $method === 'POST' && $subPath === '/signup' => $this->signup($body),
            $method === 'POST' && $subPath === '/login' => $this->login($body),
            $method === 'POST' && $subPath === '/logout' => $this->logout(),
            $method === 'GET' && $subPath === '/me' => $this->me(),
            $method === 'PATCH' && $subPath === '/me' => $this->updateMe($body),
            $method === 'POST' && $subPath === '/change-password' => $this->changePassword($body),
            $method === 'POST' && $subPath === '/forgot-password' => $this->forgotPassword($body),
            $method === 'POST' && $subPath === '/reset-password' => $this->resetPassword($body),
            $method === 'GET' && $subPath === '/smtp-status' => $this->smtpStatus(),
            $method === 'POST' && $subPath === '/otp/send' => $this->sendOtp($body),
            $method === 'POST' && $subPath === '/otp/verify' => $this->verifyOtp($body),
            default => Response::json(['message' => "Not found: {$method} /api/auth{$subPath}"], 404),
        };
    }

    public function requireAuthenticatedUser(): array
    {
        return $this->requireAuth();
    }

    private function signupSendOtp(array $body): void
    {
        $this->enforceRateLimit('otp', 20, 'Too many OTP requests. Please wait a few minutes.');

        $name = trim((string) ($body['name'] ?? ''));
        $email = $this->validateEmail((string) ($body['email'] ?? ''));
        $phoneRaw = trim((string) ($body['phone'] ?? ''));
        $phone = $phoneRaw !== '' ? $this->normalizePhone($phoneRaw) : '';
        $verifyChannel = ($body['verifyChannel'] ?? 'email') === 'phone' ? 'phone' : 'email';
        $carrierGateway = trim((string) ($body['carrierGateway'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        if (mb_strlen($name) < 2) {
            Response::json(['message' => 'Please enter your name.'], 400);
        }
        if (mb_strlen($name) > 60) {
            Response::json(['message' => 'Name is too long.'], 400);
        }
        if ($phone !== '' && !$this->isValidPhone($phone)) {
            Response::json(['message' => 'Enter a valid mobile number.'], 400);
        }
        $this->validatePassword($password);

        if ($this->findUserBy('email', $email)) {
            Response::json(['message' => 'An account with that email already exists. Try signing in.'], 409);
        }

        $activeChannel = ($verifyChannel === 'phone' && $phone !== '') ? 'phone' : 'email';
        $target = $activeChannel === 'phone' ? $phone : $email;
        $otpResult = $this->createAndSendOtp($activeChannel, $target, ['name' => $name], $carrierGateway);

        Response::json(array_merge(['sent' => true], $otpResult, [
            'message' => !empty($otpResult['delivered'])
                ? "OTP sent to {$target}. Enter the 6-digit code to create your account."
                : "OTP generated for {$target}. Enter the code below to create your account.",
        ]));
    }

    private function signup(array $body): void
    {
        $this->enforceRateLimit('auth', 40, 'Too many attempts. Please try again in a few minutes.');

        $name = trim((string) ($body['name'] ?? ''));
        $email = $this->validateEmail((string) ($body['email'] ?? ''));
        $phoneRaw = trim((string) ($body['phone'] ?? ''));
        $phone = $phoneRaw !== '' ? $this->normalizePhone($phoneRaw) : '';
        $verifyChannel = ($body['verifyChannel'] ?? 'email') === 'phone' ? 'phone' : 'email';
        $password = (string) ($body['password'] ?? '');
        $otp = trim((string) ($body['otp'] ?? ''));

        if (mb_strlen($name) < 2) {
            Response::json(['message' => 'Please enter your name.'], 400);
        }
        if (mb_strlen($name) > 60) {
            Response::json(['message' => 'Name is too long.'], 400);
        }
        if ($phone !== '' && !$this->isValidPhone($phone)) {
            Response::json(['message' => 'Enter a valid mobile number.'], 400);
        }
        $this->validatePassword($password);

        if (!preg_match('/^\d{6}$/', $otp)) {
            Response::json(['message' => 'Enter the 6-digit OTP sent to your Gmail.'], 400);
        }

        $activeChannel = ($verifyChannel === 'phone' && $phone !== '') ? 'phone' : 'email';
        $target = $activeChannel === 'phone' ? $phone : $email;
        $this->consumeOtpOrFail($activeChannel, $target, $otp);

        $passwordHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $now = gmdate('c');
        $newUser = null;
        $conflict = false;

        $this->store->update('users', function (array $users) use ($name, $email, $phone, $activeChannel, $passwordHash, $now, &$newUser, &$conflict): array {
            foreach ($users as $existing) {
                if (($existing['email'] ?? '') === $email) {
                    $conflict = true;
                    return $users;
                }
            }

            $newUser = [
                'id' => bin2hex(random_bytes(12)),
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'emailVerified' => $activeChannel === 'email',
                'phoneVerified' => $activeChannel === 'phone',
                'passwordHash' => $passwordHash,
                'tokenVersion' => 0,
                'resetTokenHash' => null,
                'resetTokenExpires' => null,
                'createdAt' => $now,
                'updatedAt' => $now,
            ];
            $users[] = $newUser;
            return $users;
        });

        if ($conflict) {
            Response::json(['message' => 'An account with that email already exists. Try signing in.'], 409);
        }

        $token = $this->startSession($newUser, true);
        Response::json([
            'user' => $this->toSafeUser($newUser),
            'token' => $token,
            'message' => 'Account verified and created! Welcome to Haat!',
        ], 201);
    }

    private function login(array $body): void
    {
        $this->enforceRateLimit('auth', 40, 'Too many attempts. Please try again in a few minutes.');

        $email = $this->validateEmail((string) ($body['email'] ?? ''));
        $password = (string) ($body['password'] ?? '');
        $remember = (bool) ($body['remember'] ?? true);

        if ($password === '') {
            Response::json(['message' => 'Enter your password.'], 400);
        }

        $user = $this->findUserBy('email', $email);
        if (!$user || !password_verify($password, (string) ($user['passwordHash'] ?? ''))) {
            Response::json(['message' => 'Email or password is incorrect.'], 401);
        }

        $token = $this->startSession($user, $remember);
        $firstName = explode(' ', $user['name'])[0] ?? $user['name'];

        Response::json([
            'user' => $this->toSafeUser($user),
            'token' => $token,
            'message' => "Welcome back, {$firstName}!",
        ]);
    }

    private function logout(): void
    {
        $this->clearSessionCookie();
        Response::json(['message' => 'Signed out.']);
    }

    private function me(): void
    {
        $user = $this->requireAuth();
        Response::json(['user' => $this->toSafeUser($user)]);
    }

    private function updateMe(array $body): void
    {
        $user = $this->requireAuth();
        $name = trim((string) ($body['name'] ?? ''));
        if (mb_strlen($name) < 2) {
            Response::json(['message' => 'Please enter your name.'], 400);
        }
        if (mb_strlen($name) > 60) {
            Response::json(['message' => 'Name is too long.'], 400);
        }

        $updatedUser = $this->updateUserById($user['id'], static function (array $u) use ($name): array {
            $u['name'] = $name;
            $u['updatedAt'] = gmdate('c');
            return $u;
        });

        Response::json([
            'user' => $this->toSafeUser($updatedUser),
            'message' => 'Profile updated.',
        ]);
    }

    private function changePassword(array $body): void
    {
        $this->enforceRateLimit('auth', 40, 'Too many attempts. Please try again in a few minutes.');
        $user = $this->requireAuth();

        $currentPassword = (string) ($body['currentPassword'] ?? '');
        $newPassword = (string) ($body['newPassword'] ?? '');

        if ($currentPassword === '') {
            Response::json(['message' => 'Enter your current password.'], 400);
        }
        $this->validatePassword($newPassword);

        if (!password_verify($currentPassword, (string) ($user['passwordHash'] ?? ''))) {
            Response::json(['message' => 'Current password is incorrect.'], 400);
        }

        $newHash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $updatedUser = $this->updateUserById($user['id'], static function (array $u) use ($newHash): array {
            $u['passwordHash'] = $newHash;
            $u['tokenVersion'] = ((int) ($u['tokenVersion'] ?? 0)) + 1;
            $u['updatedAt'] = gmdate('c');
            return $u;
        });

        $token = $this->startSession($updatedUser, true);
        Response::json([
            'token' => $token,
            'message' => 'Password changed. Other devices were signed out.',
        ]);
    }

    private function forgotPassword(array $body): void
    {
        $this->enforceRateLimit('auth', 40, 'Too many attempts. Please try again in a few minutes.');
        $email = $this->validateEmail((string) ($body['email'] ?? ''));

        $generic = [
            'message' => 'If an account exists for that email, a reset link is on its way.',
        ];

        $user = $this->findUserBy('email', $email);
        if (!$user) {
            Response::json($generic);
        }

        $token = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $token);
        $expiresAt = time() + 15 * 60;

        $this->updateUserById($user['id'], static function (array $u) use ($tokenHash, $expiresAt): array {
            $u['resetTokenHash'] = $tokenHash;
            $u['resetTokenExpires'] = $expiresAt;
            $u['updatedAt'] = gmdate('c');
            return $u;
        });

        $origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
        $allowedOrigins = Env::clientUrls();
        $baseUrl = ($origin !== '' && in_array($origin, $allowedOrigins, true))
            ? $origin
            : ($allowedOrigins[0] ?? 'http://localhost:5173');
        $resetUrl = "{$baseUrl}/#/reset-password?token={$token}";

        $delivered = false;
        try {
            $res = Mailer::sendPasswordResetEmail($user['email'], $user['name'], $resetUrl);
            $delivered = !empty($res['sent']);
        } catch (Throwable $e) {
            error_log('[auth] reset email failed: ' . $e->getMessage());
        }

        $payload = array_merge($generic, ['delivered' => $delivered]);
        if (!Env::isProduction()) {
            $payload['devResetUrl'] = $resetUrl;
        }

        Response::json($payload);
    }

    private function resetPassword(array $body): void
    {
        $this->enforceRateLimit('auth', 40, 'Too many attempts. Please try again in a few minutes.');

        $token = trim((string) ($body['token'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        if (strlen($token) < 32) {
            Response::json(['message' => 'This reset link is invalid.'], 400);
        }
        $this->validatePassword($password);

        $tokenHash = hash('sha256', $token);
        $now = time();
        $newHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $matched = false;

        $this->store->update('users', static function (array $users) use ($tokenHash, $now, $newHash, &$matched): array {
            foreach ($users as &$u) {
                if (
                    ($u['resetTokenHash'] ?? null) === $tokenHash &&
                    ((int) ($u['resetTokenExpires'] ?? 0)) > $now
                ) {
                    $u['passwordHash'] = $newHash;
                    $u['tokenVersion'] = ((int) ($u['tokenVersion'] ?? 0)) + 1;
                    $u['resetTokenHash'] = null;
                    $u['resetTokenExpires'] = null;
                    $u['updatedAt'] = gmdate('c');
                    $matched = true;
                    break;
                }
            }
            return $users;
        });

        if (!$matched) {
            Response::json(['message' => 'This reset link is invalid or has expired. Request a new one.'], 400);
        }

        Response::json(['message' => 'Password updated. You can sign in now.']);
    }

    private function smtpStatus(): void
    {
        Response::json([
            'smtpConfigured' => Mailer::isSmtpConfigured(),
            'smsProvider' => strtolower(Env::get('SMS_PROVIDER', 'console')),
            'carrierGateways' => array_keys(Sms::CARRIER_GATEWAYS),
        ]);
    }

    private function sendOtp(array $body): void
    {
        $this->enforceRateLimit('otp', 20, 'Too many OTP requests. Please wait a few minutes.');

        $channel = (string) ($body['channel'] ?? '');
        $rawTarget = trim((string) ($body['target'] ?? ''));
        $purpose = (string) ($body['purpose'] ?? 'verify');
        $carrierGateway = trim((string) ($body['carrierGateway'] ?? ''));

        if (!in_array($channel, ['email', 'phone'], true)) {
            Response::json(['message' => 'Invalid verification channel.'], 400);
        }
        if ($rawTarget === '') {
            Response::json(['message' => 'Enter an email or mobile number.'], 400);
        }

        $target = $this->normalizeOtpTarget($channel, $rawTarget);
        $user = $this->optionalAuth();
        if (!$user) {
            $user = $channel === 'email'
                ? $this->findUserBy('email', $target)
                : $this->findUserBy('phone', $target);
        }

        if ($purpose === 'login' && !$user) {
            Response::json([
                'accountNotFound' => true,
                'message' => 'No account found for that ' . ($channel === 'email' ? 'email' : 'mobile number') . '. Please create an account first.',
            ], 404);
        }

        $response = $this->createAndSendOtp($channel, $target, $user, $carrierGateway);
        Response::json($response);
    }

    private function verifyOtp(array $body): void
    {
        $this->enforceRateLimit('otp', 20, 'Too many OTP requests. Please wait a few minutes.');

        $channel = (string) ($body['channel'] ?? '');
        $rawTarget = trim((string) ($body['target'] ?? ''));
        $code = trim((string) ($body['code'] ?? ''));
        $purpose = (string) ($body['purpose'] ?? 'verify');

        if (!in_array($channel, ['email', 'phone'], true)) {
            Response::json(['message' => 'Invalid verification channel.'], 400);
        }
        if ($rawTarget === '') {
            Response::json(['message' => 'Enter an email or mobile number.'], 400);
        }
        if (!preg_match('/^\d{6}$/', $code)) {
            Response::json(['message' => 'Enter the 6-digit OTP code.'], 400);
        }

        $target = $this->normalizeOtpTarget($channel, $rawTarget);
        $this->consumeOtpOrFail($channel, $target, $code);

        $user = $this->optionalAuth();
        if (!$user) {
            $user = $channel === 'email'
                ? $this->findUserBy('email', $target)
                : $this->findUserBy('phone', $target);
        }

        if (!$user && $purpose === 'login') {
            Response::json([
                'accountNotFound' => true,
                'message' => 'No account found for that ' . ($channel === 'email' ? 'email' : 'mobile number') . '. Please create an account first.',
            ], 404);
        }

        $token = null;
        if ($user) {
            $user = $this->updateUserById($user['id'], static function (array $u) use ($channel, $target): array {
                if ($channel === 'email' && ($u['email'] ?? '') === $target) {
                    $u['emailVerified'] = true;
                } elseif ($channel === 'phone') {
                    $u['phone'] = $target;
                    $u['phoneVerified'] = true;
                }
                $u['updatedAt'] = gmdate('c');
                return $u;
            });
            $token = $this->startSession($user, true);
        }

        $label = $channel === 'email' ? 'Email' : 'Mobile number';
        Response::json([
            'verified' => true,
            'loggedIn' => $user !== null,
            'channel' => $channel,
            'target' => $target,
            'user' => $user ? $this->toSafeUser($user) : null,
            'token' => $token,
            'message' => $user
                ? "{$label} verified — you are now signed in!"
                : "{$label} verified successfully!",
        ]);
    }

    private function consumeOtpOrFail(string $channel, string $target, string $code): void
    {
        $incomingHash = hash('sha256', $code);
        $now = time();
        $status = 'not_found';

        $this->store->update('otps', static function (array $otps) use ($channel, $target, $incomingHash, $now, &$status): array {
            $next = [];
            foreach ($otps as $entry) {
                if (((int) ($entry['expiresAt'] ?? 0)) <= $now) {
                    continue;
                }
                if (($entry['channel'] ?? '') === $channel && ($entry['target'] ?? '') === $target) {
                    if (((int) ($entry['attempts'] ?? 0)) >= 5) {
                        $status = 'too_many';
                        continue;
                    }
                    if (hash_equals((string) ($entry['codeHash'] ?? ''), $incomingHash)) {
                        $status = 'verified';
                        continue;
                    }
                    $entry['attempts'] = ((int) ($entry['attempts'] ?? 0)) + 1;
                    $status = 'mismatch';
                }
                $next[] = $entry;
            }
            return $next;
        });

        if ($status === 'not_found') {
            Response::json(['message' => 'This OTP is invalid or has expired. Request a new code.'], 400);
        }
        if ($status === 'too_many') {
            Response::json(['message' => 'Too many incorrect attempts. Please request a new OTP.'], 429);
        }
        if ($status === 'mismatch') {
            Response::json(['message' => 'Incorrect OTP code. Please check and try again.'], 400);
        }
    }

    private function createAndSendOtp(string $channel, string $target, ?array $user, string $carrierGateway = ''): array
    {
        $otp = (string) random_int(100000, 999999);
        $expiresMinutes = Env::int('OTP_EXPIRES_MINUTES', 10);
        $expiresAt = time() + $expiresMinutes * 60;
        $codeHash = hash('sha256', $otp);
        $now = time();

        $this->store->update('otps', static function (array $otps) use ($channel, $target, $user, $codeHash, $expiresAt, $now): array {
            $filtered = array_values(array_filter(
                $otps,
                static fn(array $row): bool => ((int) ($row['expiresAt'] ?? 0)) > $now
                    && !(($row['channel'] ?? '') === $channel && ($row['target'] ?? '') === $target)
            ));
            $filtered[] = [
                'id' => bin2hex(random_bytes(12)),
                'channel' => $channel,
                'target' => $target,
                'userId' => $user['id'] ?? null,
                'codeHash' => $codeHash,
                'attempts' => 0,
                'expiresAt' => $expiresAt,
            ];
            return $filtered;
        });

        $delivered = false;
        $provider = $channel === 'email' ? 'smtp' : strtolower(Env::get('SMS_PROVIDER', 'console'));

        if ($channel === 'email') {
            $matchedUser = $user ?? $this->findUserBy('email', $target);
            $name = (string) ($matchedUser['name'] ?? 'there');
            if (Mailer::isSmtpConfigured()) {
                $this->dispatchOtpEmailAsync($target, $name, $otp, $expiresMinutes);
                $delivered = true;
            } else {
                $res = Mailer::sendOtpEmail($target, $name, $otp, $expiresMinutes);
                $delivered = !empty($res['sent']);
            }
        } else {
            $res = Sms::sendOtpSms($target, $otp, $expiresMinutes, $carrierGateway);
            $delivered = !empty($res['sent']);
            $provider = (string) ($res['provider'] ?? $provider);
        }

        $response = [
            'channel' => $channel,
            'target' => $target,
            'delivered' => $delivered,
            'provider' => $provider,
            'expiresInMinutes' => $expiresMinutes,
            'message' => $delivered
                ? "OTP email has been sent to {$target}. Check your Gmail inbox."
                : "OTP generated for {$target}. Check the server terminal if SMS gateway is in console mode.",
        ];

        return $response;
    }

    private function dispatchOtpEmailAsync(string $to, string $name, string $otp, int $expiresMinutes): void
    {
        $script = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'send-mail-async.php';
        $payload = base64_encode((string) json_encode([
            'to' => $to,
            'name' => $name,
            'otp' => $otp,
            'expiresMinutes' => $expiresMinutes,
        ]));

        if (DIRECTORY_SEPARATOR === '\\') {
            $cmd = 'start /B "" ' . escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg($script) . ' ' . escapeshellarg($payload);
            $proc = @popen($cmd, 'r');
            if (is_resource($proc)) {
                pclose($proc);
                return;
            }
        } else {
            $cmd = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg($script) . ' ' . escapeshellarg($payload) . ' > /dev/null 2>&1 &';
            @exec($cmd);
            return;
        }

        Mailer::sendOtpEmail($to, $name, $otp, $expiresMinutes);
    }

    private function optionalAuth(): ?array
    {
        $token = $this->readToken();
        if (!$token) {
            return null;
        }
        $secret = Env::get('JWT_SECRET', 'dev-only-secret-change-me');
        $payload = Jwt::verify($token, $secret);
        if (!$payload || empty($payload['sub'])) {
            return null;
        }
        $user = $this->findUserBy('id', (string) $payload['sub']);
        if (!$user || ((int) ($user['tokenVersion'] ?? 0)) !== ((int) ($payload['tv'] ?? -1))) {
            return null;
        }
        return $user;
    }

    private function requireAuth(): array
    {
        $token = $this->readToken();
        if (!$token) {
            Response::json(['message' => 'Please sign in to continue.'], 401);
        }
        $user = $this->optionalAuth();
        if (!$user) {
            Response::json(['message' => 'Your session expired. Please sign in again.'], 401);
        }
        return $user;
    }

    private function readToken(): ?string
    {
        $authHeader = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
        if (str_starts_with($authHeader, 'Bearer ')) {
            return substr($authHeader, 7);
        }
        return isset($_COOKIE[self::COOKIE_NAME]) ? (string) $_COOKIE[self::COOKIE_NAME] : null;
    }

    private function startSession(array $user, bool $remember): string
    {
        $maxAge = ($remember ? 30 : 7) * self::DAY_SECONDS;
        $spec = $remember ? Env::get('JWT_REMEMBER_EXPIRES', '30d') : Env::get('JWT_EXPIRES', '7d');
        $ttl = Jwt::parseDurationSeconds($spec, $maxAge);
        $secret = Env::get('JWT_SECRET', 'dev-only-secret-change-me');

        $token = Jwt::sign([
            'sub' => $user['id'],
            'tv' => (int) ($user['tokenVersion'] ?? 0),
        ], $secret, $ttl);

        setcookie(self::COOKIE_NAME, $token, [
            'expires' => time() + $maxAge,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => Env::bool('COOKIE_SECURE', Env::isProduction()),
        ]);

        return $token;
    }

    private function clearSessionCookie(): void
    {
        setcookie(self::COOKIE_NAME, '', [
            'expires' => time() - 3600,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => Env::bool('COOKIE_SECURE', Env::isProduction()),
        ]);
    }

    private function toSafeUser(array $user): array
    {
        return [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'phone' => $user['phone'] ?? '',
            'emailVerified' => !empty($user['emailVerified']),
            'phoneVerified' => !empty($user['phoneVerified']),
            'createdAt' => $user['createdAt'] ?? gmdate('c'),
        ];
    }

    private function findUserBy(string $field, string $value): ?array
    {
        $users = $this->store->read('users', []);
        foreach ($users as $u) {
            if (($u[$field] ?? null) === $value) {
                return $u;
            }
        }
        return null;
    }

    private function updateUserById(string $id, callable $updater): array
    {
        $updated = null;
        $this->store->update('users', static function (array $users) use ($id, $updater, &$updated): array {
            foreach ($users as &$u) {
                if (($u['id'] ?? '') === $id) {
                    $u = $updater($u);
                    $updated = $u;
                    break;
                }
            }
            return $users;
        });

        if ($updated === null) {
            Response::json(['message' => 'Account not found.'], 404);
        }
        return $updated;
    }

    private function validateEmail(string $raw): string
    {
        $email = strtolower(trim($raw));
        if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) {
            Response::json(['message' => 'Enter a valid email address.'], 400);
        }
        return $email;
    }

    private function normalizePhone(string $raw): string
    {
        return preg_replace('/[\s()-]/', '', trim($raw)) ?? '';
    }

    private function isValidPhone(string $cleaned): bool
    {
        return (bool) preg_match('/^\+?\d{7,15}$/', $cleaned);
    }

    private function normalizeOtpTarget(string $channel, string $rawTarget): string
    {
        if ($channel === 'email') {
            return $this->validateEmail($rawTarget);
        }
        $phone = $this->normalizePhone($rawTarget);
        if (!$this->isValidPhone($phone)) {
            Response::json(['message' => 'Enter a valid mobile number (e.g. +919876543210 or 9876543210).'], 400);
        }
        return $phone;
    }

    private function validatePassword(string $password): void
    {
        if (strlen($password) < 8) {
            Response::json(['message' => 'Password must be at least 8 characters.'], 400);
        }
        if (strlen($password) > 72) {
            Response::json(['message' => 'Password is too long.'], 400);
        }
        if (!preg_match('/[a-z]/', $password)) {
            Response::json(['message' => 'Add a lowercase letter.'], 400);
        }
        if (!preg_match('/[A-Z]/', $password)) {
            Response::json(['message' => 'Add an uppercase letter.'], 400);
        }
        if (!preg_match('/[0-9]/', $password)) {
            Response::json(['message' => 'Add a number.'], 400);
        }
    }

    private function enforceRateLimit(string $bucket, int $limit, string $message): void
    {
        $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
        $key = "{$bucket}:{$ip}";
        $windowSeconds = 15 * 60;
        $now = time();
        $blocked = false;

        $this->store->update('rate_limits', static function (array $records) use ($key, $limit, $windowSeconds, $now, &$blocked): array {
            $cleaned = [];
            foreach ($records as $k => $timestamps) {
                $valid = array_values(array_filter(
                    is_array($timestamps) ? $timestamps : [],
                    static fn(mixed $ts): bool => ((int) $ts) > ($now - $windowSeconds)
                ));
                if ($valid !== []) {
                    $cleaned[$k] = $valid;
                }
            }

            $current = $cleaned[$key] ?? [];
            if (count($current) >= $limit) {
                $blocked = true;
                return $cleaned;
            }

            $current[] = $now;
            $cleaned[$key] = $current;
            return $cleaned;
        });

        if ($blocked) {
            Response::json(['message' => $message], 429);
        }
    }
}
