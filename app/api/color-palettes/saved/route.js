import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { isSanityConfigured, writeToken } from "@/sanity/env";

const savedPaletteProjection = `{
  _id,
  name,
  websiteHost,
  websiteUrl,
  colors,
  roles,
  source,
  createdAt,
  updatedAt
}`;

const listQuery = `*[_type == "savedColorPalette" && userId == $userId] | order(updatedAt desc) ${savedPaletteProjection}`;
const duplicateQuery = `*[_type == "savedColorPalette" && userId == $userId && websiteHost == $websiteHost][0]._id`;

const sanitizeText = (value) => (typeof value === "string" ? value.trim() : "");

function normalizeUrl(value) {
  const raw = sanitizeText(value);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

function normalizeHex(value) {
  const raw = sanitizeText(value).toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(raw)) return raw;
  if (/^[0-9A-F]{6}$/.test(raw)) return `#${raw}`;
  return "";
}

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to save palettes to ColorMind" : error.message || "Palette request failed" },
    { status },
  );
}

function requirePaletteStorage() {
  if (!isSanityConfigured || !writeToken) {
    const error = new Error("Palette storage is not configured. Add SANITY_API_WRITE_TOKEN in .env.local.");
    error.status = 503;
    throw error;
  }
}

function validatePayload(payload) {
  const colors = Array.isArray(payload.colors)
    ? [...new Set(payload.colors.map(normalizeHex).filter(Boolean))].slice(0, 12)
    : [];

  if (!colors.length) {
    return { error: "Add at least one valid HEX color." };
  }

  const roles = Array.isArray(payload.roles)
    ? payload.roles
        .map((item, index) => ({
          hex: normalizeHex(item?.hex) || colors[index] || "",
          label: sanitizeText(item?.label) || "Color",
        }))
        .filter((item) => item.hex)
        .slice(0, 12)
    : colors.map((hex) => ({ hex, label: "Color" }));

  return {
    name: sanitizeText(payload.name) || "Website Palette",
    websiteHost: sanitizeText(payload.websiteHost),
    websiteUrl: normalizeUrl(payload.websiteUrl),
    colors,
    roles,
    source: sanitizeText(payload.source) || "Extension",
  };
}

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requirePaletteStorage();
    const palettes = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, palettes: palettes || [] });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requirePaletteStorage();
    const payload = await request.json();
    const normalized = validatePayload(payload || {});

    if (normalized.error) {
      return NextResponse.json({ ok: false, message: normalized.error }, { status: 400 });
    }

    const now = new Date().toISOString();
    const existingId = normalized.websiteHost
      ? await sanityWriteClient.fetch(duplicateQuery, { userId, websiteHost: normalized.websiteHost }, { cache: "no-store" })
      : null;

    const document = {
      ...normalized,
      updatedAt: now,
    };
    const palette = existingId
      ? await sanityWriteClient.patch(existingId).set(document).commit()
      : await sanityWriteClient.create({ _type: "savedColorPalette", userId, ...document, createdAt: now });

    return NextResponse.json({
      ok: true,
      duplicateUpdated: Boolean(existingId),
      palette: {
        _id: palette._id,
        ...normalized,
        createdAt: palette.createdAt || now,
        updatedAt: now,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
