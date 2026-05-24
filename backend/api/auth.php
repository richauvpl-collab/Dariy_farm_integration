<?php
require_once __DIR__ . '/../middleware/jwt.php';

function login($input) {
    $errors = validate(['email', 'password'], $input);
    if ($errors) json(['errors' => $errors], 422);

    $user = fetchOne("SELECT * FROM users WHERE email = ? AND is_active = 1", [$input['email']]);
    if (!$user || !password_verify($input['password'], $user['password'])) {
        json(['error' => 'Invalid credentials'], 401);
    }

    execute("UPDATE users SET last_login = NOW() WHERE id = ?", [$user['id']]);
    $token = generateJWT($user);
    
    json([
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'avatar' => $user['avatar']
        ]
    ]);
}

function me() {
    $user = verifyJWT();
    $u = fetchOne("SELECT id, name, email, role, phone, avatar, last_login, created_at FROM users WHERE id = ?", [$user['id']]);
    json(['user' => $u]);
}
