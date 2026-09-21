<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$ownerToken = fd_owner_header();
if (!fd_valid_token($ownerToken)) {
    fd_json(['error' => 'Not authorized.'], 401);
}

$query = strtolower(trim((string) ($_GET['query'] ?? '')));
if ($query === '') {
    fd_json(['results' => []]);
}

$results = [];
foreach (fd_read_owner_index($ownerToken) as $item) {
    $token = (string) ($item['token'] ?? '');
    $bundle = fd_read_bundle($token);
    if (!$bundle) {
        continue;
    }

    $files = array_values(array_filter($bundle['files'] ?? [], 'is_array'));
    $hit = false;
    foreach ($files as $file) {
        if (str_contains(strtolower((string) ($file['name'] ?? '')), $query)) {
            $hit = true;
            break;
        }
    }

    if ($hit) {
        $results[] = [
            'token' => $token,
            'displayName' => $files[0]['name'] ?? $token,
            'expiresAt' => $bundle['expiresAt'] ?? null,
            'totalBytes' => $bundle['storageBytes'] ?? 0,
            'totalDownloads' => $bundle['totalDownloads'] ?? 0,
            'fileCount' => count($files),
            'publicUrl' => fd_format_public_url('download.php', ['token' => $token]),
        ];
    }
}

fd_json(['results' => array_slice($results, 0, 10)]);
