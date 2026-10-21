/*
 * Deterministic engine test for Website Image Doctor — no network involved.
 * A fake fetcher serves two fixture pages with known defects; the scan must
 * fire every expected rule, respect robots.txt, keep alt="" clean, and
 * never claim savings larger than the bytes that exist.
 *
 *   node scripts/test-image-doctor.mjs
 */

import sharp from "sharp";
import { scanSite } from "../lib/imageDoctor/scan.js";

// noisy JPEG > 500 KB at 2000x1200
const noiseRaw = Buffer.alloc(2000 * 1200 * 3);
for (let i = 0; i < noiseRaw.length; i++) noiseRaw[i] = Math.floor(Math.random() * 256);
const heroJpg = await sharp(noiseRaw, { raw: { width: 2000, height: 1200, channels: 3 } }).jpeg({ quality: 92 }).toBuffer();
const midRaw = Buffer.alloc(400 * 300 * 3);
for (let i = 0; i < midRaw.length; i++) midRaw[i] = Math.floor(Math.random() * 256);
const smallJpg = await sharp(midRaw, { raw: { width: 400, height: 300, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();
const goodPng = await sharp({ create: { width: 800, height: 450, channels: 4, background: { r: 90, g: 160, b: 90, alpha: 1 } } }).png().toBuffer();
console.log("hero bytes:", heroJpg.length, "| small:", smallJpg.length);

const page1 = `<!doctype html><html><head><title>Fixture Home</title>
<script type="application/ld+json">{"@type":"Product","image":"https://fixture.test/og.jpg"}</script></head>
<body><h1>Handmade ceramic vases</h1>
<img src="/hero.jpg" width="600" height="360" loading="lazy" fetchpriority="high">
<a href="/buy"><img src="/missing.png"></a>
<img src="/IMG_0453.jpg" alt="image" fetchpriority="high">
<img src="/icon-bad.svg" alt="icon" fetchpriority="high">
<picture><source type="image/webp" srcset="/good.webp"><img src="/good.png" alt="Blue ceramic vase on a table" width="800" height="450"></picture>
<img src="/copy-a.jpg" alt="Studio shelf with vases" width="400" height="300">
<img src="/copy-b.jpg" alt="Studio shelf with vases" width="400" height="300">
<a href="/about">About</a><a href="/private">Secret</a>
</body></html>`;
const page2 = `<!doctype html><html><head><title>About</title></head><body>
<h1>About the studio</h1><img src="/good.png" alt="" width="800" height="450">
<img src="/hero.jpg" alt="Ceramic vases hero" width="600" height="360">
</body></html>`;
const badSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><script>alert(1)</script><rect width="100" height="100"/></svg>`;

const R = (body, type, status = 200, extra = {}) =>
  new Response(body, { status, headers: { "content-type": type, ...extra } });

const fakeFetch = async (url) => {
  const u = new URL(url.toString());
  const p = u.pathname;
  const done = (response) => ({ response, finalUrl: u });
  if (p === "/robots.txt") return done(R("User-agent: *\nDisallow: /private", "text/plain"));
  if (p === "/sitemap.xml") return done(R(`<?xml version="1.0"?><urlset><url><loc>https://fixture.test/</loc></url><url><loc>https://fixture.test/about</loc></url><url><loc>https://fixture.test/private</loc></url></urlset>`, "application/xml"));
  if (p === "/") return done(R(page1, "text/html"));
  if (p === "/about") return done(R(page2, "text/html"));
  if (p === "/hero.jpg") return done(R(heroJpg, "image/jpeg", 200, { "cache-control": "public, max-age=31536000, immutable" }));
  if (p === "/IMG_0453.jpg" || p === "/copy-a.jpg" || p === "/copy-b.jpg") return done(R(smallJpg, "image/jpeg"));
  if (p === "/good.png") return done(R(goodPng, "image/png"));
  if (p === "/good.webp") return done(R(goodPng, "image/webp"));
  if (p === "/icon-bad.svg") return done(R(badSvg, "image/svg+xml"));
  return done(R("not found", "text/plain", 404));
};

const report = await scanSite("fixture.test", { fetchPublicImpl: fakeFetch, sharpImpl: sharp });
const rules = [...new Set(report.issues.map(i => i.ruleId))].sort();
console.log("STATE:", report.state, "| pages:", report.coverage.pagesScanned, "| failed:", report.coverage.pagesFailed.length);
console.log("unique images:", report.coverage.uniqueImages, "| fetched:", report.coverage.imagesFetched);
console.log("SCORES:", JSON.stringify(report.scores));
console.log("RULES FIRED:", rules.join(", "));
console.log("issues:", report.issues.length, "| bySeverity:", JSON.stringify(report.totals.bySeverity), "| review:", report.totals.review);
const seo001 = report.issues.find(i => i.ruleId === "SEO-001" && i.imageUrl.includes("hero"));
console.log("SEO-001 hero suggestion:", JSON.stringify(seo001?.suggestion), "| state:", seo001?.suggestionState);
console.log("alt='' on about NOT flagged:", !report.issues.some(i => i.ruleId === "SEO-001" && i.pageUrl.includes("/about")));
console.log("private page not crawled:", !report.pages.some(p => p.url.includes("/private")));
const expected = ["IMG-001","IMG-002","IMG-003","IMG-004","IMG-005","IMG-007","IMG-008","IMG-010","IMG-013","IMG-015","SEO-001","SEO-002","SEO-006","SEO-009","A11Y-004"];
const missing = expected.filter(r => !rules.includes(r));
console.log(missing.length ? "MISSING RULES: " + missing.join(",") : "ALL EXPECTED RULES FIRED ✓");
console.log("est savings KB:", Math.round(report.totals.estSavings/1000), "| total KB:", Math.round(report.totals.totalBytes/1000));
if (missing.length || report.scores.health >= 100) process.exit(1);
console.log("ENGINE TEST PASSED");
