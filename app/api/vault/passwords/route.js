import { NextResponse } from "next/server";

import { apiErrorResponse, readJson } from "@/lib/apiErrors";
import { normalizeVaultPayload } from "@/lib/api/validation.mjs";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { encryptPassword } from "@/lib/vault/crypto";
import { vaultItemProjection } from "@/lib/vault/queries";

const listQuery = `*[_type == "passwordVaultItem" && userId == $userId] | order(favorite desc, updatedAt desc) ${vaultItemProjection}`;

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Vault");
    const items = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, items: items || [] });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Vault request failed",
      unauthorizedMessage: "Sign in to use PixHolm Vault",
    });
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Vault");

    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;
    const normalized = normalizeVaultPayload(parsed.body);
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
    return apiErrorResponse(error, {
      fallbackMessage: "Vault request failed",
      unauthorizedMessage: "Sign in to use PixHolm Vault",
    });
  }
}
