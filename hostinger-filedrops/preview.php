<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$token = (string) ($_GET['token'] ?? '');
$fileId = (string) ($_GET['fileId'] ?? '');
$bundle = fd_read_bundle($token);

if (!$bundle || !fd_valid_token($fileId)) {
    fd_json(['error' => 'Not found.'], 404);
}

if (fd_is_expired($bundle)) {
    fd_delete_drop($token);
    fd_json(['expired' => true], 410);
}

$match = null;
foreach (($bundle['files'] ?? []) as $file) {
    if (($file['id'] ?? '') === $fileId) {
        $match = $file;
        break;
    }
}

if (!$match) {
    fd_json(['error' => 'File not found.'], 404);
}

$path = fd_files_dir($token) . DIRECTORY_SEPARATOR . $fileId;
if (!is_file($path)) {
    fd_json(['error' => 'File not found.'], 404);
}

header('Content-Type: ' . ($match['type'] ?: 'application/octet-stream'));
header('Content-Length: ' . filesize($path));
header('Cache-Control: no-store');
readfile($path);
exit;

