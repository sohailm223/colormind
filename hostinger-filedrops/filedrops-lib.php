<?php
/*
 * FileDrops — shared plumbing for the Hostinger PHP store.
 *
 * The ColorMind workspace talks to these endpoints over HTTP; every payload
 * shape here matches the Node routes in app/api/filedrops/ so the same browser
 * code drives both stores.
 *
 * Everything streams. A 5 GB file arrives as 1280 four-megabyte POSTs and is
 * assembled with stream copies, so no request ever holds more than one chunk in
 * memory and PHP never sees the whole file.
 */

/* ------------------------------------------------------------------ config */

$GLOBALS['FILEDROPS_CONFIG'] = require __DIR__ . '/filedrops-config.php';

function fd_config($key = null)
{
    $config = $GLOBALS['FILEDROPS_CONFIG'];
    if ($key === null) {
        return $config;
    }
    return $config[$key] ?? null;
}

function fd_storage_root()
{
    static $resolved = null;
    if ($resolved !== null) {
        return $resolved;
    }

    $dir = (string) fd_config('storage_dir');

    if ($dir === '') {
        $dir = 'filedrops-storage';
    }

    if ($dir[0] !== '/' && !preg_match('#^[A-Za-z]:#', $dir)) {
        $dir = __DIR__ . '/' . $dir;
    }

    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }

    /* Keep the storage invisible even when it lives inside the web root. */
    $guard = $dir . '/.htaccess';
    if (is_dir($dir) && !file_exists($guard)) {
        @file_put_contents(
            $guard,
            "# FileDrops storage: nothing in here is served directly.\n"
            . "Require all denied\n"
            . "<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n"
        );
    }
    if (is_dir($dir) && !file_exists($dir . '/index.html')) {
        @file_put_contents($dir . '/index.html', '');
    }

    $resolved = rtrim($dir, '/');
    return $resolved;
}

/* ------------------------------------------------------------------ boot */

/*
 * Called at the top of every endpoint. Answers CORS and the preflight, then
 * returns. `$kind` is "json" (default) or "html" (receive.php's error page).
 */
function fd_boot($kind = 'json')
{
    /* These endpoints are the store; nothing should be cached by a proxy. */
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = fd_config('allowed_origins');

    if ($origin !== '') {
        $match = in_array('*', $allowed, true) || in_array($origin, $allowed, true);
        header('Access-Control-Allow-Origin: ' . ($match ? $origin : '*'));
        header('Vary: Origin');
    } else {
        header('Access-Control-Allow-Origin: *');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-FileDrops-Owner, X-FileDrops-File, X-Chunk-Index');
    header('Access-Control-Max-Age: 86400');

    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }

    if ($kind === 'json') {
        header('Content-Type: application/json; charset=utf-8');
    }
}

