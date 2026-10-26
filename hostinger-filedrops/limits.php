<?php
/*
 * What this store accepts. The workspace reads it before advertising a limit,
 * and the browser sizes its chunks from chunkSize.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('json');

if (fd_method() !== 'GET') {
    fd_fail('Use GET.', 405);
}

/* Keep the folder tidy: an abandoned upload should not sit on disk for ever. */
fd_sweep_stale_uploads();

fd_json_out([
    'backend' => 'remote',
    'maxFileBytes' => (int) fd_config('max_file_bytes'),
    'maxFileLabel' => '5 GB',
    'maxDropBytes' => (int) fd_config('max_drop_bytes'),
    'chunkSize' => (int) fd_config('chunk_bytes'),
    'singleShotBytes' => (int) fd_config('single_shot_bytes'),
    'maxFiles' => (int) fd_config('max_files'),
    'maxDownloads' => (int) fd_config('max_downloads'),
    'maxExpiryDays' => (int) fd_config('max_expiry_days'),
]);
