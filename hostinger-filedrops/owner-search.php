<?php
/*
 * Search the sender's own drops by file name.
 *
 *   GET ?query=…  (X-FileDrops-Owner: …) -> { results: [ …same shape as a dashboard row ] }
 *
 * Only the ten closest matches come back, and only ever from the index belonging
 * to the presented owner token.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

if (fd_method() !== 'GET') {
    fd_fail('Use GET.', 405);
}

$ownerToken = fd_owner_token();
if ($ownerToken === '') {
    fd_fail('Not authorized.', 401);
}

$query = strtolower(trim((string) ($_GET['query'] ?? '')));

if ($query === '') {
    fd_json_out(['results' => []]);
}

$origin = fd_public_origin();
$results = [];

foreach (fd_owner_index($ownerToken) as $item) {
    $token = (string) ($item['token'] ?? '');
    $bundle = fd_read_bundle($token);
    if ($bundle === null) {
        continue;
    }
    if (($bundle['ownerToken'] ?? $ownerToken) !== $ownerToken) {
        continue;
    }

    $match = false;
    foreach (($bundle['files'] ?? []) as $file) {
        if (strpos(strtolower((string) ($file['name'] ?? '')), $query) !== false) {
            $match = true;
            break;
        }
    }
    if (!$match) {
        continue;
    }

    $results[] = [
        'token' => $token,
        'displayName' => $bundle['files'][0]['name'] ?? $token,
        'expiresAt' => (int) ($bundle['expiresAt'] ?? 0),
        'totalBytes' => (int) ($bundle['storageBytes'] ?? 0),
        'totalDownloads' => (int) ($bundle['totalDownloads'] ?? 0),
        'fileCount' => count($bundle['files'] ?? []),
        'publicUrl' => $origin . '/download.php?token=' . rawurlencode($token),
    ];
}

fd_json_out(['results' => array_slice($results, 0, 10)]);