function fd_json_out($data, $status = 200)
{
    http_response_code($status);
    if ($status !== 204) {
        echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
    exit;
}

function fd_fail($message, $status = 400)
{
    fd_json_out(['error' => $message], $status);
}

/* ------------------------------------------------------------------ input */

function fd_method()
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function fd_json_body()
{
    /* Small JSON payloads only: the bodies that carry file bytes are piped to
       disk by upload-chunk.php and never pass through here. */
    $stream = fd_body_stream();
    if ($stream === false) {
        return [];
    }
    $raw = stream_get_contents($stream);
    fclose($stream);

    if ($raw === false || $raw === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

/* An open stream over the request body. A 4 MB chunk is piped to disk from
   here; nothing is ever read into a PHP string. */
function fd_body_stream()
{
    /* The local test harness has no SAPI, so it names a file to read instead.
       A web request never defines this constant. */
    if (defined('FILEDROPS_TEST_BODY_FILE')) {
        $handle = @fopen(FILEDROPS_TEST_BODY_FILE, 'rb');
        if ($handle !== false) {
            return $handle;
        }
    }
    return fopen('php://input', 'rb');
}

function fd_request_body_bytes()
{
    $declared = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($declared > 0) {
        return $declared;
    }
    if (defined('FILEDROPS_TEST_BODY_FILE') && is_file(FILEDROPS_TEST_BODY_FILE)) {
        return (int) filesize(FILEDROPS_TEST_BODY_FILE);
    }
    return 0;
}

/* ------------------------------------------------------------------ names */

function fd_token($bytes = 32)
{
    return rtrim(strtr(base64_encode(random_bytes($bytes)), '+/', '-_'), '=');
}

function fd_valid_token($value)
{
    return is_string($value) && preg_match('/^[A-Za-z0-9_-]{16,64}$/', $value) === 1;
}

function fd_valid_file_id($value)
{
    return is_string($value) && preg_match('/^[A-Za-z0-9_-]{6,64}$/', $value) === 1;
}

function fd_sanitize_file_name($name)
{
    $name = (string) $name;
    $name = preg_replace('/[^\w.\- ]+/u', '-', $name);
    $name = trim((string) $name, '-');
    $name = substr((string) $name, 0, 120);
    return $name === '' ? 'file' : $name;
}

function fd_clamp_expiry_days($value)
{
    $days = (int) $value;
    if ($days <= 0) {
        $days = 5;
    }
    $max = (int) fd_config('max_expiry_days');
    return max(1, min($max, $days));
}

function fd_guess_preview_kind($name, $type)
{
    $type = strtolower((string) $type);
    $name = strtolower((string) $name);

    if (strpos($type, 'image/') === 0 || preg_match('/\.(png|jpe?g|webp|gif|svg|avif)$/', $name)) {
        return 'image';
    }
    if (strpos($type, 'video/') === 0 || preg_match('/\.(mp4|webm|ogg|mov)$/', $name)) {
        return 'video';
    }
    if (strpos($type, 'audio/') === 0 || preg_match('/\.(mp3|wav|ogg|aac|m4a)$/', $name)) {
        return 'audio';
    }
    if ($type === 'application/pdf' || preg_match('/\.pdf$/', $name)) {
        return 'pdf';
    }
    return 'none';
}

/* ------------------------------------------------------------------ paths */

function fd_drop_dir($token)
{
    if (!fd_valid_token($token)) {
        return null;
    }
    return fd_storage_root() . '/' . $token;
}

function fd_files_dir($token)
{
    $dir = fd_drop_dir($token);
    return $dir === null ? null : $dir . '/files';
}

function fd_chunks_dir($token, $fileId = null)
{
    $dir = fd_drop_dir($token);
    if ($dir === null) {
        return null;
    }
    $dir .= '/chunks';
    if ($fileId !== null) {
        if (!fd_valid_file_id($fileId)) {
            return null;
        }
        $dir .= '/' . $fileId;
    }
    return $dir;
}

function fd_chunk_path($token, $fileId, $index)
{
    $dir = fd_chunks_dir($token, $fileId);
    if ($dir === null) {
        return null;
    }
    return $dir . '/' . (int) $index . '.part';
}

function fd_ensure_dir($dir)
{
    if ($dir !== null && !is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir !== null && is_dir($dir);
}

function fd_codes_dir()
{
    $dir = fd_storage_root() . '/_codes';
    fd_ensure_dir($dir);
    return $dir;
}

function fd_owners_dir($ownerToken)
{
    $safe = preg_replace('/[^A-Za-z0-9_-]/', '', (string) $ownerToken);
    if ($safe === '') {
        return null;
    }
    $dir = fd_storage_root() . '/_owners/' . $safe;
    fd_ensure_dir($dir);
    return $dir;
}

/* ------------------------------------------------------------------ json io */

function fd_read_json($path)
{
    if (!$path || !is_file($path)) {
        return null;
    }
    $raw = @file_get_contents($path);
    if ($raw === false || $raw === '') {
        return null;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function fd_write_json($path, $value)
{
    $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    $ok = @file_put_contents($tmp, json_encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    if ($ok === false) {
        return false;
    }
    /* Atomic swap so a reader never sees half a bundle. */
    return @rename($tmp, $path);
}

function fd_read_bundle($token)
{
    $dir = fd_drop_dir($token);
    return $dir === null ? null : fd_read_json($dir . '/bundle.json');
}

function fd_write_bundle($token, $bundle)
{
    $dir = fd_drop_dir($token);
    return $dir === null ? false : fd_write_json($dir . '/bundle.json', $bundle);
}

function fd_write_file_meta($token, $fileId, $meta)
{
    fd_ensure_dir(fd_files_dir($token));
    return fd_write_json(fd_files_dir($token) . '/' . $fileId . '.meta.json', $meta);
}

/* ------------------------------------------------------------------ owner */

/*
 * The owner token is a 256-bit secret the store issues on the first upload and
 * the workspace keeps (localStorage) and returns as a header. Every owner
 * endpoint only ever touches records whose stored owner matches it.
 */
function fd_owner_token($incoming = null)
{
    if ($incoming === null) {
        $incoming = $_SERVER['HTTP_X_FILEDROPS_OWNER'] ?? '';
    }
    $incoming = (string) $incoming;
    if (preg_match('/^[A-Za-z0-9_-]{16,64}$/', $incoming) === 1) {
        return $incoming;
    }
    $cookie = $_COOKIE['filedrops_owner'] ?? '';
    if (preg_match('/^[A-Za-z0-9_-]{16,64}$/', (string) $cookie) === 1) {
        return (string) $cookie;
    }
    return '';
}

function fd_remember_owner_drop($ownerToken, $entry)
{
    $dir = fd_owners_dir($ownerToken);
    if ($dir === null) {
        return;
    }
    $index = fd_read_json($dir . '/index.json');
    if (!is_array($index)) {
        $index = [];
    }
    $index = array_values(array_filter($index, function ($item) use ($entry) {
        return ($item['token'] ?? null) !== ($entry['token'] ?? null);
    }));
    array_unshift($index, $entry);
    fd_write_json($dir . '/index.json', array_slice($index, 0, 25));
}

function fd_owner_index($ownerToken)
{
    $dir = fd_owners_dir($ownerToken);
    if ($dir === null) {
        return [];
    }
    $index = fd_read_json($dir . '/index.json');
    return is_array($index) ? $index : [];
}

/* ------------------------------------------------------------------ codes */

function fd_random_code()
{
    return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
}

function fd_remove_code($code)
{
    $code = preg_replace('/\D+/', '', (string) $code);
    if ($code === '') {
        return;
    }
    @unlink(fd_codes_dir() . '/' . $code . '.json');
}

function fd_create_code($token, $createdAt = null)
{
    $dir = fd_codes_dir();
    $ttl = (int) fd_config('code_ttl_seconds');
    $createdAt = $createdAt ?: (int) round(microtime(true) * 1000);

    for ($try = 0; $try < 20; $try++) {
        $code = fd_random_code();
        $path = $dir . '/' . $code . '.json';
        if (file_exists($path)) {
            continue;
        }
        $expiresAt = (int) round(microtime(true) * 1000) + $ttl * 1000;
        if (fd_write_json($path, [
            'token' => $token,
            'receiveCode' => $code,
            'createdAt' => $createdAt,
            'expiresAt' => $expiresAt,
        ])) {
            return ['receiveCode' => $code, 'codeExpiresAt' => $expiresAt];
        }
    }

    return null;
}

function fd_read_code($code)
{
    $code = preg_replace('/\D+/', '', (string) $code);
    if (strlen($code) !== 6) {
        return null;
    }
    return fd_read_json(fd_codes_dir() . '/' . $code . '.json');
}

/* ------------------------------------------------------------------ space */

function fd_free_space($directory)
{
    $free = @disk_free_space($directory);
    return $free === false ? null : (float) $free;
}

function fd_count_parts($token, $fileId)
{
    $dir = fd_chunks_dir($token, $fileId);
    if ($dir === null || !is_dir($dir)) {
        return 0;
    }
    $count = 0;
    foreach ((array) scandir($dir) as $entry) {
        if (substr((string) $entry, -5) === '.part') {
            $count++;
        }
    }
    return $count;
}

/* A stalled browser must not leave parts on disk for ever. Runs before a new
   upload claims any space; upload-init.php is the only caller. */
function fd_sweep_stale_uploads($maxAgeMs = 86400000)
{
    $root = fd_storage_root();
    $cutoff = (int) round(microtime(true) * 1000) - $maxAgeMs;
    $removed = 0;

    foreach ((array) scandir($root) as $entry) {
        if ($entry === '.' || $entry === '..' || strpos($entry, '_') === 0) {
            continue;
        }
        $dir = $root . '/' . $entry;
        if (!is_dir($dir)) {
            continue;
        }

        $bundle = fd_read_json($dir . '/bundle.json');
        if ($bundle === null) {
            /* An interrupted init with no readable bundle: drop it when old. */
            if (filemtime($dir) < ($cutoff / 1000)) {
                fd_remove_drop($entry);
                $removed++;
            }
            continue;
        }

        if (($bundle['status'] ?? '') !== 'uploading') {
            continue;
        }
        $updated = (int) ($bundle['updatedAt'] ?? $bundle['createdAt'] ?? 0);
        if ($updated > 0 && $updated > $cutoff) {
            continue;
        }
        fd_remove_drop($entry);
        $removed++;
    }

    return $removed;
}

function fd_remove_drop($token)
{
    $dir = fd_drop_dir($token);
    if ($dir === null || !is_dir($dir)) {
        return false;
    }
    return fd_rmdir_recursive($dir);
}

function fd_rmdir_recursive($dir)
{
    $ok = true;
    foreach ((array) scandir($dir) as $entry) {
        if ($entry === '.' || $entry === '..') {
            continue;
        }
        $path = $dir . '/' . $entry;
        if (is_dir($path)) {
            $ok = fd_rmdir_recursive($path) && $ok;
        } else {
            $ok = @unlink($path) && $ok;
        }
    }
    return @rmdir($dir) && $ok;
}

/* ------------------------------------------------------------------ assemble */

/*
 * Concatenate the parts of one file, oldest index first, straight onto disk.
 * Returns the byte count, or throws.
 */
function fd_assemble_file($token, $fileId, $chunkCount)
{
    $filesDir = fd_files_dir($token);
    if ($filesDir === null) {
        throw new RuntimeException('Unknown upload.');
    }
    fd_ensure_dir($filesDir);

    $destination = $filesDir . '/' . $fileId;
    $temporary = $destination . '.assembling';

    $out = @fopen($temporary, 'wb');
    if ($out === false) {
        throw new RuntimeException('Could not open the destination file.');
    }

    $written = 0;
    try {
        for ($index = 0; $index < $chunkCount; $index++) {
            $part = fd_chunk_path($token, $fileId, $index);
            $in = @fopen($part, 'rb');
            if ($in === false) {
                throw new RuntimeException('A part of this file is missing.');
            }
            $copied = stream_copy_to_stream($in, $out);
            fclose($in);
            if ($copied === false) {
                throw new RuntimeException('Could not assemble this file.');
            }
            $written += $copied;
        }
    } catch (Throwable $error) {
        fclose($out);
        @unlink($temporary);
        throw $error;
    }

    fclose($out);

    if (!@rename($temporary, $destination)) {
        @unlink($temporary);
        throw new RuntimeException('Could not finish this file.');
    }

    return $written;
}

/* ------------------------------------------------------------------ output */

/*
 * Stream a stored file. Honours a single Range so a paused download resumes
 * instead of starting the 5 GB again.
 */
function fd_stream_file($path, $name, $type, $disposition = 'attachment')
{
    if (!is_file($path)) {
        fd_fail('That file is no longer stored here.', 410);
    }

    $size = (int) filesize($path);
    $range = fd_parse_range($_SERVER['HTTP_RANGE'] ?? '', $size);

    header('Content-Type: ' . ($type !== '' ? $type : 'application/octet-stream'));
    header('Accept-Ranges: bytes');
    header('Cache-Control: no-store');
    header('Last-Modified: ' . gmdate('D, d M Y H:i:s', (int) filemtime($path)) . ' GMT');

    if ($name !== null && $name !== '') {
        header('Content-Disposition: ' . fd_content_disposition($name, $disposition));
    }

    if ($range === 'invalid') {
        http_response_code(416);
        header('Content-Range: bytes */' . $size);
        exit;
    }

    $start = 0;
    $end = $size - 1;

    if (is_array($range)) {
        $start = $range[0];
        $end = $range[1];
        http_response_code(206);
        header('Content-Range: bytes ' . $start . '-' . $end . '/' . $size);
        header('Content-Length: ' . ($end - $start + 1));
    } else {
        header('Content-Length: ' . $size);
    }

    /* Stop PHP timeouts and output buffering from fighting a large stream, and
       keep a stray warning out of the middle of the file. */
    @set_time_limit(0);
    @ini_set('display_errors', '0');
    while (ob_get_level() > 0) {
        @ob_end_flush();
    }
    @ob_implicit_flush(true);
    @ignore_user_abort(false);

    $handle = @fopen($path, 'rb');
    if ($handle === false) {
        fd_fail('Could not read that file.', 500);
    }

    fseek($handle, $start);
    $remaining = $end - $start + 1;

    while ($remaining > 0 && !feof($handle) && !connection_aborted()) {
        $read = ($remaining > 262144) ? 262144 : $remaining;
        $buffer = fread($handle, $read);
        if ($buffer === false || $buffer === '') {
            break;
        }
        echo $buffer;
        flush();
        $remaining -= strlen($buffer);
    }

    fclose($handle);
    exit;
}

function fd_parse_range($header, $size)
{
    $header = trim((string) $header);
    if ($header === '' || $size <= 0) {
        return null;
    }
    if (preg_match('/^bytes=(\d*)-(\d*)$/', $header, $match) !== 1) {
        return null;
    }

    [$all, $startRaw, $endRaw] = $match;

    if ($startRaw === '' && $endRaw === '') {
        return 'invalid';
    }

    if ($startRaw === '') {
        $suffix = (int) $endRaw;
        if ($suffix <= 0) {
            return 'invalid';
        }
        return [max(0, $size - $suffix), $size - 1];
    }

    $start = (int) $startRaw;
    $end = $endRaw === '' ? $size - 1 : (int) $endRaw;

    if ($start > $end || $start >= $size) {
        return 'invalid';
    }

    return [$start, min($end, $size - 1)];
}

function fd_ascii_file_name($name)
{
    $ascii = preg_replace('/[^\x20-\x7e]/', '_', (string) $name);
    $ascii = str_replace(['"', '\\'], '_', (string) $ascii);
    $ascii = ltrim(trim((string) $ascii), '.');
    $ascii = substr($ascii, 0, 120);
    return $ascii === '' ? 'download' : $ascii;
}

function fd_content_disposition($name, $disposition = 'attachment')
{
    return sprintf(
        '%s; filename="%s"; filename*=UTF-8\'\'%s',
        $disposition,
        fd_ascii_file_name($name),
        rawurlencode((string) $name)
    );
}

function fd_public_origin()
{
    $proto = $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '';
    if ($proto === '') {
        $https = ($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off';
        $proto = $https ? 'https' : 'http';
    }
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? '');
    if ($host === '') {
        return rtrim(fd_config('site_url'), '/');
    }
    return $proto . '://' . $host;
}

/* The drop payload the browser expects back, from the stored bundle. */
function fd_drop_payload($bundle, $origin, $includeOwner = true)
{
    $files = [];
    foreach (($bundle['files'] ?? []) as $file) {
        $files[] = [
            'id' => $file['id'],
            'name' => $file['name'],
            'size' => (int) $file['size'],
            'type' => $file['type'] ?? 'application/octet-stream',
        ];
    }

    $payload = [
        'token' => $bundle['token'],
        'status' => $bundle['status'] ?? 'active',
        'publicUrl' => $origin . '/download.php?token=' . rawurlencode($bundle['token']),
        'receiveCode' => $bundle['receiveCode'] ?? null,
        'codeExpiresAt' => $bundle['codeExpiresAt'] ?? null,
        'expiresAt' => (int) ($bundle['expiresAt'] ?? 0),
        'expiryDays' => (int) ($bundle['expiryDays'] ?? 0),
        'totalDownloads' => (int) ($bundle['totalDownloads'] ?? 0),
        'storageBytes' => (int) ($bundle['storageBytes'] ?? 0),
        'files' => $files,
    ];

    if ($includeOwner) {
        $payload['ownerToken'] = $bundle['ownerToken'] ?? null;
    }

    return $payload;
}

/* A drop that is past its expiry is deleted on sight, the way the Node store
   does it, so expired bytes never linger on a small shared disk. */
function fd_drop_if_live($token)
{
    $bundle = fd_read_bundle($token);
    if ($bundle === null) {
        return null;
    }

    $expiresAt = (int) ($bundle['expiresAt'] ?? 0);
    if ($expiresAt > 0 && (int) round(microtime(true) * 1000) > $expiresAt) {
        fd_remove_drop($token);
        return 'expired';
    }

    return $bundle;
}

function fd_format_bytes($bytes)
{
    $units = ['B', 'KB', 'MB', 'GB', 'TB'];
    $value = max((float) $bytes, 1);
    $index = (int) floor(log($value, 1024));
    $index = max(0, min(count($units) - 1, $index));
    $scaled = $value / (1024 ** $index);
    return round($scaled, ($scaled >= 10 || $index === 0) ? 0 : 1) . ' ' . $units[$index];
}
