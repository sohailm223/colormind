import assert from "node:assert/strict";
import test from "node:test";

import { sanitizeCmsHtml } from "../lib/blog/sanitizeCmsHtml.mjs";

test("sanitizeCmsHtml keeps supported article markup while removing executable markup", () => {
  const safe = sanitizeCmsHtml(`
    <h2 class="article-heading">A useful guide</h2>
    <p>Read <a href="https://example.com" target="_blank">the source</a>.</p>
    <script>alert(document.cookie)</script>
    <img src="x" onerror="alert(1)" alt="safe image">
    <iframe src="https://evil.example"></iframe>
  `);

  assert.match(safe, /<h2 class="article-heading">A useful guide<\/h2>/);
  assert.match(safe, /rel="noopener noreferrer"/);
  assert.doesNotMatch(safe, /<script|document\.cookie|onerror|<iframe/i);
});

test("sanitizeCmsHtml strips unsafe URL schemes and rejects non-string input", () => {
  const safe = sanitizeCmsHtml(`
    <a href="javascript:alert(1)">unsafe link</a>
    <img src="javascript:alert(1)" alt="unsafe image">
    <a href="//evil.example/path">protocol-relative link</a>
    <a href="/relative/path">relative link</a>
  `);

  assert.doesNotMatch(safe, /javascript:|href="\/\/evil/);
  assert.match(safe, /href="\/relative\/path"/);
  assert.equal(sanitizeCmsHtml(null), "");
  assert.equal(sanitizeCmsHtml("  "), "");
});
