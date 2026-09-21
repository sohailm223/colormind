import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { encryptPassword } from "@/lib/vault/crypto";
import { requireVaultUser } from "@/lib/vault/auth";
import { vaultItemProjection } from "@/lib/vault/queries";
import { isSanityConfigured, writeToken } from "@/sanity/env";

const listQuery = `*[_type == "passwordVaultItem" && userId == $userId] | order(favorite desc, updatedAt desc) ${vaultItemProjection}`;

const sanitizeText = (value) => (typeof value === "string" ? value.trim() : "");

function normalizeUrl(value) {
  const raw = sanitizeText(value);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

function validatePayload(payload, requirePassword = true) {
  const websiteName = sanitizeText(payload.websiteName);
  const password = sanitizeText(payload.password);

  if (!websiteName) {
    return { error: "Website name is required" };
  }

  if (requirePassword && !password) {
    return { error: "Password is required" };
  }

  return {
    websiteName,
    websiteUrl: normalizeUrl(payload.websiteUrl),
    username: sanitizeText(payload.username),
    password,
    notes: sanitizeText(payload.notes),
    category: sanitizeText(payload.category) || "Other",
    favorite: Boolean(payload.favorite),
  };
}

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to use ColorMind Vault" : error.message || "Vault request failed" },
    { status },
  );
}

function requireVaultStorage() {
  if (!isSanityConfigured || !writeToken) {
    const error = new Error("Vault storage is not configured. Add SANITY_API_WRITE_TOKEN in .env.local.");
    error.status = 503;
    throw error;
  }
}

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requireVaultStorage();
    const items = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, items: items || [] });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requireVaultStorage();
    const payload = await request.json();
    const normalized = validatePayload(payload);

    if (normalized.error) {
      return NextResponse.json({ ok: false, message: normalized.error }, { status: 400 });
    }

    const now = new Date().toISOString();
    const encrypted = encryptPassword(normalized.password);
    const item = await sanityWriteClient.create({
      _type: "passwordVaultItem",
      userId,
      websiteName: normalized.websiteName,
      websiteUrl: normalized.websiteUrl,
      username: normalized.username,
      ...encrypted,
      notes: normalized.notes,
      category: normalized.category,
      favorite: normalized.favorite,
      lastRevealedAt: null,
      lastCopiedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({
      ok: true,
      item: {
        _id: item._id,
        websiteName: normalized.websiteName,
        websiteUrl: normalized.websiteUrl,
        username: normalized.username,
        notes: normalized.notes,
        category: normalized.category,
        favorite: normalized.favorite,
        lastRevealedAt: null,
        lastCopiedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
