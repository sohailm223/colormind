<?php
/*
 * Upload size guard.
 *
 * Shared hosting serves a small PHP up-loader (POST body) before our code runs,
 * and that limit is usually 8–128 MB — which a 4 MB chunk never touches, but a
 * plain multipart POST of a small file can. The .htaccess file raises the limit
 * where the host allows it; this file answers the preflight the workspace sends
 * before a large upload, so the browser knows whether the request would fit
 * before it wastes the transfer.
 *
 * It is attached to every request through auto_prepend_file in .htaccess, and it
 * exits immediately for anything that is not an OPTIONS preflight.
 */

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$requested = $_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD'] ?? '';

if ($method !== 'OPTIONS' || $requested === '') {
    return;
}

$headers = strtolower((string) ($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS'] ?? ''));

/* An upload that declares its body length asks whether that body is accepted. */
$declared = (int) ($_SERVER['HTTP_X_FILEDROPS_DECLARED_LENGTH'] ?? $_SERVER['CONTENT_LENGTH'] ?? 0);
$limit = fd_ini_bytes((string) ini_get('post_max_size'));
$uploadLimit = fd_ini_bytes((string) ini_get('upload_max_filesize'));

if ($uploadLimit > 0 && $limit > $uploadLimit) {
    $limit = $uploadLimit;
}

if (strpos($headers, 'x-filedrops-owner') !== false || $declared === 0) {
    /* A normal preflight for the JSON endpoints. */
    fd_guard_headers();
    http_response_code(204);
    exit;
}

if ($limit > 0 && $declared > $limit) {
    fd_guard_headers();
    http_response_code(413);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'This server accepts up to ' . round($limit / 1024 / 1024) . ' MB in one request. Large files are sent in chunks; small ones are sent as a single request.',
        'maxRequestBytes' => $limit,
    ]);
    exit;
}

http_response_code(204);
exit;

function fd_guard_headers()
{
    $config = require __DIR__ . '/filedrops-config.php';
    $allowed = $config['allowed_origins'] ?? ['*'];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    header('Cache-Control: no-store');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-FileDrops-Owner, X-FileDrops-File, X-Chunk-Index, X-FileDrops-Declared-Length');
    header('Access-Control-Max-Age: 86400');

    if ($origin !== '' && (in_array('*', $allowed, true) || in_array($origin, $allowed, true))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    } else {
        header('Access-Control-Allow-Origin: *');
    }
}

function fd_ini_bytes($value)
{
    $value = trim($value);
    if ($value === '' || $value === '-1') {
        return 0;
    }

    $unit = strtolower(substr($value, -1));
    $number = (float) $value;

    if ($unit === 'g') {
        $number *= 1024;
    }
    if ($unit === 'g' || $unit === 'm') {
        $number *= 1024;
    }
    if ($unit === 'g' || $unit === 'm' || $unit === 'k') {
        $number *= 1024;
    }

    return (int) $number;
}
