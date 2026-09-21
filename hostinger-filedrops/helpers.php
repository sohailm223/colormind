<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function fd_apply_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin && in_array($origin, FILEDROPS_ALLOWED_ORIGINS, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-FileDrops-Owner');
    header('Access-Control-Max-Age: 86400');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function fd_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function fd_token(int $bytes = 32): string
{
    return rtrim(strtr(base64_encode(random_bytes($bytes)), '+/', '-_'), '=');
}

function fd_safe_name(string $name): string
{
    $name = preg_replace('/[^\w.\- ]+/u', '-', $name);
    $name = trim((string) $name, '- ');
    if ($name === '') {
        $name = 'file';
    }

    return substr($name, 0, 120);
}

function fd_valid_token(string $token): bool
{
    return (bool) preg_match('/^[A-Za-z0-9_-]{16,128}$/', $token);
}

function fd_storage_root(): string
{
    return rtrim(FILEDROPS_STORAGE_ROOT, '/\\');
}

function fd_drop_dir(string $token): string
{
    return fd_storage_root() . DIRECTORY_SEPARATOR . $token;
}

function fd_files_dir(string $token): string
{
    return fd_drop_dir($token) . DIRECTORY_SEPARATOR . 'files';
}

function fd_bundle_path(string $token): string
{
    return fd_drop_dir($token) . DIRECTORY_SEPARATOR . 'bundle.json';
}

function fd_ensure_dir(string $path): void
{
    if (!is_dir($path) && !mkdir($path, 0755, true) && !is_dir($path)) {
        fd_json(['error' => 'Could not create storage directory.'], 500);
    }
}

function fd_read_bundle(string $token): ?array
{
    if (!fd_valid_token($token)) {
        return null;
    }

    $path = fd_bundle_path($token);
    if (!is_file($path)) {
        return null;
    }

    $raw = file_get_contents($path);
    $json = json_decode((string) $raw, true);

    return is_array($json) ? $json : null;
}

function fd_write_bundle(array $bundle): void
{
    $token = (string) ($bundle['token'] ?? '');
    if (!fd_valid_token($token)) {
        fd_json(['error' => 'Invalid token.'], 400);
    }

    fd_ensure_dir(fd_drop_dir($token));
    file_put_contents(fd_bundle_path($token), json_encode($bundle, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
}

function fd_is_expired(array $bundle): bool
{
    return time() > (int) ($bundle['expiresAtUnix'] ?? 0);
}

function fd_delete_dir(string $dir): void
{
    if (!is_dir($dir)) {
        return;
    }

    $items = scandir($dir);
    if (!$items) {
        return;
    }

    foreach ($items as $item) {
        if ($item === '.' || $item === '..') {
            continue;
        }

        $path = $dir . DIRECTORY_SEPARATOR . $item;
        if (is_dir($path)) {
            fd_delete_dir($path);
        } else {
            @unlink($path);
        }
    }

    @rmdir($dir);
}

function fd_delete_drop(string $token): void
{
    if (fd_valid_token($token)) {
        fd_delete_dir(fd_drop_dir($token));
    }
}

function fd_owner_header(): string
{
    return trim((string) ($_SERVER['HTTP_X_FILEDROPS_OWNER'] ?? ''));
}

function fd_owner_index_path(string $ownerToken): string
{
    return fd_storage_root() . DIRECTORY_SEPARATOR . '_owners' . DIRECTORY_SEPARATOR . $ownerToken . DIRECTORY_SEPARATOR . 'index.json';
}

function fd_read_owner_index(string $ownerToken): array
{
    if (!fd_valid_token($ownerToken)) {
        return [];
    }

    $path = fd_owner_index_path($ownerToken);
    if (!is_file($path)) {
        return [];
    }

    $json = json_decode((string) file_get_contents($path), true);
    return is_array($json) ? $json : [];
}

function fd_write_owner_index(string $ownerToken, array $index): void
{
    $dir = dirname(fd_owner_index_path($ownerToken));
    fd_ensure_dir($dir);
    file_put_contents(fd_owner_index_path($ownerToken), json_encode(array_values($index), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
}

function fd_format_public_url(string $script, array $params = []): string
{
    $base = rtrim(FILEDROPS_PUBLIC_BASE_URL, '/');
    $query = $params ? '?' . http_build_query($params) : '';
    return $base . '/' . ltrim($script, '/') . $query;
}

function fd_guess_preview_kind(array $file): string
{
    $type = strtolower((string) ($file['type'] ?? ''));
    $name = strtolower((string) ($file['name'] ?? ''));

    if (str_starts_with($type, 'image/') || preg_match('/\.(png|jpe?g|webp|gif|svg)$/', $name)) {
        return 'image';
    }
    if (str_starts_with($type, 'video/') || preg_match('/\.(mp4|webm|ogg)$/', $name)) {
        return 'video';
    }
    if (str_starts_with($type, 'audio/') || preg_match('/\.(mp3|wav|ogg|aac)$/', $name)) {
        return 'audio';
    }
    if ($type === 'application/pdf' || preg_match('/\.pdf$/', $name)) {
        return 'pdf';
    }

    return 'none';
}

function fd_files_payload(array $bundle): array
{
    $token = (string) ($bundle['token'] ?? '');
    $files = [];

    foreach (($bundle['files'] ?? []) as $file) {
        if (!is_array($file)) {
            continue;
        }

        $kind = fd_guess_preview_kind($file);
        $file['previewKind'] = $kind;
        $file['previewUrl'] = $kind === 'none'
            ? null
            : fd_format_public_url('preview.php', ['token' => $token, 'fileId' => $file['id']]);
        $files[] = $file;
    }

    return $files;
}

fd_apply_cors();

