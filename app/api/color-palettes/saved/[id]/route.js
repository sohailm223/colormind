import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { isSanityConfigured, writeToken } from "@/sanity/env";

const sanitizeText = (value) => (typeof value === "string" ? value.trim() : "");

function normalizeHex(value) {
  const raw = sanitizeText(value).toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(raw)) return raw;
  if (/^[0-9A-F]{6}$/.test(raw)) return `#${raw}`;
  return "";
}

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to manage palettes" : error.message || "Palette request failed" },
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

async function requirePaletteOwner(id, userId) {
  const palette = await sanityWriteClient.fetch(
    `*[_type == "savedColorPalette" && _id == $id && userId == $userId][0]{_id}`,
    { id, userId },
    { cache: "no-store" },
  );
  if (!palette?._id) {
    const error = new Error("Palette not found");
    error.status = 404;
    throw error;
  }
}

export async function PATCH(request, { params }) {
  try {
    const userId = await requireVaultUser();
    requirePaletteStorage();
    await requirePaletteOwner(params.id, userId);
    const payload = await request.json();
    const patch = { updatedAt: new Date().toISOString() };

    if ("name" in payload) patch.name = sanitizeText(payload.name) || "Website Palette";
    if (Array.isArray(payload.colors)) {
      const colors = [...new Set(payload.colors.map(normalizeHex).filter(Boolean))].slice(0, 12);
      if (!colors.length) return NextResponse.json({ ok: false, message: "Add at least one valid HEX color." }, { status: 400 });
      patch.colors = colors;
    }

    const palette = await sanityWriteClient.patch(params.id).set(patch).commit();
    return NextResponse.json({ ok: true, palette });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const userId = await requireVaultUser();
    requirePaletteStorage();
    await requirePaletteOwner(params.id, userId);
    await sanityWriteClient.delete(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
