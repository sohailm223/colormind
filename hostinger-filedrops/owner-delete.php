<?php
/*
 * Delete one of the sender's own drops, files and all.
 *
 *   POST { token }  (X-FileDrops-Owner: …)  -> { ok: true }
 *
 * A token that is not in the caller's own index cannot be deleted, whoever asks.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

if (fd_method() !== 'POST' && fd_method() !== 'DELETE') {
    fd_fail('Use POST.', 405);
}

$ownerToken = fd_owner_token();
if ($ownerToken === '') {
    fd_fail('Not authorized.', 401);
}

$body = fd_json_body();
$token = (string) ($body['token'] ?? $_GET['token'] ?? '');

if (!fd_valid_token($token)) {
    fd_fail('Missing or unknown drop.', 400);
}

$bundle = fd_read_bundle($token);
if ($bundle === null) {
    fd_fail('That FileDrop is already gone.', 404);
}

$stored = (string) ($bundle['ownerToken'] ?? '');
if ($stored !== '' && !hash_equals($stored, $ownerToken)) {
    fd_fail('Not authorized for this FileDrop.', 403);
}

/* Withdraw the key as well: a code for a deleted drop must not stay usable. */
fd_remove_code($bundle['receiveCode'] ?? '');
fd_remove_drop($token);

$dir = fd_owners_dir($ownerToken);
if ($dir !== null) {
    $index = fd_read_json($dir . '/index.json');
    if (is_array($index)) {
        $index = array_values(array_filter($index, function ($item) use ($token) {
            return ($item['token'] ?? null) !== $token;
        }));
        fd_write_json($dir . '/index.json', $index);
    }
}

fd_json_out(['ok' => true]);
