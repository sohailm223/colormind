import { NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/apiErrors";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";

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
    const { id } = await params;
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Color");
    await requireColorOwner(id, userId);
    await sanityWriteClient.delete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Color request failed",
      unauthorizedMessage: "Sign in to manage colors",
    });
  }
}
