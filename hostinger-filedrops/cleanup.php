<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

if (PHP_SAPI !== 'cli' && FILEDROPS_CLEANUP_SECRET !== '') {
    $secret = (string) ($_GET['secret'] ?? '');
    if (!hash_equals(FILEDROPS_CLEANUP_SECRET, $secret)) {
        fd_json(['error' => 'Not authorized.'], 401);
    }
}

$root = fd_storage_root();
fd_ensure_dir($root);

$deleted = 0;
$items = scandir($root) ?: [];
foreach ($items as $item) {
    if ($item === '.' || $item === '..' || $item === '_owners') {
        continue;
    }

    if (!fd_valid_token($item)) {
        continue;
    }

    $bundle = fd_read_bundle($item);
    if (!$bundle || fd_is_expired($bundle)) {
        fd_delete_drop($item);
        $deleted++;
    }
}

$payload = ['ok' => true, 'deleted' => $deleted];
if (PHP_SAPI === 'cli') {
    echo json_encode($payload, JSON_UNESCAPED_SLASHES) . PHP_EOL;
    exit;
}

fd_json($payload);

