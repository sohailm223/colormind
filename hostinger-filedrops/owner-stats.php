<?php
/*
 * The sender's dashboard: how much is stored, how many drops are live, and the
 * most recent eight.
 *
 *   GET  (X-FileDrops-Owner: …) -> { activeUploads, storageUsed, expiredFiles, recentUploads }
 *
 * The owner token is a 256-bit secret issued on the first upload. The workspace
 * is on another domain, so it sends the token in the X-FileDrops-Owner header
 * rather than as a cookie; the cookie is accepted too, for same-origin callers.
 * Either way every record touched must carry the same owner token.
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

$index = fd_owner_index($ownerToken);

$origin = fd_public_origin();

$activeUploads = 0;
$storageUsed = 0;
$expiredFiles = 0;
$recentUploads = [];
$now = (int) round(microtime(true) * 1000);

foreach ($index as $item) {
    $token = (string) ($item['token'] ?? '');
    $bundle = fd_read_bundle($token);
    if ($bundle === null) {
        continue;
    }
    if (($bundle['ownerToken'] ?? $ownerToken) !== $ownerToken) {
        continue;
    }

    $expired = $now > (int) ($bundle['expiresAt'] ?? 0);
    if ($expired) {
        $expiredFiles += count($bundle['files'] ?? []);
    } elseif (($bundle['status'] ?? '') === 'active') {
        $activeUploads++;
    }

    $storageUsed += (int) ($bundle['storageBytes'] ?? 0);

    $recentUploads[] = [
        'token' => $token,
        'displayName' => fd_display_name($bundle),
        'expiresAt' => (int) ($bundle['expiresAt'] ?? 0),
        'totalBytes' => (int) ($bundle['storageBytes'] ?? 0),
        'totalDownloads' => (int) ($bundle['totalDownloads'] ?? 0),
        'fileCount' => count($bundle['files'] ?? []),
        /* The workspace links straight to this store, not to an app page: a
           drop that lives here is not in the app's own storage. */
        'publicUrl' => $origin . '/download.php?token=' . rawurlencode($token),
    ];
}

usort($recentUploads, function ($a, $b) {
    return ($b['expiresAt'] ?? 0) <=> ($a['expiresAt'] ?? 0);
});

fd_json_out([
    'activeUploads' => $activeUploads,
    'storageUsed' => $storageUsed,
    'expiredFiles' => $expiredFiles,
    'recentUploads' => array_slice($recentUploads, 0, 8),
]);

function fd_display_name($bundle)
{
    $first = $bundle['files'][0]['name'] ?? null;
    return $first !== null && $first !== '' ? $first : (string) $bundle['token'];
}
