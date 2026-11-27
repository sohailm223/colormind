import assert from "node:assert/strict";
import test from "node:test";

import { LIVE_TOOLS, TOOL_CATALOG } from "../data/tools.js";
import { COLOR_STUDIO_MENU_ITEMS, COLOR_STUDIO_TOOLS } from "../data/colorStudioTools.js";
import { getImageConverterSeo, TOOL_SEO } from "../data/toolSeo.js";
import { isSitemapExcludedPath } from "../lib/seoRoutes.js";

const seoForTool = (slug) =>
  slug === "image-converter"
    ? getImageConverterSeo("HEIC", "JPG", "heic-to-jpg")
    : TOOL_SEO[slug];

test("every live tool has complete SEO content for its public page", () => {
  for (const tool of LIVE_TOOLS) {
    const seo = seoForTool(tool.slug);
    assert.ok(seo, `${tool.name} is missing SEO content`);
    assert.equal(seo.slug, tool.slug, `${tool.name} SEO slug must match the catalog`);
    assert.ok(seo.title, `${tool.name} is missing an SEO title`);
    assert.ok(seo.intro, `${tool.name} is missing an SEO introduction`);
    assert.ok(seo.sections?.length, `${tool.name} is missing guide sections`);
    assert.ok(seo.faqs?.length, `${tool.name} is missing FAQ content`);
  }
});

test("coming-soon tools are not published as live or linked routes", () => {
  const comingSoon = TOOL_CATALOG.filter((tool) => tool.status === "coming-soon");
  assert.ok(comingSoon.length > 0, "test expects at least one planned tool");
  for (const tool of comingSoon) {
    assert.equal(tool.href, null, `${tool.name} must not expose a public route`);
    assert.ok(!LIVE_TOOLS.some((liveTool) => liveTool.slug === tool.slug));
  }
});

test("converter SEO schema uses the matching conversion canonical path", () => {
  const seo = getImageConverterSeo("HEIC", "JPG", "heic-to-jpg");
  assert.equal(seo.canonicalPath, "/tools/image-converter/heic-to-jpg");
  assert.ok(seo.faqs.some((faq) => faq.answer.includes("HEIC and HEIF")));
});

test("the sitemap excludes retired and private routes but keeps public tool roots", () => {
  for (const path of [
    "/analysis",
    "/analysis/dashboard",
    "/search",
    "/tools/filedrops/share-token",
    "/tools/password-generator/saved",
    "/color/saved-palettes",
    "/api/filedrops/limits",
  ]) {
    assert.equal(isSitemapExcludedPath(path), true, `${path} must stay out of the sitemap`);
  }

  for (const path of [
    "/",
    "/tools",
    "/tools/filedrops",
    "/tools/image-resizer",
    "/tools/image-converter/heic-to-jpg",
    "/analysis-archive",
  ]) {
    assert.equal(isSitemapExcludedPath(path), false, `${path} is a public canonical route`);
  }
});

test("the header Color Studio menu connects every public color route", () => {
  const hrefs = new Set(COLOR_STUDIO_MENU_ITEMS.map((item) => item.href));
  assert.equal(COLOR_STUDIO_TOOLS.length, 8);
  assert.ok(hrefs.has("/color"), "Color Studio hub must be linked");
  for (const tool of COLOR_STUDIO_TOOLS) {
    assert.ok(hrefs.has(tool.href), `${tool.href} must be linked from the header menu`);
  }
  assert.ok(!hrefs.has("/color/saved-palettes"), "private Saved Palettes must not be promoted as a public tool");
});
