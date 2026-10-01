<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fd_json(['error' => 'Method not allowed.'], 405);
}

if (empty($_FILES)) {
    fd_json(['error' => 'No files uploaded.'], 400);
}

$incoming = [];
foreach ($_FILES as $field) {
    if (is_array($field['name'])) {
        foreach ($field['name'] as $index => $name) {
            $incoming[] = [
                'name' => (string) $name,
                'type' => (string) ($field['type'][$index] ?? 'application/octet-stream'),
                'tmp_name' => (string) ($field['tmp_name'][$index] ?? ''),
                'error' => (int) ($field['error'][$index] ?? UPLOAD_ERR_NO_FILE),
                'size' => (int) ($field['size'][$index] ?? 0),
            ];
        }
    } else {
        $incoming[] = [
            'name' => (string) $field['name'],
            'type' => (string) ($field['type'] ?? 'application/octet-stream'),
            'tmp_name' => (string) ($field['tmp_name'] ?? ''),
            'error' => (int) ($field['error'] ?? UPLOAD_ERR_NO_FILE),
            'size' => (int) ($field['size'] ?? 0),
        ];
    }
}

$incoming = array_slice(array_filter($incoming, fn ($file) => $file['error'] !== UPLOAD_ERR_NO_FILE), 0, FILEDROPS_MAX_FILES);
if (!$incoming) {
    fd_json(['error' => 'No files uploaded.'], 400);
}

$ownerToken = fd_owner_header();
if (!fd_valid_token($ownerToken)) {
    $ownerToken = fd_token(32);
}

$expiryDays = (int) ($_POST['expiryDays'] ?? 5);
$expiryDays = max(1, min(7, $expiryDays));

$token = fd_token(32);
$createdAtUnix = time();
$expiresAtUnix = $createdAtUnix + ($expiryDays * 24 * 60 * 60);

fd_ensure_dir(fd_files_dir($token));

$files = [];
$storageBytes = 0;

foreach ($incoming as $index => $upload) {
    if ($upload['error'] !== UPLOAD_ERR_OK) {
        fd_delete_drop($token);
        fd_json(['error' => 'One or more files failed to upload.'], 400);
    }

    if ($upload['size'] > FILEDROPS_MAX_FILE_SIZE) {
        fd_delete_drop($token);
        fd_json(['error' => '"' . fd_safe_name($upload['name']) . '" is larger than the configured limit.'], 400);
    }

    if (!is_uploaded_file($upload['tmp_name'])) {
        fd_delete_drop($token);
        fd_json(['error' => 'Invalid upload payload.'], 400);
    }

    $id = fd_token(10);
    $destination = fd_files_dir($token) . DIRECTORY_SEPARATOR . $id;

    if (!move_uploaded_file($upload['tmp_name'], $destination)) {
        fd_delete_drop($token);
        fd_json(['error' => 'Could not save uploaded file.'], 500);
    }

    $safeName = fd_safe_name($upload['name'] ?: 'file-' . ($index + 1));
    $size = (int) filesize($destination);
    $storageBytes += $size;

    $files[] = [
        'id' => $id,
        'name' => $safeName,
        'size' => $size,
        'type' => $upload['type'] ?: 'application/octet-stream',
        'uploadedAt' => $createdAtUnix * 1000,
    ];
}

$bundle = [
    'token' => $token,
    'ownerToken' => $ownerToken,
    'status' => 'active',
    'createdAt' => $createdAtUnix * 1000,
    'createdAtUnix' => $createdAtUnix,
    'expiresAt' => $expiresAtUnix * 1000,
    'expiresAtUnix' => $expiresAtUnix,
    'expiryDays' => $expiryDays,
    'totalDownloads' => 0,
    'storageBytes' => $storageBytes,
    'files' => $files,
];

fd_write_bundle($bundle);

$index = fd_read_owner_index($ownerToken);
array_unshift($index, [
    'token' => $token,
    'createdAt' => $bundle['createdAt'],
    'expiresAt' => $bundle['expiresAt'],
    'expiryDays' => $expiryDays,
]);
fd_write_owner_index($ownerToken, array_slice($index, 0, 50));

fd_json([
    'token' => $token,
    'ownerToken' => $ownerToken,
    'publicUrl' => fd_format_public_url('download.php', ['token' => $token]),
    'metadataUrl' => fd_format_public_url('metadata.php', ['token' => $token]),
    'expiresAt' => $bundle['expiresAt'],
    'expiryDays' => $expiryDays,
    'files' => $files,
]);
