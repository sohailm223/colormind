<?php
/*
 * FileDrops — Hostinger store configuration.
 *
 * Every value here can be left alone. Edit only if you move the storage folder
 * or want a different set of websites to be allowed to call these endpoints.
 */

return [
    /*
     * Where drops are written. Either:
     *   - a folder name, relative to this file  (default: "filedrops-storage"), or
     *   - an absolute path, e.g. "/home/u123456/filedrops-storage"
     *
     * A FILEDROPS_STORAGE_DIR constant or environment variable wins over this
     * line, so the folder can be moved from .htaccess without editing code:
     *   SetEnv FILEDROPS_STORAGE_DIR /home/u123456/filedrops-storage
     *
     * Keep it OUTSIDE the web root if your host lets you write there — it is the
     * only way nothing can ever be fetched by URL. The default writes inside the
     * deployed folder, which this bundle protects with a .htaccess, and every
     * stored name is an unguessable token.
     */
    'storage_dir' => (defined('FILEDROPS_STORAGE_DIR') ? FILEDROPS_STORAGE_DIR : getenv('FILEDROPS_STORAGE_DIR')) ?: 'filedrops-storage',

    /*
     * Sites allowed to call these endpoints from a browser. The ColorMind
     * workspace is cross-origin (colormind.space -> filedrop.colormind.space),
     * which is what these are for. "*" also works and is what the PHP endpoints
     * fall back to when the caller's origin is not listed.
     */
    'allowed_origins' => [
        'https://colormind.space',
        'https://www.colormind.space',
    ],

    /* Where a browser is sent after a receive code is redeemed. */
    'site_url' => 'https://colormind.space',

    /*
     * Limits. These must match lib/filedropsLimits.js in the ColorMind app:
     * the browser picks the chunk size from what upload-init.php answers, and
     * refuses a file the store would reject.
     */
    'max_file_bytes' => 5 * 1024 * 1024 * 1024,   // 5 GB
    'max_drop_bytes' => 10 * 1024 * 1024 * 1024,  // 10 GB
    'chunk_bytes' => 4 * 1024 * 1024,             // 4 MB per request
    'single_shot_bytes' => 8 * 1024 * 1024,       // one multipart POST
    'zip_max_bytes' => 512 * 1024 * 1024,         // above this, files list individually
    'preview_max_bytes' => 32 * 1024 * 1024,
    'max_files' => 50,
    'max_downloads' => 3,
    'max_expiry_days' => 7,

    /* How long a 6-digit receive key stays valid. */
    'code_ttl_seconds' => 600,
];
