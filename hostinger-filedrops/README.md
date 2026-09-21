# FileDrops Hostinger PHP Backend

Upload this folder to Hostinger, for example:

```txt
public_html/
```

Then edit `config.php`:

```php
const FILEDROPS_PUBLIC_BASE_URL = 'https://your-domain.com/filedrops';
const FILEDROPS_ALLOWED_ORIGINS = [
    'https://colormind.space',
    'https://www.colormind.space',
    'https://filedrop.colormind.space',
];
```

For the current ColorMind FileDrop subdomain, use:

```php
const FILEDROPS_PUBLIC_BASE_URL = 'https://filedrop.colormind.space';
```

In your Next/Vercel environment, set:

```env
NEXT_PUBLIC_FILEDROPS_API_BASE=https://filedrop.colormind.space
```

## Endpoints

```txt
POST /upload.php
GET  /metadata.php?token=...
GET  /preview.php?token=...&fileId=...
GET  /download.php?token=...
GET  /owner-stats.php
GET  /owner-search.php?query=...
POST /owner-delete.php
GET  /cleanup.php
```

Owner endpoints require this request header:

```txt
X-FileDrops-Owner: owner-token-from-upload-response
```

The Next frontend stores this token in browser localStorage.

## Storage

By default files are stored in:

```txt
hostinger-filedrops/storage/
```

Better production setup: move storage outside `public_html` and update:

```php
const FILEDROPS_STORAGE_ROOT = '/home/username/filedrops-storage';
```

## Cron Cleanup

In Hostinger Cron Jobs, run daily or hourly:

```txt
php /home/username/public_html/cleanup.php
```

If running cleanup through the browser, set a secret in `config.php`:

```php
const FILEDROPS_CLEANUP_SECRET = 'long-random-secret';
```

Then call:

```txt
https://filedrop.colormind.space/cleanup.php?secret=long-random-secret
```

## Important PHP Settings

Hostinger/PHP must allow the file sizes you want:

```ini
upload_max_filesize = 512M
post_max_size = 512M
max_execution_time = 300
max_input_time = 300
memory_limit = 512M
```

The UI can say 5GB, but PHP shared hosting may not support that. Set realistic limits in Hostinger first.
