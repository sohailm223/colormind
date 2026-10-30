import assert from "node:assert/strict";
import test from "node:test";

import {
  normalizeHexColor,
  normalizeHexColors,
  normalizeHttpUrl,
  normalizePalettePatch,
  normalizePalettePayload,
  normalizeSavedColorPayload,
  normalizeTestimonialPayload,
  normalizeVaultPayload,
  sanitizeText,
  serializeApiError,
} from "../lib/api/validation.mjs";

test("sanitizeText trims, limits, and optionally collapses whitespace", () => {
  assert.equal(sanitizeText("  hello  world  "), "hello  world");
  assert.equal(sanitizeText("  hello\n  world  ", { collapseWhitespace: true }), "hello world");
  assert.equal(sanitizeText("abcdef", { maxLength: 3 }), "abc");
  assert.equal(sanitizeText(42), "");
});

test("normalizeHttpUrl accepts HTTP(S) URLs and rejects unsafe or credentialed URLs", () => {
  assert.equal(normalizeHttpUrl("example.com/path"), "https://example.com/path");
  assert.equal(normalizeHttpUrl("HTTP://example.com"), "HTTP://example.com");
  assert.equal(normalizeHttpUrl("javascript:alert(1)"), "");
  assert.equal(normalizeHttpUrl("https://user:pass@example.com"), "");
  assert.equal(normalizeHttpUrl("ftp://example.com"), "");
  assert.equal(normalizeHttpUrl("not a url"), "");
});

test("normalizeHexColor validates and canonicalizes six-digit colors", () => {
  assert.equal(normalizeHexColor("#a1b2c3"), "#A1B2C3");
  assert.equal(normalizeHexColor("0a0B0c"), "#0A0B0C");
  assert.equal(normalizeHexColor("#abc"), "");
  assert.equal(normalizeHexColor("red"), "");
});

test("normalizeHexColors removes invalid values and duplicates within the limit", () => {
  assert.deepEqual(normalizeHexColors(["#aabbcc", "AABBCC", "bad", "112233"], 1), ["#AABBCC"]);
  assert.deepEqual(normalizeHexColors("#AABBCC"), []);
});

test("normalizeVaultPayload requires a password for new records and bounds text", () => {
  assert.deepEqual(normalizeVaultPayload({ websiteName: "Example" }), { error: "Password is required" });

  const normalized = normalizeVaultPayload({
    websiteName: "  Example  ",
    websiteUrl: "example.com",
    username: "  user@example.com  ",
    password: "  secret  ",
    category: "",
    favorite: "yes",
  });
  assert.deepEqual(normalized, {
    websiteName: "Example",
    websiteUrl: "https://example.com",
    username: "user@example.com",
    password: "secret",
    notes: "",
    category: "Other",
    favorite: true,
  });

  assert.equal(normalizeVaultPayload({ websiteName: "Example" }, { requirePassword: false }).password, "");
  assert.equal(normalizeVaultPayload({ websiteName: "  " }).error, "Website name is required");
});

test("normalizeSavedColorPayload validates HEX and normalizes metadata", () => {
  assert.equal(normalizeSavedColorPayload({ hex: "bad" }).error, "Add a valid HEX color.");
  assert.deepEqual(normalizeSavedColorPayload({
    hex: "aabbcc",
    websiteHost: "  example.com ",
    websiteUrl: "example.com",
    favorite: 1,
    source: "",
  }), {
    hex: "#AABBCC",
    websiteHost: "example.com",
    websiteUrl: "https://example.com",
    favorite: true,
    source: "Extension",
  });
});

test("normalizePalettePayload deduplicates colors and aligns roles", () => {
  const palette = normalizePalettePayload({
    colors: ["#112233", "112233", "invalid", "#445566"],
    roles: [{ hex: "bad", label: "  Primary  " }, { hex: "#445566", label: "Accent" }],
    websiteUrl: "example.com",
  });
  assert.deepEqual(palette, {
    name: "Website Palette",
    websiteHost: "",
    websiteUrl: "https://example.com",
    colors: ["#112233", "#445566"],
    roles: [
      { hex: "#112233", label: "Primary" },
      { hex: "#445566", label: "Accent" },
    ],
    source: "Extension",
  });
  assert.equal(normalizePalettePayload({ colors: ["invalid"] }).error, "Add at least one valid HEX color.");
});

test("normalizePalettePatch validates changed fields without changing omitted values", () => {
  assert.deepEqual(normalizePalettePatch({ name: "  Brand  " }), { name: "Brand" });
  assert.deepEqual(normalizePalettePatch({ colors: ["#aabbcc", "bad"] }), { colors: ["#AABBCC"] });
  assert.equal(normalizePalettePatch({ colors: ["invalid"] }).error, "Add at least one valid HEX color.");
  assert.equal(normalizePalettePatch([]).error, "The request body must be a JSON object.");
});

test("normalizeTestimonialPayload validates reviews and respects the honeypot", () => {
  assert.deepEqual(normalizeTestimonialPayload({ website: "bot" }), { honeypot: true });
  assert.match(normalizeTestimonialPayload({}).error, /required field/);
  assert.deepEqual(normalizeTestimonialPayload({
    name: "  Alex   Doe ",
    role: " Designer ",
    company: " Example Inc ",
    email: " ALEX@EXAMPLE.COM ",
    quote: "  This is a sufficiently long review for the validation check. ",
    tool: " Color Lens ",
    rating: "5",
    consent: true,
  }), {
    name: "Alex Doe",
    role: "Designer",
    company: "Example Inc",
    email: "alex@example.com",
    quote: "This is a sufficiently long review for the validation check.",
    tool: "Color Lens",
    rating: 5,
    consent: true,
  });
});

test("serializeApiError preserves valid statuses and maps authentication errors", () => {
  assert.deepEqual(serializeApiError(Object.assign(new Error("Unauthorized"), { status: 401 }), {
    unauthorizedMessage: "Sign in first",
  }), {
    status: 401,
    body: { ok: false, message: "Sign in first" },
  });
  assert.deepEqual(serializeApiError(Object.assign(new Error("Missing"), { status: 404 })), {
    status: 404,
    body: { ok: false, message: "Missing" },
  });
  assert.equal(serializeApiError(Object.assign(new Error("bad"), { status: 999 })).status, 500);
});
