<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fd_json(['error' => 'Method not allowed.'], 405);
}

$ownerToken = fd_owner_header();
if (!fd_valid_token($ownerToken)) {
    fd_json(['error' => 'Not authorized.'], 401);
}

$input = json_decode((string) file_get_contents('php://input'), true);
$token = (string) ($input['token'] ?? $_POST['token'] ?? '');
$bundle = fd_read_bundle($token);

if (!$bundle) {
    fd_json(['error' => 'Not found.'], 404);
}

if (($bundle['ownerToken'] ?? '') !== $ownerToken) {
    fd_json(['error' => 'Not authorized for this drop.'], 403);
}

fd_delete_drop($token);

$index = array_values(array_filter(
    fd_read_owner_index($ownerToken),
    fn ($item) => (string) ($item['token'] ?? '') !== $token
));
fd_write_owner_index($ownerToken, $index);

fd_json(['ok' => true]);

