<?php
/*
 * Where every share link lands.
 *
 *   GET ?token=…            -> the files, or one ZIP when the drop holds several
 *   GET ?token=…&file=<id>  -> one file inside the drop
 *
 * Nothing is buffered, so the same code serves a 12 KB image and a 5 GB video,
 * and a Range request resumes a paused download instead of restarting it.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('none');

if (fd_method() !== 'GET') {
    header('Content-Type: application/json; charset=utf-8');
    fd_fail('Use GET.', 405);
}

$token = (string) ($_GET['token'] ?? '');
if (!fd_valid_token($token)) {
    fd_error_page('That link is not a valid FileDrop link.', 400);
}

$bundle = fd_drop_if_live($token);

if ($bundle === null) {
    fd_error_page('This FileDrop is not stored here any more. It may have been deleted or already downloaded the maximum number of times.', 404);
}
if ($bundle === 'expired') {
    fd_error_page('This FileDrop has expired, so its files have been removed from the server.', 410);
}
if (($bundle['status'] ?? '') !== 'active') {
    fd_error_page('This upload never finished, so there is nothing to download yet.', 409);
}

$maxDownloads = (int) fd_config('max_downloads');
$used = (int) ($bundle['totalDownloads'] ?? 0);

if ($used >= $maxDownloads) {
    fd_error_page(
        'This FileDrop has reached its limit of ' . $maxDownloads . ' downloads.',
        429
    );
}

$files = $bundle['files'] ?? [];
if (count($files) === 0) {
    fd_error_page('This FileDrop has no files in it.', 404);
}

/* ---------------------------------------------------------- one file */

$singleId = (string) ($_GET['file'] ?? '');
if ($singleId !== '') {
    $match = null;
    foreach ($files as $file) {
        if ($file['id'] === $singleId) {
            $match = $file;
            break;
        }
    }
    if ($match === null) {
        fd_error_page('That file is not part of this FileDrop.', 404);
    }

    fd_count_download($token, $bundle);
    fd_stream_file(
        fd_files_dir($token) . '/' . $match['id'],
        $match['name'],
        $match['type'] ?? 'application/octet-stream'
    );
}

/* --------------------------------------------------------- one file, whole drop */

fd_count_download($token, $bundle);

if (count($files) === 1) {
    $file = $files[0];
    fd_stream_file(
        fd_files_dir($token) . '/' . $file['id'],
        $file['name'],
        $file['type'] ?? 'application/octet-stream'
    );
}

/* --------------------------------------------------------------- zip */

$archiveName = 'filedrops-' . substr($token, 0, 8) . '.zip';
$zipCap = (int) fd_config('zip_max_bytes');
$total = 0;
foreach ($files as $file) {
    $total += (int) $file['size'];
}

if ($total > $zipCap) {
    fd_zip_too_big_page($files, $total, $zipCap, '?token=' . rawurlencode($token) . '&file=');
}

fd_stream_zip($token, $files, $archiveName);
exit;

/* ------------------------------------------------------------------ helpers */

function fd_count_download($token, $bundle)
{
    $bundle['totalDownloads'] = (int) ($bundle['totalDownloads'] ?? 0) + 1;
    $bundle['lastDownloadAt'] = (int) round(microtime(true) * 1000);
    fd_write_bundle($token, $bundle);
}

/*
 * A ZIP without ZIP64 tops out at 4 GB of archive, so this writes the stored
 * files straight into a streamed 32-bit archive: no compression (the payload is
 * usually already compressed), and no temporary copy on disk.
 */
