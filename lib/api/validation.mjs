export function sanitizeText(value, { maxLength = 4096, collapseWhitespace = false } = {}) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return (collapseWhitespace ? trimmed.replace(/\s+/g, " ") : trimmed).slice(0, maxLength);
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function normalizeHttpUrl(value) {
  const raw = sanitizeText(value, { maxLength: 2048 });
  if (!raw) return "";
  if (/^[a-z][a-z\d+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw)) return "";

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) return "";
    if (parsed.username || parsed.password) return "";
    return candidate;
  } catch {
    return "";
  }
}

export function normalizeHexColor(value) {
  const raw = sanitizeText(value, { maxLength: 7 }).toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(raw)) return raw;
  if (/^[0-9A-F]{6}$/.test(raw)) return `#${raw}`;
  return "";
}

export function normalizeHexColors(values, limit = 12) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.map(normalizeHexColor).filter(Boolean))].slice(0, limit);
}

export function normalizeVaultPayload(payload, { requirePassword = true } = {}) {
  const source = asObject(payload);
  const websiteName = sanitizeText(source.websiteName, { maxLength: 160 });
  const password = sanitizeText(source.password, { maxLength: 4096 });

  if (!websiteName) return { error: "Website name is required" };
  if (requirePassword && !password) return { error: "Password is required" };

  return {
    websiteName,
    websiteUrl: normalizeHttpUrl(source.websiteUrl),
    username: sanitizeText(source.username, { maxLength: 512 }),
    password,
    notes: sanitizeText(source.notes, { maxLength: 4096 }),
    category: sanitizeText(source.category, { maxLength: 80 }) || "Other",
    favorite: Boolean(source.favorite),
  };
}

export function normalizeSavedColorPayload(payload) {
  const source = asObject(payload);
  const hex = normalizeHexColor(source.hex);
  if (!hex) return { error: "Add a valid HEX color." };

  return {
    hex,
    websiteHost: sanitizeText(source.websiteHost, { maxLength: 255 }),
    websiteUrl: normalizeHttpUrl(source.websiteUrl),
    favorite: Boolean(source.favorite),
    source: sanitizeText(source.source, { maxLength: 80 }) || "Extension",
  };
}

export function normalizePalettePayload(payload) {
  const source = asObject(payload);
  const colors = normalizeHexColors(source.colors);
  if (!colors.length) return { error: "Add at least one valid HEX color." };

  const roles = Array.isArray(source.roles)
    ? source.roles
        .map((item, index) => ({
          hex: normalizeHexColor(item?.hex) || colors[index] || "",
          label: sanitizeText(item?.label, { maxLength: 80 }) || "Color",
        }))
        .filter((item) => item.hex)
        .slice(0, 12)
    : colors.map((hex) => ({ hex, label: "Color" }));

  return {
    name: sanitizeText(source.name, { maxLength: 160 }) || "Website Palette",
    websiteHost: sanitizeText(source.websiteHost, { maxLength: 255 }),
    websiteUrl: normalizeHttpUrl(source.websiteUrl),
    colors,
    roles,
    source: sanitizeText(source.source, { maxLength: 80 }) || "Extension",
  };
}

export function normalizePalettePatch(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { error: "The request body must be a JSON object." };
  }

  const patch = {};
  if (Object.hasOwn(payload, "name")) {
    patch.name = sanitizeText(payload.name, { maxLength: 160 }) || "Website Palette";
  }

  if (Object.hasOwn(payload, "colors")) {
    patch.colors = normalizeHexColors(payload.colors);
    if (!patch.colors.length) return { error: "Add at least one valid HEX color." };
  }

  if (Object.hasOwn(payload, "roles")) {
    const colors = patch.colors || [];
    patch.roles = Array.isArray(payload.roles)
      ? payload.roles
          .map((item, index) => ({
            hex: normalizeHexColor(item?.hex) || colors[index] || "",
            label: sanitizeText(item?.label, { maxLength: 80 }) || "Color",
          }))
          .filter((item) => item.hex)
          .slice(0, 12)
      : [];
  }

  return patch;
}

export function normalizeTestimonialPayload(payload) {
  const source = asObject(payload);
  if (source.website) return { honeypot: true };

  const review = {
    name: sanitizeText(source.name, { maxLength: 80, collapseWhitespace: true }),
    role: sanitizeText(source.role, { maxLength: 100, collapseWhitespace: true }),
    company: sanitizeText(source.company, { maxLength: 100, collapseWhitespace: true }),
    email: sanitizeText(source.email, { maxLength: 160, collapseWhitespace: true }).toLowerCase(),
    quote: sanitizeText(source.quote, { maxLength: 700, collapseWhitespace: true }),
    tool: sanitizeText(source.tool, { maxLength: 80, collapseWhitespace: true }),
    rating: Number(source.rating),
    consent: source.consent === true,
  };

  const validEmail = /^\S+@\S+\.\S+$/.test(review.email);
  if (
    review.name.length < 2 ||
    review.quote.length < 20 ||
    !validEmail ||
    !Number.isInteger(review.rating) ||
    review.rating < 1 ||
    review.rating > 5 ||
    !review.consent
  ) {
    return { error: "Please complete every required field and confirm permission to publish." };
  }

  return review;
}

export function serializeApiError(
  error,
  { fallbackMessage = "Request failed", unauthorizedMessage = "Sign in to continue" } = {},
) {
  const candidateStatus = Number(error?.status);
  const status = Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus <= 599
    ? candidateStatus
    : 500;
  const message = status === 401
    ? unauthorizedMessage
    : sanitizeText(error?.message, { maxLength: 500 }) || fallbackMessage;

  return { status, body: { ok: false, message } };
}
