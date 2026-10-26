<?php
/*
 * One part of one file.
 *
 *   POST ?token=…&fileId=…&index=…   (body: raw bytes, Content-Type: application/octet-stream)
 *        -> 200 { index, bytes, received, chunks }
 *
 * The body is piped straight to disk. A 5 GB file therefore costs the server one
 * 4 MB buffer per request, never the file, and a retry only re-sends the part
 * that failed.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

$method = fd_method();
if ($method !== 'POST' && $method !== 'PUT') {
    fd_fail('Post the part as the request body.', 405);
}

$token = (string) ($_GET['token'] ?? '');
$fileId = (string) ($_GET['fileId'] ?? ($_SERVER['HTTP_X_FILEDROPS_FILE'] ?? ''));
$indexRaw = $_GET['index'] ?? ($_SERVER['HTTP_X_CHUNK_INDEX'] ?? null);

if (!fd_valid_token($token)) {
    fd_fail('Unknown upload.', 400);
}
if (!fd_valid_file_id($fileId)) {
    fd_fail('Unknown file in this upload.', 400);
}
if ($indexRaw === null || !is_numeric($indexRaw) || (int) $indexRaw < 0) {
    fd_fail('Invalid chunk index.', 400);
}
$index = (int) $indexRaw;

$bundle = fd_read_bundle($token);
if ($bundle === null) {
    fd_fail('Unknown upload.', 404);
}
if (($bundle['status'] ?? '') !== 'uploading') {
    fd_fail('This upload is already finished.', 409);
}

$file = null;
foreach ($bundle['files'] as $entry) {
    if ($entry['id'] === $fileId) {
        $file = $entry;
        break;
    }
}
if ($file === null) {
    fd_fail('Unknown file in this upload.', 400);
}
if ($index >= (int) $file['chunks']) {
    fd_fail('Chunk index out of range.', 400);
}

$cap = max(1, (int) ($bundle['chunkSize'] ?? fd_config('chunk_bytes')));

/* A body larger than the advertised chunk size is refused before it is stored.
   PHP itself discards a body over post_max_size, which shows up as 0 bytes. */
$declared = fd_request_body_bytes();
if ($declared > 0 && $declared > $cap) {
    fd_fail('Chunk is larger than the ' . round($cap / (1024 * 1024)) . ' MB chunk size.', 413);
}

$dir = fd_chunks_dir($token, $fileId);
if (!fd_ensure_dir($dir)) {
    fd_fail('The storage folder is not writable. Check the storage_dir in filedrops-config.php.', 500);
}

$destination = fd_chunk_path($token, $fileId, $index);
$temporary = $destination . '.' . bin2hex(random_bytes(4)) . '.incoming';

$input = fd_body_stream();
if ($input === false) {
    fd_fail('Empty chunk.', 400);
}

$out = @fopen($temporary, 'wb');
if ($out === false) {
    fclose($input);
    fd_fail('Could not store this chunk.', 500);
}

@set_time_limit(300);

$bytes = 0;
$failed = false;
$tooLarge = false;

while (!feof($input)) {
    $buffer = fread($input, 262144);
    if ($buffer === false) {
        $failed = true;
        break;
    }
    if ($buffer === '') {
        continue;
    }
    $bytes += strlen($buffer);
    if ($bytes > $cap) {
        $tooLarge = true;
        break;
    }
    if (fwrite($out, $buffer) === false) {
        $failed = true;
        break;
    }
}

fclose($input);
fclose($out);

if ($tooLarge) {
    @unlink($temporary);
    fd_fail('Chunk is larger than the ' . round($cap / (1024 * 1024)) . ' MB chunk size.', 413);
}

if ($failed) {
    @unlink($temporary);
    $free = fd_free_space($dir);
    if ($free !== null && $free < $cap) {
        fd_fail('The server is out of space.', 507);
    }
    fd_fail('Could not store this chunk.', 500);
}

if ($bytes === 0) {
    @unlink($temporary);
    fd_fail('Empty chunk.', 400);
}

if (!@rename($temporary, $destination)) {
    @unlink($temporary);
    fd_fail('Could not store this chunk.', 500);
}

/*
 * Progress on the bundle is a courtesy for the resume view; the parts on disk
 * are the record that matters, and the index in the URL is re-sent on retry, so
 * two chunks landing at once can never lose a part.
 */
$received = fd_count_parts($token, $fileId);
foreach ($bundle['files'] as $position => $entry) {
    if ($entry['id'] === $fileId) {
        $bundle['files'][$position]['received'] = $received;
    }
}
$bundle['updatedAt'] = (int) round(microtime(true) * 1000);
fd_write_bundle($token, $bundle);

fd_json_out([
    'index' => $index,
    'bytes' => $bytes,
    'received' => $received,
    'chunks' => (int) $file['chunks'],
]);