function fd_stream_zip($token, $files, $archiveName)
{
    $dir = fd_files_dir($token);

    while (ob_get_level() > 0) {
        @ob_end_flush();
    }
    @ob_implicit_flush(true);
    @set_time_limit(0);
    /* A stray warning would corrupt the archive: send nothing but the bytes. */
    @ini_set('display_errors', '0');

    /* Plan the archive before a byte is sent: header lengths decide the offsets,
       and the total length lets the browser show real progress instead of a
       spinner for the next ten minutes. */
    $entries = [];
    $offset = 0;
    $centralSize = 0;
    $plan = [];

    foreach ($files as $file) {
        $path = $dir . '/' . $file['id'];
        if (!is_file($path)) {
            continue;
        }
        $size = (int) filesize($path);
        if ($size > 0xfffffffe) {
            continue; /* 32-bit ZIP field; the per-file links cover the rest. */
        }
        $name = fd_zip_name($file['name']);
        $dosTime = fd_dos_time((int) ($file['uploadedAt'] ?? 0));

        $plan[] = [
            'id' => $file['id'],
            'name' => $name,
            'path' => $path,
            'size' => $size,
            'dosTime' => $dosTime,
            'offset' => $offset,
        ];
        $offset += 30 + strlen($name) + $size;
        $centralSize += 46 + strlen($name);
    }

    if (count($plan) === 0) {
        fd_error_page('The files for this FileDrop are no longer on the server.', 410);
    }

    /* CRC-32 first: it needs a full read, and a ZIP whose CRCs are wrong is
       rejected by every extractor. Still nothing in memory but 256 KB. */
    foreach ($plan as $index => $entry) {
        $plan[$index]['crc'] = fd_crc32_file($entry['path']);
    }

    header('Content-Type: application/zip');
    header('Content-Disposition: ' . fd_content_disposition($archiveName));
    header('Content-Length: ' . ($offset + $centralSize + 22));
    header('Cache-Control: no-store');
    header('X-Accel-Buffering: no');

    $central = '';

    foreach ($plan as $entry) {
        echo fd_zip_local_header($entry['name'], $entry['crc'], $entry['size'], $entry['dosTime']);
        fd_zip_copy($entry['path']);
        $central .= fd_zip_central_record($entry['name'], $entry['crc'], $entry['size'], $entry['dosTime'], $entry['offset']);

        /* Free each stored file as its entry is written. The drop has now had
           its download; small shared disks fill up fast otherwise. */
        @unlink($entry['path']);
    }

    echo $central;
    echo fd_zip_end_record(count($plan), $offset, $centralSize);

    /* Anything not in the archive (a part from an earlier failed attempt) is
       cleared with it. */
    foreach ((array) scandir($dir) as $leftover) {
        if ($leftover !== '.' && $leftover !== '..' && strpos($leftover, '.meta.json') === false) {
            @unlink($dir . '/' . $leftover);
        }
    }
}

function fd_zip_name($name)
{
    $name = str_replace('\\', '/', (string) $name);
    $name = preg_replace('/[\x00-\x1f]+/', '', $name);
    if ($name === '' || $name === false) {
        $name = 'file';
    }
    return substr($name, 0, 180);
}

function fd_dos_time($milliseconds)
{
    $stamp = $milliseconds > 0 ? (int) floor($milliseconds / 1000) : time();
    $parts = getdate($stamp);
    if ($parts['year'] < 1980) {
        return (1 << 21) | (1 << 16);
    }
    return (($parts['year'] - 1980) << 25)
        | ($parts['mon'] << 21)
        | ($parts['mday'] << 16)
        | ($parts['hours'] << 11)
        | ($parts['minutes'] << 5)
        | ((int) ($parts['seconds'] / 2));
}

function fd_zip_local_header($name, $crc, $size, $dosTime)
{
    return "PK\x03\x04"
        . pack('v', 20)          // version needed
        . pack('v', 0x0800)      // UTF-8 names
        . pack('v', 0)           // stored, no compression
        . pack('v', $dosTime & 0xffff)
        . pack('v', ($dosTime >> 16) & 0xffff)
        . pack('V', $crc)
        . pack('V', $size)
        . pack('V', $size)
        . pack('v', strlen($name))
        . pack('v', 0)
        . $name;
}

