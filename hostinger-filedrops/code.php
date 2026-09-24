<?php
/*
 * The six-digit receive key for a drop.
 *
 *   POST { token }                -> a fresh key, replacing any live one
 *   GET  ?token=…                 -> the current key, if it has not expired
 *   DELETE ?token=…               -> withdraw the key without issuing another
 *
 * The browser sends the sender's owner token, and only the sender may issue a
 * key for their own drop: knowing a share link is not enough to mint keys.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

$method = fd_method();

function fd_code_owner_gate($bundle)
{
    $stored = (string) ($bundle['ownerToken'] ?? '');
    if ($stored === '') {
        return true; /* a bundle from before owner tokens existed */
    }

    if (hash_equals($stored, fd_owner_token())) {
        return true;
    }

    fd_fail('Only the sender can issue a key for this FileDrop.', 401);
}

function fd_live_code($bundle)
{
    $code = (string) ($bundle['receiveCode'] ?? '');
    if ($code === '') {
        return null;
    }
    $expiresAt = (int) ($bundle['codeExpiresAt'] ?? 0);
    if ($expiresAt > 0 && (int) round(microtime(true) * 1000) > $expiresAt) {
        return null;
    }
    return $code;
}

/* ------------------------------------------------------------------ read */

if ($method === 'GET') {
    $token = (string) ($_GET['token'] ?? '');
    if (!fd_valid_token($token)) {
        fd_fail('Unknown FileDrop.', 400);
    }

    $bundle = fd_drop_if_live($token);
    if ($bundle === null) {
        fd_fail('Unknown FileDrop.', 404);
    }
    if ($bundle === 'expired') {
        fd_fail('This FileDrop has expired.', 410);
    }
    if (($bundle['status'] ?? '') !== 'active') {
        fd_fail('This upload is not finished yet.', 409);
    }

    fd_code_owner_gate($bundle);

    $code = fd_live_code($bundle);
    if ($code === null) {
        fd_fail('Create a new key to share this drop.', 404);
    }

    fd_json_out([
        'receiveCode' => $code,
        'codeExpiresAt' => (int) $bundle['codeExpiresAt'],
    ]);
}

/* --------------------------------------------------------------- withdraw */

if ($method === 'DELETE') {
    $token = (string) ($_GET['token'] ?? '');
    if (!fd_valid_token($token)) {
        fd_fail('Unknown FileDrop.', 400);
    }

    $bundle = fd_read_bundle($token);
    if ($bundle === null) {
        fd_fail('Unknown FileDrop.', 404);
    }

    fd_code_owner_gate($bundle);

    fd_remove_code($bundle['receiveCode'] ?? '');
    $bundle['receiveCode'] = null;
    $bundle['codeExpiresAt'] = null;
    fd_write_bundle($token, $bundle);

    fd_json_out(['ok' => true]);
}

if ($method !== 'POST') {
    fd_fail('Use POST to create a key, GET to read it, DELETE to withdraw it.', 405);
}

/* --------------------------------------------------------------- create */

$body = fd_json_body();
$token = (string) ($body['token'] ?? $_GET['token'] ?? '');

if (!fd_valid_token($token)) {
    fd_fail('Unknown FileDrop.', 400);
}

$bundle = fd_drop_if_live($token);
if ($bundle === null) {
    fd_fail('Unknown FileDrop.', 404);
}
if ($bundle === 'expired') {
    fd_fail('This FileDrop has expired.', 410);
}

fd_code_owner_gate($bundle);

/* A key is useless until the files are assembled, so say so plainly. */
if (($bundle['status'] ?? '') !== 'active') {
    fd_fail('This upload is still in progress.', 409);
}

/* A fresh key replaces the live one: that is what the workspace's "new key"
   button promises, and it is what the Node store does. A caller that only wants
   whatever is live can ask for it with { "reuse": true }. */
if (!empty($body['reuse'])) {
    $existing = fd_live_code($bundle);
    if ($existing !== null) {
        fd_json_out([
            'receiveCode' => $existing,
            'codeExpiresAt' => (int) $bundle['codeExpiresAt'],
            'reused' => true,
        ]);
    }
}

fd_remove_code($bundle['receiveCode'] ?? '');
$code = fd_create_code($token, (int) ($bundle['createdAt'] ?? 0));

if ($code === null) {
    fd_fail('Could not create a receive code. Try again.', 500);
}

$bundle['receiveCode'] = $code['receiveCode'];
$bundle['codeExpiresAt'] = $code['codeExpiresAt'];
fd_write_bundle($token, $bundle);

fd_json_out($code + ['reused' => false]);
