<?php
/*
 * Open a chunked upload.
 *
 *   POST  { expiryDays, files: [{ name, size, type }] }
 *         -> 201 { token, ownerToken, chunkSize, files: [{ id, name, size, chunks, received }] }
 *
 *   GET   ?token=…   -> 200 the same summary, so a browser that lost the
 *                      connection can see which parts already landed.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

function fd_summarize_bundle($bundle)
{
    $files = [];
    foreach (($bundle['files'] ?? []) as $file) {
        $files[] = [
            'id' => $file['id'],
            'name' => $file['name'],
            'size' => (int) $file['size'],
            'type' => $file['type'] ?? 'application/octet-stream',
            'chunks' => (int) ($file['chunks'] ?? 1),
            'received' => (int) ($file['received'] ?? 0),
        ];
    }

    return [
        'token' => $bundle['token'],
        'ownerToken' => $bundle['ownerToken'] ?? null,
        'expiryDays' => (int) ($bundle['expiryDays'] ?? 5),
        'expiresAt' => (int) ($bundle['expiresAt'] ?? 0),
        'chunkSize' => (int) ($bundle['chunkSize'] ?? fd_config('chunk_bytes')),
        'maxFileBytes' => (int) fd_config('max_file_bytes'),
        'maxDropBytes' => (int) fd_config('max_drop_bytes'),
        'status' => $bundle['status'] ?? 'uploading',
        'files' => $files,
    ];
}

$method = fd_method();

/* ---------------------------------------------------------------- resume */

if ($method === 'GET') {
    $token = (string) ($_GET['token'] ?? '');
    if (!fd_valid_token($token)) {
        fd_fail('Unknown upload.', 400);
    }

    $bundle = fd_read_bundle($token);
    if ($bundle === null) {
        fd_fail('Unknown upload.', 404);
    }
    if (($bundle['status'] ?? '') !== 'uploading') {
        fd_fail('This upload is already finished.', 409);
    }

    /* The parts on disk are the truth, not the counter in the bundle. */
    foreach ($bundle['files'] as $index => $file) {
        $bundle['files'][$index]['received'] = fd_count_parts($token, $file['id']);
    }

    fd_json_out(fd_summarize_bundle($bundle));
}

if ($method !== 'POST') {
    fd_fail('Use POST to open an upload, GET to resume one.', 405);
}

/* ------------------------------------------------------------------ open */

$body = fd_json_body();
$incoming = isset($body['files']) && is_array($body['files']) ? $body['files'] : [];

if (count($incoming) === 0) {
    fd_fail('No files to upload.', 400);
}

$maxFiles = (int) fd_config('max_files');
if (count($incoming) > $maxFiles) {
    fd_fail('A drop can hold up to ' . $maxFiles . ' files.', 400);
}

$fileCap = (int) fd_config('max_file_bytes');
$dropCap = (int) fd_config('max_drop_bytes');
$chunkBytes = max(1, (int) fd_config('chunk_bytes'));

$files = [];
$total = 0;

foreach ($incoming as $index => $file) {
    $name = fd_sanitize_file_name($file['name'] ?? ('file-' . ($index + 1)));
    $size = (int) ($file['size'] ?? 0);
    $type = (string) ($file['type'] ?? 'application/octet-stream');

    if ($size <= 0) {
        fd_fail('Every file needs a size.', 400);
    }
    if ($size > $fileCap) {
        fd_fail(
            '"' . $name . '" is larger than ' . round($fileCap / (1024 * 1024 * 1024), 1) . ' GB.',
            400
        );
    }

    $total += $size;
    if ($total > $dropCap) {
        fd_fail('This drop is larger than ' . round($dropCap / (1024 * 1024 * 1024)) . ' GB.', 400);
    }

    $files[] = [
        'id' => fd_token(10),
        'name' => $name,
        'size' => $size,
        'type' => $type,
        'chunks' => max(1, (int) ceil($size / $chunkBytes)),
        'received' => 0,
    ];
}

/* Housekeeping before a new upload claims any space. */
@set_time_limit(60);
fd_sweep_stale_uploads();

$token = fd_token(32);
$ownerToken = fd_owner_token();
if ($ownerToken === '') {
    $ownerToken = fd_token(32);
}

$now = (int) round(microtime(true) * 1000);
$expiryDays = fd_clamp_expiry_days($body['expiryDays'] ?? 5);

$bundle = [
    'token' => $token,
    'ownerToken' => $ownerToken,
    'status' => 'uploading',
    'createdAt' => $now,
    'updatedAt' => $now,
    'expiresAt' => $now + $expiryDays * 86400 * 1000,
    'expiryDays' => $expiryDays,
    'totalDownloads' => 0,
    'storageBytes' => 0,
    'chunkSize' => $chunkBytes,
    'files' => $files,
];

if (!fd_ensure_dir(fd_chunks_dir($token)) || !fd_ensure_dir(fd_files_dir($token))) {
    fd_fail('The storage folder is not writable. Check the storage_dir in filedrops-config.php.', 500);
}

if (fd_write_bundle($token, $bundle) === false) {
    fd_fail('Could not start the upload. The storage folder is not writable.', 500);
}

fd_json_out(fd_summarize_bundle($bundle), 201);