function fd_zip_central_record($name, $crc, $size, $dosTime, $offset)
{
    return "PK\x01\x02"
        . pack('v', 20)          // version made by
        . pack('v', 20)          // version needed
        . pack('v', 0x0800)      // UTF-8 names
        . pack('v', 0)           // stored
        . pack('v', $dosTime & 0xffff)
        . pack('v', ($dosTime >> 16) & 0xffff)
        . pack('V', $crc)
        . pack('V', $size)
        . pack('V', $size)
        . pack('v', strlen($name))
        . pack('v', 0)           // extra length
        . pack('v', 0)           // comment length
        . pack('v', 0)           // disk number
        . pack('v', 0)           // internal attributes
        . pack('V', 32)          // external attributes (archive)
        . pack('V', $offset)
        . $name;
}

function fd_zip_end_record($count, $centralOffset, $centralSize)
{
    return "PK\x05\x06"
        . pack('v', 0)
        . pack('v', 0)
        . pack('v', $count > 65535 ? 65535 : $count)
        . pack('v', $count > 65535 ? 65535 : $count)
        . pack('V', $centralSize)
        . pack('V', $centralOffset)
        . pack('v', 0);
}

function fd_zip_copy($path)
{
    $handle = @fopen($path, 'rb');
    if ($handle === false) {
        return;
    }
    while (!feof($handle)) {
        $buffer = fread($handle, 262144);
        if ($buffer === false || $buffer === '') {
            break;
        }
        echo $buffer;
        flush();
    }
    fclose($handle);
}

/* CRC-32 in 256 KB passes, so a 5 GB member never lands in memory. */
function fd_crc32_file($path)
{
    $handle = @fopen($path, 'rb');
    if ($handle === false) {
        return 0;
    }

    $hash = hash_init('crc32b');
    while (!feof($handle)) {
        $buffer = fread($handle, 262144);
        if ($buffer === false || $buffer === '') {
            break;
        }
        hash_update($hash, $buffer);
    }
    fclose($handle);

    return (int) hexdec(hash_final($hash));
}

function fd_error_page($message, $status)
{
    fd_html_page('FileDrop', $message, null, $status);
}

function fd_zip_too_big_page($files, $total, $zipCap, $linkPrefix)
{
    $rows = '';
    foreach ($files as $file) {
        $rows .= '<li><a href="' . htmlspecialchars($linkPrefix . rawurlencode($file['id']), ENT_QUOTES) . '">'
            . htmlspecialchars($file['name'])
            . '</a> <span class="size">' . htmlspecialchars(fd_format_bytes((int) $file['size'])) . '</span></li>';
    }

    fd_html_page(
        'Download each file',
        'This drop holds ' . fd_format_bytes($total) . ', above the ' . fd_format_bytes($zipCap)
            . ' limit for a single ZIP. Download the files one at a time:',
        $rows,
        200
    );
}

function fd_html_page($title, $message, $extraHtml, $status)
{
    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');

    echo '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta name="robots" content="noindex">'
        . '<title>' . htmlspecialchars($title) . ' — FileDrops</title>'
        . "<style>\n"
        . ":root{color-scheme:light dark}body{margin:0;min-height:100vh;display:flex;align-items:center;"
        . "justify-content:center;background:#fbfaf7;color:#1c1b18;"
        . "font:16px/1.6 ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}"
        . ".card{max-width:34rem;padding:2rem;text-align:left}"
        . "h1{font-size:1.35rem;font-weight:600;margin:0 0 .75rem}"
        . "p{margin:0 0 1rem;color:#43403a}"
        . "ul{margin:0;padding-left:1.1rem}li{margin:.35rem 0}"
        . "a{color:#1c1b18}.size{color:#6b675f;font-size:.85rem;margin-left:.35rem}"
        . "@media (prefers-color-scheme:dark){body{background:#141310;color:#f1efe9}"
        . "p{color:#b9b4a9}a{color:#f1efe9}.size{color:#8d8880}}\n"
        . "</style></head><body><main class=\"card\">"
        . '<h1>' . htmlspecialchars($title) . '</h1>'
        . '<p>' . htmlspecialchars($message) . '</p>'
        . ($extraHtml !== null ? '<ul>' . $extraHtml . '</ul>' : '')
        . '</main></body></html>';
    exit;
}
