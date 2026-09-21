<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

const FILEDROPS_MAX_DOWNLOADS = 3;
const FILEDROPS_LIMIT_MESSAGE = 'This FileDrop has reached the maximum download limit of 3 downloads.';

$token = (string) ($_GET['token'] ?? '');
$bundle = fd_read_bundle($token);

if (!$bundle) {
    fd_json(['error' => 'Not found.'], 404);
}

if (fd_is_expired($bundle)) {
    fd_delete_drop($token);
    fd_json(['error' => 'Expired.'], 410);
}

$files = array_values(array_filter($bundle['files'] ?? [], 'is_array'));
if (!$files) {
    fd_json(['error' => 'No files.'], 404);
}

$currentDownloads = (int) ($bundle['totalDownloads'] ?? 0);
if ($currentDownloads >= FILEDROPS_MAX_DOWNLOADS) {
    fd_json([
        'error' => 'Download limit reached.',
        'message' => FILEDROPS_LIMIT_MESSAGE,
        'maxDownloads' => FILEDROPS_MAX_DOWNLOADS,
        'totalDownloads' => $currentDownloads,
    ], 429);
}

if (count($files) === 1) {
    $file = $files[0];
    $path = fd_files_dir($token) . DIRECTORY_SEPARATOR . $file['id'];
    if (!is_file($path)) {
        fd_json(['error' => 'File missing.'], 404);
    }

    $bundle['totalDownloads'] = $currentDownloads + 1;
    fd_write_bundle($bundle);

    header('Content-Type: ' . ($file['type'] ?: 'application/octet-stream'));
    header('Content-Length: ' . filesize($path));
    header('Content-Disposition: attachment; filename="' . addcslashes($file['name'], '"\\') . '"');
    header('Cache-Control: no-store');
    readfile($path);
    exit;
}

if (!class_exists('ZipArchive')) {
    fd_json(['error' => 'ZIP downloads require the PHP ZipArchive extension.'], 500);
}

$tmpZip = tempnam(sys_get_temp_dir(), 'filedrops-');
$zip = new ZipArchive();
if ($zip->open($tmpZip, ZipArchive::OVERWRITE) !== true) {
    fd_json(['error' => 'Could not create ZIP archive.'], 500);
}

foreach (array_slice($files, 0, 200) as $file) {
    $path = fd_files_dir($token) . DIRECTORY_SEPARATOR . $file['id'];
    if (is_file($path)) {
        $zip->addFile($path, $file['name']);
    }
}
$zip->close();

$bundle['totalDownloads'] = $currentDownloads + 1;
fd_write_bundle($bundle);

header('Content-Type: application/zip');
header('Content-Length: ' . filesize($tmpZip));
header('Content-Disposition: attachment; filename="filedrops-download.zip"');
header('Cache-Control: no-store');
readfile($tmpZip);
@unlink($tmpZip);
exit;
