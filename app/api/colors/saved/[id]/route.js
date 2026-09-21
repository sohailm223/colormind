import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";
import { isSanityConfigured, writeToken } from "@/sanity/env";

function errorResponse(error) {
  const status = error?.status || 500;
  return NextResponse.json(
    { ok: false, message: status === 401 ? "Sign in to manage colors" : error.message || "Color request failed" },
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

async function requireColorOwner(id, userId) {
  const color = await sanityWriteClient.fetch(
    `*[_type == "savedColor" && _id == $id && userId == $userId][0]{_id}`,
    { id, userId },
    { cache: "no-store" },
  );
  if (!color?._id) {
    const error = new Error("Color not found");
    error.status = 404;
    throw error;
  }
}

export async function DELETE(_request, { params }) {
  try {
    const userId = await requireVaultUser();
    requireColorStorage();
    await requireColorOwner(params.id, userId);
    await sanityWriteClient.delete(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
