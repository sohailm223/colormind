import assert from "node:assert/strict";
import test from "node:test";

import {
  conversionSlugs,
  normaliseFormat,
  normaliseInputFormat,
  parseConversionSlug,
} from "../lib/imageConversions.js";

test("HEIC and HEIF are accepted as conversion inputs, not outputs", () => {
  const slugs = conversionSlugs().map(({ conversion }) => conversion);

  assert.equal(slugs.length, 30);
  assert.ok(slugs.includes("heic-to-jpg"));
  assert.ok(slugs.includes("heic-to-png"));
  assert.ok(slugs.includes("heif-to-webp"));
  assert.ok(!slugs.some((slug) => slug.endsWith("-to-heic")));
  assert.ok(!slugs.some((slug) => slug.endsWith("-to-heif")));

  assert.equal(normaliseInputFormat("HEIC"), "heic");
  assert.equal(normaliseInputFormat("heif"), "heif");
  assert.equal(normaliseFormat("heic"), "");
  assert.equal(parseConversionSlug("heic-to-jpg")?.inputLabel, "HEIC");
  assert.equal(parseConversionSlug("heif-to-webp")?.outputLabel, "WebP");
  assert.equal(parseConversionSlug("jpg-to-heic"), null);
});
