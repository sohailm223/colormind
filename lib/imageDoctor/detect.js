/*
 * Platform detection for PixVitals.
 *
 * "Scans every type of website" starts with knowing what kind of site you
 * are looking at: a WordPress lazy-load attribute, a Shopify CDN variant,
 * and a Wix media URL all need different extraction tricks and different
 * fix instructions. Detection is signal-based (HTML fingerprints, CDN
 * hosts, generator tags, response headers) and always returns its evidence
 * so the report can say "WordPress — detected via wp-content paths"
 * instead of asserting it.
 */

const has = (haystack, needle) => haystack.includes(needle);

export function detectPlatform({ html = "", headers = {}, generator = "" } = {}) {
  const source = String(html || "");
  const lower = source.toLowerCase();
  const gen = String(generator || "").toLowerCase();
  const header = (name) => String(headers?.[name] || headers?.get?.(name) || "").toLowerCase();

  const checks = [
    {
      id: "woocommerce",
      label: "WordPress + WooCommerce",
      test: () => (has(lower, "woocommerce") && (has(lower, "/wp-content/") || gen.includes("wordpress"))) || has(lower, "wc-block") || has(lower, "woocommerce-no-js"),
      signal: "WooCommerce markup on WordPress",
    },
    {
      id: "wordpress",
      label: "WordPress",
      test: () => has(lower, "/wp-content/") || has(lower, "/wp-includes/") || gen.includes("wordpress") || has(source, "wp-json"),
      signal: "wp-content paths / generator tag",
    },
    {
      id: "shopify",
      label: "Shopify",
      test: () => has(lower, "cdn.shopify.com") || /\bShopify\s*[.=]/.test(source) || has(lower, "myshopify.com") || header("x-shopify-stage") !== "" || header("x-shopid") !== "",
      signal: "Shopify CDN / theme globals",
    },
    {
      id: "wix",
      label: "Wix",
      test: () => has(lower, "static.wixstatic.com") || has(lower, "wixstatic") || gen.includes("wix") || header("x-wix-request-id") !== "" || has(source, "wixBiSession"),
      signal: "Wix static media CDN",
    },
    {
      id: "squarespace",
      label: "Squarespace",
      test: () => has(lower, "squarespace-cdn.com") || has(source, "Static.SQUARESPACE_CONTEXT") || gen.includes("squarespace"),
      signal: "Squarespace CDN / context object",
    },
    {
      id: "webflow",
      label: "Webflow",
      test: () => has(source, "data-wf-page") || has(lower, "website-files.com") || has(lower, "assets-global.website-files.com"),
      signal: "Webflow data attributes / CDN",
    },
    {
      id: "framer",
      label: "Framer",
      test: () => has(lower, "framerusercontent.com") || gen.includes("framer"),
      signal: "Framer content CDN",
    },
    {
      id: "nextjs",
      label: "Next.js",
      test: () => has(source, "__NEXT_DATA__") || has(lower, "/_next/static/"),
      signal: "__NEXT_DATA__ / _next assets",
    },
    {
      id: "nuxt",
      label: "Nuxt",
      test: () => has(source, "__NUXT__") || has(lower, "/_nuxt/"),
      signal: "__NUXT__ payload",
    },
    {
      id: "gatsby",
      label: "Gatsby",
      test: () => has(lower, "/page-data/") || has(source, "___gatsby"),
      signal: "Gatsby page-data",
    },
    {
      id: "angular",
      label: "Angular",
      test: () => has(source, "ng-version") || has(lower, "<app-root"),
      signal: "Angular root element",
    },
    {
      id: "drupal",
      label: "Drupal",
      test: () => gen.includes("drupal") || has(source, "Drupal.settings") || has(lower, "/sites/default/files/"),
      signal: "Drupal settings / files path",
    },
    {
      id: "magento",
      label: "Magento / Adobe Commerce",
      test: () => has(source, "Magento_") || has(lower, "/static/version") || gen.includes("magento"),
      signal: "Magento modules / static versioning",
    },
    {
      id: "joomla",
      label: "Joomla",
      test: () => gen.includes("joomla") || has(lower, "/media/jui/") || has(lower, "/templates/") && has(lower, "joomla"),
      signal: "Joomla generator / media paths",
    },
    {
      id: "bigcommerce",
      label: "BigCommerce",
      test: () => has(lower, "cdn11.bigcommerce.com") || has(lower, "bigcommerce.com"),
      signal: "BigCommerce CDN",
    },
    {
      id: "ghost",
      label: "Ghost",
      test: () => gen.includes("ghost") || has(lower, "/ghost/api/") || has(lower, "kg-card"),
      signal: "Ghost generator / card markup",
    },
    {
      id: "prestashop",
      label: "PrestaShop",
      test: () => gen.includes("prestashop") || has(source, "prestashop") && has(lower, "/modules/"),
      signal: "PrestaShop generator / globals",
    },
  ];

  for (const check of checks) {
    try {
      if (check.test()) return { id: check.id, label: check.label, signals: [check.signal] };
    } catch {
      /* a malformed signal never breaks a scan */
    }
  }

  /* SPA heuristic: near-empty server HTML that clearly boots a JS app —
     these sites are exactly why the browser-rendered path exists. */
  const bodyText = lower.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const looksSpa =
    (has(source, 'id="root"') || has(source, 'id="app"') || has(source, "id='root'")) &&
    bodyText.length < 600 && (source.match(/<script/g) || []).length >= 2;
  if (looksSpa) {
    return { id: "spa", label: "JavaScript app (SPA)", signals: ["empty root element + script bundles, minimal server HTML"] };
  }

  return { id: "static", label: "HTML website", signals: ["server-rendered HTML, no platform fingerprint"] };
}

