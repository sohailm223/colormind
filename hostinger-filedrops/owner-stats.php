<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$ownerToken = fd_owner_header();
if (!fd_valid_token($ownerToken)) {
    fd_json(['error' => 'Not authorized.'], 401);
}

$activeUploads = 0;
$storageUsed = 0;
$expiredFiles = 0;
$recentUploads = [];

foreach (fd_read_owner_index($ownerToken) as $item) {
    $token = (string) ($item['token'] ?? '');
    $bundle = fd_read_bundle($token);
    if (!$bundle) {
        continue;
    }

    $files = array_values(array_filter($bundle['files'] ?? [], 'is_array'));
    if (fd_is_expired($bundle)) {
        $expiredFiles += count($files);
    } else {
        $activeUploads += 1;
    }

    $storageUsed += (int) ($bundle['storageBytes'] ?? 0);
    $recentUploads[] = [
        'token' => $token,
        'displayName' => $files[0]['name'] ?? $token,
        'expiresAt' => $bundle['expiresAt'] ?? null,
        'totalBytes' => $bundle['storageBytes'] ?? 0,
        'totalDownloads' => $bundle['totalDownloads'] ?? 0,
        'fileCount' => count($files),
        'publicUrl' => fd_format_public_url('download.php', ['token' => $token]),
    ];
}

usort($recentUploads, fn ($a, $b) => ((int) ($b['expiresAt'] ?? 0)) <=> ((int) ($a['expiresAt'] ?? 0)));

fd_json([
    'activeUploads' => $activeUploads,
    'storageUsed' => $storageUsed,
    'expiredFiles' => $expiredFiles,
    'recentUploads' => array_slice($recentUploads, 0, 8),
]);
