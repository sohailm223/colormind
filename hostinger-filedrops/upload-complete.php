<?php
/*
 * Close a chunked upload.
 *
 *   POST { token }   -> 200 the drop: publicUrl, receiveCode, expiry, files.
 *
 * Every part is concatenated onto disk in order, the size is checked against
 * what the browser declared, a 6-digit receive key is issued, and the drop
 * becomes downloadable.
 *
 *   DELETE ?token=…  -> 200 { ok } — abandon an upload and clear its parts.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

/* Assembling 5 GB from 1280 parts takes longer than a default PHP timeout. */
@set_time_limit(900);
@ini_set('memory_limit', '256M');

$method = fd_method();

/* ------------------------------------------------------------ abandon */

if ($method === 'DELETE') {
    $token = (string) ($_GET['token'] ?? '');
    if (!fd_valid_token($token)) {
        fd_fail('Unknown upload.', 400);
    }

    $bundle = fd_read_bundle($token);
    if ($bundle !== null && ($bundle['status'] ?? '') === 'active') {
        fd_fail('Finished drops are deleted from the dashboard.', 409);
    }

    fd_remove_drop($token);
    fd_json_out(['ok' => true]);
}

if ($method !== 'POST') {
    fd_fail('Use POST to finish an upload, DELETE to abandon one.', 405);
}

/* ------------------------------------------------------------- finish */

$body = fd_json_body();
$token = (string) ($body['token'] ?? '');

if (!fd_valid_token($token)) {
    fd_fail('Unknown upload.', 400);
}

$bundle = fd_read_bundle($token);
if ($bundle === null) {
    fd_fail('Unknown upload.', 404);
}
if (($bundle['status'] ?? '') === 'active') {
    fd_fail('This upload is already complete.', 409);
}

/* Every part present? */
foreach ($bundle['files'] as $file) {
    $parts = fd_count_parts($token, $file['id']);
    if ($parts < (int) $file['chunks']) {
        fd_json_out([
            'error' => '"' . $file['name'] . '" is missing ' . ((int) $file['chunks'] - $parts)
                . ' of ' . (int) $file['chunks'] . ' chunks.',
            'missing' => [
                'fileId' => $file['id'],
                'received' => $parts,
                'chunks' => (int) $file['chunks'],
            ],
        ], 409);
    }
}

/* Refuse to start copying when the volume cannot hold the result: the parts are
   kept, so the same upload can be finished after space is freed. */
$required = 0;
foreach ($bundle['files'] as $file) {
    $required += (int) $file['size'];
}
$free = fd_free_space(fd_drop_dir($token));
if ($free !== null && $free < $required) {
    fd_json_out([
        'error' => 'The server has ' . floor($free / 1024 / 1024) . ' MB free but needs '
            . ceil($required / 1024 / 1024) . ' MB to finish this upload.',
        'freeBytes' => (int) $free,
        'requiredBytes' => $required,
    ], 507);
}

$finished = [];
$storageBytes = 0;

try {
    foreach ($bundle['files'] as $file) {
        $size = fd_assemble_file($token, $file['id'], (int) $file['chunks']);

        if ($size !== (int) $file['size']) {
            fd_remove_drop($token);
            fd_fail('"' . $file['name'] . '" arrived as ' . $size . ' bytes instead of ' . (int) $file['size'] . '.', 400);
        }

        $meta = [
            'id' => $file['id'],
            'name' => $file['name'],
            'size' => $size,
            'type' => $file['type'] ?? 'application/octet-stream',
            'uploadedAt' => (int) round(microtime(true) * 1000),
            'previewKind' => fd_guess_preview_kind($file['name'], $file['type'] ?? ''),
            'previewUrl' => null,
        ];
        fd_write_file_meta($token, $file['id'], $meta);
        fd_rmdir_recursive(fd_chunks_dir($token, $file['id']));

        $storageBytes += $size;
        $finished[] = $meta;
    }
} catch (Throwable $error) {
    $free = fd_free_space(fd_drop_dir($token));
    if ($free !== null && $free < 1024 * 1024) {
        fd_fail('The server ran out of space while assembling this upload. The parts are kept, so it can be retried.', 507);
    }
    fd_fail($error->getMessage() !== '' ? $error->getMessage() : 'Could not finish the upload.', 500);
}

/* A fresh key replaces any that was live before. */
fd_remove_code($bundle['receiveCode'] ?? '');
$code = fd_create_code($token, (int) ($bundle['createdAt'] ?? 0));
if ($code === null) {
    fd_fail('Could not create a receive code. Try again.', 500);
}

$bundle['status'] = 'active';
$bundle['updatedAt'] = (int) round(microtime(true) * 1000);
$bundle['receiveCode'] = $code['receiveCode'];
$bundle['codeExpiresAt'] = $code['codeExpiresAt'];
$bundle['totalDownloads'] = 0;
$bundle['storageBytes'] = $storageBytes;
$bundle['files'] = $finished;

if (fd_write_bundle($token, $bundle) === false) {
    fd_fail('Could not save the finished drop.', 500);
}

fd_remember_owner_drop($bundle['ownerToken'], [
    'token' => $token,
    'createdAt' => (int) $bundle['createdAt'],
    'expiresAt' => (int) $bundle['expiresAt'],
    'expiryDays' => (int) $bundle['expiryDays'],
    'displayName' => $finished[0]['name'] ?? $token,
    'totalBytes' => $storageBytes,
    'fileCount' => count($finished),
]);

fd_json_out(fd_drop_payload($bundle, fd_public_origin()), 200);