/* One-line, platform-specific addenda appended to generic fixes. Only for
   the rules where the platform genuinely changes the remedy. */
const PLATFORM_HINTS = {
  wordpress: {
    "IMG-002": "In WordPress: compress on upload (optimizer plugin or PixHolm's Image Optimizer) and check Settings → Media thumbnail sizes.",
    "IMG-007": "In WordPress: enable WebP delivery in your image-optimizer/performance plugin; core serves uploaded WebP natively.",
    "IMG-004": "In WordPress: media-library images get dimensions automatically — missing dimensions usually come from custom HTML blocks or the theme template.",
    "SEO-001": "In WordPress: set alt text in the Media Library or block settings so every placement inherits it.",
  },
  woocommerce: {
    "IMG-002": "WooCommerce: check Customizer → WooCommerce → Product Images sizes, then regenerate thumbnails after compressing.",
    "IMG-003": "WooCommerce: the gallery is loading a larger registered size than the slot needs — adjust the single-product image size.",
    "SEO-001": "WooCommerce: product-image alt text falls back to the product title; set explicit alts in the Media Library.",
  },
  shopify: {
    "IMG-002": "In Shopify: request a sized variant with image_url: width: … in Liquid instead of the master file; Shopify's CDN does the resizing.",
    "IMG-003": "In Shopify: set the width parameter on image_url / image_tag to the slot size (and 2× for retina via srcset).",
    "IMG-007": "In Shopify: WebP is served automatically by the CDN to supporting browsers — oversized masters are the real problem; right-size the requested width.",
    "SEO-001": "In Shopify: add alt text from the product/media editor (Files or the product gallery) so it ships in the theme markup.",
  },
  wix: {
    "IMG-002": "In Wix: replace the master in Media Manager with a compressed file — gallery/pro-gallery placements can still ship heavy originals.",
    "IMG-007": "In Wix: delivery formats are managed by Wix automatically; focus on compressing and right-sizing the uploaded master.",
    "SEO-001": "In Wix: set the image's alt text in its Settings panel (\"What's in the image?\") in the editor.",
  },
  squarespace: {
    "IMG-002": "In Squarespace: upload images at ~2500px max width so the responsive variants stay light; oversized originals inflate every variant.",
    "SEO-001": "In Squarespace: add alt text in the image block's editor (the caption/alt field) for each placement.",
  },
  webflow: {
    "IMG-002": "In Webflow: enable responsive images and compress the asset before upload; Webflow generates variants from the master.",
    "IMG-007": "In Webflow: convert the asset to WebP in the Assets panel (or before upload) — supported natively.",
    "SEO-001": "In Webflow: set alt text in the image settings / Asset details so every instance inherits it.",
  },
  nextjs: {
    "IMG-002": "In Next.js: serve this through next/image with an accurate sizes prop so the optimizer ships a right-sized file.",
    "IMG-005": "In Next.js: next/image generates srcset automatically — this raw <img> bypasses it.",
    "IMG-008": "In Next.js: use the priority prop on the LCP image instead of loading-lazy defaults.",
  },
};

export const platformFixHint = (platformId, ruleId) =>
  PLATFORM_HINTS[platformId]?.[ruleId] || null;
