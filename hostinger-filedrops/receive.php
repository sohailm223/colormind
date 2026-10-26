<?php
/*
 * The key a recipient types, or the QR code they scan.
 *
 *   GET ?code=123456  -> 302 to the download (opens on the phone, nothing to copy)
 *   GET (no argument) -> a small form, for anyone who opens this page by hand
 *
 * Keys are single-use and expire: redeeming one removes it, so a code read over
 * the phone cannot be replayed later.
 */
require __DIR__ . '/filedrops-lib.php';

fd_boot('none');

$raw = $_GET['code'] ?? $_GET['key'] ?? '';

/* A key sent without digits at all is the page being opened directly. */
if (trim((string) $raw) === '') {
    fd_code_entry_page();
}

$code = preg_replace('/\D+/', '', (string) $raw);

if (strlen((string) $code) !== 6) {
    fd_code_error_page('A receive key is 6 digits. Check the number and try again.', 400);
}

$record = fd_read_code($code);

if (!is_array($record)) {
    fd_code_error_page('That key is wrong, or it has already been used. Ask the sender for a new one.', 404);
}

if ((int) round(microtime(true) * 1000) > (int) ($record['expiresAt'] ?? 0)) {
    fd_remove_code($code);
    fd_code_error_page('That key has expired. Ask the sender for a new one.', 410);
}

$token = (string) ($record['token'] ?? '');
$bundle = fd_drop_if_live($token);

if ($bundle === null) {
    fd_remove_code($code);
    fd_code_error_page('The drop behind that key is no longer on the server.', 404);
}
if ($bundle === 'expired') {
    fd_remove_code($code);
    fd_code_error_page('That FileDrop has expired, so the files are gone.', 410);
}
if (($bundle['status'] ?? '') !== 'active') {
    fd_code_error_page('That upload has not finished yet. Try again in a moment.', 409);
}

/* Single use: redeem before the hand-off so a refresh cannot replay it. */
fd_remove_code($code);

header('Location: ' . fd_public_origin() . '/download.php?token=' . rawurlencode($token), true, 302);
exit;

/* ------------------------------------------------------------------ pages */

function fd_code_error_page($message, $status)
{
    fd_code_shell($message, null, $status);
}

function fd_code_entry_page()
{
    fd_code_shell(
        'Enter the 6-digit key the sender gave you.',
        '<form method="get" action="receive.php" class="entry">'
        . '<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" '
        . 'pattern="[0-9]{6}" placeholder="000000" aria-label="6-digit receive key" required>'
        . '<button type="submit">Open FileDrop</button></form>',
        200
    );
}

function fd_code_shell($message, $extraHtml, $status)
{
    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');

    echo '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta name="robots" content="noindex">'
        . '<title>FileDrops — receive</title>'
        . "<style>\n"
        . "body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;"
        . "background:#fbfaf7;color:#1c1b18;"
        . "font:16px/1.6 ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}"
        . ".card{max-width:26rem;padding:2rem;padding-bottom:calc(2rem + env(safe-area-inset-bottom))}"
        . "h1{font-size:1.15rem;font-weight:600;margin:0 0 .75rem}"
        . "p{margin:0 0 1.25rem;color:#43403a}"
        . ".entry{display:flex;gap:.5rem;flex-wrap:wrap}"
        . "input{flex:1 1 8rem;min-width:0;padding:.85rem 1rem;font-size:1.5rem;letter-spacing:.15em;"
        . "text-align:center;border:1px solid #d8d4ca;border-radius:.5rem;background:#fff;color:inherit}"
        . "button{padding:.85rem 1.25rem;font:inherit;font-weight:500;border-radius:.5rem;"
        . "border:1px solid #1c1b18;background:#1c1b18;color:#fbfaf7;cursor:pointer}"
        . "@media (prefers-color-scheme:dark){body{background:#141310;color:#f1efe9}"
        . "p{color:#b9b4a9}input{background:#1d1b17;border-color:#3a362e}"
        . "button{background:#f1efe9;border-color:#f1efe9;color:#141310}}\n"
        . "</style></head><body><main class=\"card\">"
        . '<h1>FileDrops</h1><p>' . htmlspecialchars($message) . '</p>'
        . ($extraHtml !== null ? $extraHtml : '')
        . '</main></body></html>';
    exit;
}
