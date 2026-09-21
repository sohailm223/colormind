import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { decryptPassword } from "@/lib/vault/crypto";
import { vaultItemByIdQuery } from "@/lib/vault/queries";
import { isSanityConfigured, writeToken } from "@/sanity/env";

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to reveal passwords" : error.message || "Reveal failed" },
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

export async function POST(_request, { params }) {
  try {
    const userId = await requireVaultUser();
    requireVaultStorage();
    const item = await sanityWriteClient.fetch(
      vaultItemByIdQuery,
      { id: params.id, userId },
      { cache: "no-store" },
    );

    if (!item) {
      return NextResponse.json({ ok: false, message: "Password not found" }, { status: 404 });
    }

    const lastRevealedAt = new Date().toISOString();
    const password = decryptPassword(item);
    await sanityWriteClient.patch(params.id).set({ lastRevealedAt, lastCopiedAt: lastRevealedAt }).commit();
    return NextResponse.json({ ok: true, password, lastRevealedAt, lastCopiedAt: lastRevealedAt });
  } catch (error) {
    return errorResponse(error);
  }
}
