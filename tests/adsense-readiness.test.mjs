import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("ads.txt publishes the configured AdSense seller record", async () => {
  const [published, verified] = await Promise.all([read("public/ads.txt"), read("ads.txt")]);
  assert.equal(published.trim(), verified.trim());
  assert.match(published, /^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\s*$/);
});

test("consent defaults run before Google advertising and analytics tags", async () => {
  const layout = await read("app/layout.js");
  const consent = layout.indexOf('id="google-consent-defaults"');
  const ads = layout.indexOf("pagead2.googlesyndication.com");
  const analytics = layout.indexOf('id="google-analytics"');
  const consentDefaults = layout.slice(consent, ads);

  assert.ok(consent >= 0 && consent < ads && consent < analytics);
  for (const purpose of ["ad_storage", "ad_user_data", "ad_personalization"]) {
    assert.match(consentDefaults, new RegExp(`${purpose}: 'denied'`));
  }
  assert.match(consentDefaults, /analytics_storage: 'granted'/);
  assert.match(consentDefaults, /analytics_storage: 'denied'/);
  assert.match(consentDefaults, /region:\s*\[[\s\S]*'GB'[\s\S]*'CH'/);
});

test("ad units are limited to the approved content templates", async () => {
  const [siteChrome, homepage, article] = await Promise.all([
    read("components/SiteChrome.jsx"),
    read("components/home-v2/EditorialCover.jsx"),
    read("app/blog/[slug]/page.jsx"),
  ]);

  assert.doesNotMatch(siteChrome, /AdUnit|\{ad\}/);
  assert.match(homepage, /<AdUnit placement="homepage-after-tool-features"/);
  assert.match(article, /<AdUnit placement="article-after-content"/);
});

test("privacy policy discloses advertising, consent and server processing", async () => {
  const privacy = await read("app/privacy/page.jsx");
  for (const disclosure of [
    "Google AdSense",
    "Google Privacy &amp; Messaging",
    "Google Analytics",
    "image compressor",
    "Hostinger",
    "Privacy choices",
  ]) {
    assert.ok(privacy.includes(disclosure), `missing privacy disclosure: ${disclosure}`);
  }
  assert.doesNotMatch(privacy, /no advertising cookies|do not run advertising|do not share it with advertisers/i);
});
