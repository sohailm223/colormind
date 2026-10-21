/*
 * Universal-coverage test for PixVitals — no network involved.
 * Fixture sites imitate WordPress (lazy data-src + noscript twins),
 * Shopify (images in product JSON), and Wix (media only in embedded
 * data), plus a browser-rendered scan via an injected renderer so the
 * rendered rule upgrades (measured LCP, above-fold, visual score) are
 * verified on machines where Chromium itself cannot launch.
 *
 *   node scripts/test-pixvitals-platforms.mjs
 */

import sharp from "sharp";
import { scanSite } from "../lib/imageDoctor/scan.js";
import { recordToOccurrence } from "../lib/imageDoctor/render.js";

const raw = Buffer.alloc(1200 * 800 * 3);
for (let i = 0; i < raw.length; i++) raw[i] = Math.floor(Math.random() * 256);
const bigJpg = await sharp(raw, { raw: { width: 1200, height: 800, channels: 3 } }).jpeg({ quality: 90 }).toBuffer();
const smallPng = await sharp({ create: { width: 300, height: 200, channels: 3, background: { r: 200, g: 80, b: 60 } } }).png().toBuffer();

const R = (body, type, status = 200, extra = {}) => new Response(body, { status, headers: { "content-type": type, ...extra } });
const site = (pages) => async (url) => {
  const u = new URL(url.toString());
  const done = (response) => ({ response, finalUrl: u });
  if (u.pathname === "/robots.txt") return done(R("User-agent: *\nAllow: /", "text/plain"));
  if (u.pathname === "/sitemap.xml") return done(R("nope", "text/plain", 404));
  const page = pages[u.pathname];
  if (page) return done(page());
  if (/\.(jpe?g)$/i.test(u.pathname)) return done(R(bigJpg, "image/jpeg"));
  if (/\.png$/i.test(u.pathname)) return done(R(smallPng, "image/png"));
  return done(R("not found", "text/plain", 404));
};

let failures = 0;
const check = (name, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures += 1; };

/* ── WordPress ─────────────────────────────────────────────────────────── */
const wp = await scanSite("https://wp.test/", {
  render: false, sharpImpl: sharp,
  fetchPublicImpl: site({
    "/": () => R(`<!doctype html><html><head><meta name="generator" content="WordPress 6.5">
      <script src="/wp-includes/js/jquery.js"></script></head><body><h1>WP Bakery</h1>
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-src="/wp-content/uploads/croissant-hero.jpg"
           data-srcset="/wp-content/uploads/croissant-hero-480.jpg 480w" width="1200" height="800" alt="Croissants">
      <noscript><img src="/wp-content/uploads/croissant-hero.jpg" alt="Croissants"></noscript>
      </body></html>`, "text/html"),
  }),
});
check("WP platform detected", wp.platform.id === "wordpress");
check("WP lazy hero found once (noscript twin deduped)", wp.images.filter(i => i.url.includes("croissant-hero.jpg")).length === 1);
check("WP static mode labelled", wp.mode === "static-html" && wp.scores.visual === null);

/* ── Shopify ───────────────────────────────────────────────────────────── */
const shop = await scanSite("https://shop.test/", {
  render: false, sharpImpl: sharp,
  fetchPublicImpl: site({
    "/": () => R(`<!doctype html><html><body><script>window.Shopify={theme:{}};
      var p={"images":["https:\\/\\/shop.test\\/cdn\\/shoe-red.jpg","https:\\/\\/shop.test\\/cdn\\/shoe-blue.jpg"]};</script>
      <img src="https://shop.test/cdn/logo.png" alt="Shop logo" width="200" height="60">
      <img src="https://shop.test/cdn/banner-master.jpg">
      </body></html>`, "text/html"),
  }),
});
check("Shopify platform detected", shop.platform.id === "shopify");
check("Shopify JSON product images harvested", shop.images.some(i => i.url.includes("shoe-red.jpg")) && shop.images.some(i => i.url.includes("shoe-blue.jpg")));
check("Shopify fix hint applied", shop.issues.some(i => (i.fix || "").includes("Shopify")));

/* ── Wix via injected browser renderer ─────────────────────────────────── */
const renderImpl = async () => {
  const records = [
    { src: "https://wix.test/media/hero.jpg", altPresent: false, alt: null, widthAttr: null, heightAttr: null,
      naturalWidth: 1200, naturalHeight: 800, loading: "lazy", fetchPriority: null, srcset: "", sizes: null,
      inPicture: false, objectFit: "fill", linkHref: null, linkHasName: false,
      renderedWidth: 1300, renderedHeight: 700, aboveFold: true, visible: true },
    { src: "https://wix.test/media/thumb.png", altPresent: true, alt: "Gallery thumb", widthAttr: 300, heightAttr: 200,
      naturalWidth: 300, naturalHeight: 200, loading: "lazy", fetchPriority: null, srcset: "", sizes: null,
      inPicture: false, objectFit: "fill", linkHref: null, linkHasName: false,
      renderedWidth: 320, renderedHeight: 210, aboveFold: false, visible: true },
  ];
  return {
    finalUrl: "https://wix.test/",
    occurrences: records.map((r, i) => recordToOccurrence(r, "https://wix.test/", i)).filter(Boolean),
    backgrounds: [],
    networkImages: new Map(),
    lcp: { url: "https://wix.test/media/hero.jpg", size: 910000, startTime: 1200 },
  };
};
const wix = await scanSite("https://wix.test/", {
  renderImpl, sharpImpl: sharp,
  fetchPublicImpl: site({
    "/": () => R(`<!doctype html><html><body><div id="SITE_CONTAINER"></div>
      <script>var d={"m":"https://static.wixstatic.com/media/x.jpg"};</script></body></html>`, "text/html"),
  }),
});
check("Wix platform detected", wix.platform.id === "wix");
check("Rendered mode reported", wix.mode === "browser-rendered" && wix.coverage.renderedPages === 1);
check("Visual score is a number when rendered", typeof wix.scores.visual === "number");
const img008 = wix.issues.find(i => i.ruleId === "IMG-008");
check("LCP lazy = critical FAIL (measured)", img008?.label === "FAIL" && img008?.severity === "critical");
check("IMG-016 LCP-not-prioritized fires", wix.issues.some(i => i.ruleId === "IMG-016"));
check("Health averages 4 scorecards", wix.scores.health === Math.round((wix.scores.delivery + wix.scores.seo + wix.scores.a11y + wix.scores.visual) / 4));

console.log(failures ? `\n${failures} FAILURES` : "\nALL PLATFORM TESTS PASSED");
process.exit(failures ? 1 : 0);
