<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

const FILEDROPS_MAX_DOWNLOADS = 3;

$token = (string) ($_GET['token'] ?? '');
$bundle = fd_read_bundle($token);

if (!$bundle) {
    fd_json(['error' => 'Not found.'], 404);
}

if (fd_is_expired($bundle)) {
    fd_delete_drop($token);
    fd_json(['expired' => true], 410);
}

fd_json([
    'token' => $bundle['token'],
    'createdAt' => $bundle['createdAt'],
    'expiresAt' => $bundle['expiresAt'],
    'totalDownloads' => $bundle['totalDownloads'] ?? 0,
    'maxDownloads' => FILEDROPS_MAX_DOWNLOADS,
    'downloadLimitReached' => ((int) ($bundle['totalDownloads'] ?? 0)) >= FILEDROPS_MAX_DOWNLOADS,
    'storageBytes' => $bundle['storageBytes'] ?? 0,
    'files' => fd_files_payload($bundle),
]);
