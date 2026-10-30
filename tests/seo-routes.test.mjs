import assert from "node:assert/strict";
import test from "node:test";

import { LIVE_TOOLS, TOOL_CATALOG } from "../data/tools.js";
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
    "/tools/colorlens/saved-palettes",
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
