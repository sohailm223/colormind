import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { isSanityConfigured, writeToken } from "@/sanity/env";

const sanitizeText = (value) => (typeof value === "string" ? value.trim() : "");
const listQuery = `*[_type == "savedColor" && userId == $userId] | order(updatedAt desc) {
  _id, hex, websiteHost, websiteUrl, favorite, source, createdAt, updatedAt
}`;
const duplicateQuery = `*[_type == "savedColor" && userId == $userId && hex == $hex && websiteHost == $websiteHost][0]._id`;

function normalizeHex(value) {
  const raw = sanitizeText(value).toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(raw)) return raw;
  if (/^[0-9A-F]{6}$/.test(raw)) return `#${raw}`;
  return "";
}

function normalizeUrl(value) {
  const raw = sanitizeText(value);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to save colors to ColorMind" : error.message || "Color request failed" },
    { status },
  );
}

function requireColorStorage() {
  if (!isSanityConfigured || !writeToken) {
    const error = new Error("Color storage is not configured. Add SANITY_API_WRITE_TOKEN in .env.local.");
    error.status = 503;
    throw error;
  }
}

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requireColorStorage();
    const colors = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, colors: colors || [] });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requireColorStorage();
    const payload = await request.json();
    const hex = normalizeHex(payload?.hex);
    if (!hex) return NextResponse.json({ ok: false, message: "Add a valid HEX color." }, { status: 400 });

    const now = new Date().toISOString();
    const websiteHost = sanitizeText(payload.websiteHost);
    const document = {
      hex,
      websiteHost,
      websiteUrl: normalizeUrl(payload.websiteUrl),
      favorite: Boolean(payload.favorite),
      source: sanitizeText(payload.source) || "Extension",
      updatedAt: now,
    };
    const existingId = await sanityWriteClient.fetch(duplicateQuery, { userId, hex, websiteHost }, { cache: "no-store" });
    const color = existingId
      ? await sanityWriteClient.patch(existingId).set(document).commit()
      : await sanityWriteClient.create({ _type: "savedColor", userId, ...document, createdAt: now });

    return NextResponse.json({ ok: true, duplicateUpdated: Boolean(existingId), color });
  } catch (error) {
    return errorResponse(error);
  }
}
