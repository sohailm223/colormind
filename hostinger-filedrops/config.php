<?php
declare(strict_types=1);

/*
 * FileDrops Hostinger API config.
 *
 * Upload this folder to Hostinger, then edit these values:
 * - FILEDROPS_PUBLIC_BASE_URL should be the public URL of this folder.
 * - FILEDROPS_ALLOWED_ORIGINS should include your Vercel/site origin.
 * - FILEDROPS_STORAGE_ROOT should ideally point outside public_html.
 */

const FILEDROPS_PUBLIC_BASE_URL = 'https://filedrop.colormind.space';
const FILEDROPS_ALLOWED_ORIGINS = [
    'https://colormind.space',
    'https://www.colormind.space',
    'https://filedrop.colormind.space',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
];

const FILEDROPS_STORAGE_ROOT = __DIR__ . '/storage';
const FILEDROPS_MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;
const FILEDROPS_MAX_FILES = 50;
const FILEDROPS_TTL_SECONDS = 5 * 24 * 60 * 60;
const FILEDROPS_CLEANUP_SECRET = '';
