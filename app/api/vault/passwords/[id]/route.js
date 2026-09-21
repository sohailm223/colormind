import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { encryptPassword } from "@/lib/vault/crypto";
import { requireVaultUser } from "@/lib/vault/auth";
import { vaultItemByIdQuery } from "@/lib/vault/queries";
import { isSanityConfigured, writeToken } from "@/sanity/env";

const sanitizeText = (value) => (typeof value === "string" ? value.trim() : "");

function normalizeUrl(value) {
  const raw = sanitizeText(value);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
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

async function getOwnedItem(id, userId) {
  return sanityWriteClient.fetch(vaultItemByIdQuery, { id, userId }, { cache: "no-store" });
}

export async function PUT(request, { params }) {
  try {
    const userId = await requireVaultUser();
    requireVaultStorage();
    const existing = await getOwnedItem(params.id, userId);
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Password not found" }, { status: 404 });
    }

    const payload = await request.json();
    const websiteName = sanitizeText(payload.websiteName);
    if (!websiteName) {
      return NextResponse.json({ ok: false, message: "Website name is required" }, { status: 400 });
    }

    const patch = {
      websiteName,
      websiteUrl: normalizeUrl(payload.websiteUrl),
      username: sanitizeText(payload.username),
      notes: sanitizeText(payload.notes),
      category: sanitizeText(payload.category) || "Other",
      favorite: Boolean(payload.favorite),
      updatedAt: new Date().toISOString(),
    };

    if (sanitizeText(payload.password)) {
      Object.assign(patch, encryptPassword(sanitizeText(payload.password)));
    }

    const item = await sanityWriteClient.patch(params.id).set(patch).commit();
    return NextResponse.json({
      ok: true,
      item: {
        _id: item._id,
        websiteName: patch.websiteName,
        websiteUrl: patch.websiteUrl,
        username: patch.username,
        notes: patch.notes,
        category: patch.category,
        favorite: patch.favorite,
        lastRevealedAt: existing.lastRevealedAt || null,
        lastCopiedAt: existing.lastCopiedAt || null,
        createdAt: item.createdAt || existing.createdAt,
        updatedAt: patch.updatedAt,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const userId = await requireVaultUser();
    requireVaultStorage();
    const existing = await getOwnedItem(params.id, userId);
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Password not found" }, { status: 404 });
    }
    await sanityWriteClient.delete(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
