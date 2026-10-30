import { NextResponse } from "next/server";

import { apiErrorResponse, readJson } from "@/lib/apiErrors";
import { normalizeVaultPayload } from "@/lib/api/validation.mjs";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { encryptPassword } from "@/lib/vault/crypto";
import { vaultItemByIdQuery } from "@/lib/vault/queries";

async function getOwnedItem(id, userId) {
  return sanityWriteClient.fetch(vaultItemByIdQuery, { id, userId }, { cache: "no-store" });
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Vault");

    const existing = await getOwnedItem(id, userId);
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Password not found" }, { status: 404 });
    }

    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;
    const normalized = normalizeVaultPayload(parsed.body, { requirePassword: false });
    if (normalized.error) {
      return NextResponse.json({ ok: false, message: normalized.error }, { status: 400 });
    }

    const patch = {
      websiteName: normalized.websiteName,
      websiteUrl: normalized.websiteUrl,
      username: normalized.username,
      notes: normalized.notes,
      category: normalized.category,
      favorite: normalized.favorite,
      updatedAt: new Date().toISOString(),
    };

    if (normalized.password) {
      Object.assign(patch, encryptPassword(normalized.password));
    }

    const item = await sanityWriteClient.patch(id).set(patch).commit();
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
    return apiErrorResponse(error, {
      fallbackMessage: "Vault request failed",
      unauthorizedMessage: "Sign in to use PixHolm Vault",
    });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Vault");
    const existing = await getOwnedItem(id, userId);
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Password not found" }, { status: 404 });
    }
    await sanityWriteClient.delete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Vault request failed",
      unauthorizedMessage: "Sign in to use PixHolm Vault",
    });
  }
}
