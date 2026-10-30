import { NextResponse } from "next/server";

import { apiErrorResponse, readJson } from "@/lib/apiErrors";
import { normalizePalettePatch } from "@/lib/api/validation.mjs";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";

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
    const { id } = await params;
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Palette");
    await requirePaletteOwner(id, userId);

    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;
    const patch = normalizePalettePatch(parsed.body);
    if (patch.error) {
      return NextResponse.json({ ok: false, message: patch.error }, { status: 400 });
    }
    patch.updatedAt = new Date().toISOString();

    const palette = await sanityWriteClient.patch(id).set(patch).commit();
    return NextResponse.json({ ok: true, palette });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Palette request failed",
      unauthorizedMessage: "Sign in to manage palettes",
    });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Palette");
    await requirePaletteOwner(id, userId);
    await sanityWriteClient.delete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Palette request failed",
      unauthorizedMessage: "Sign in to manage palettes",
    });
  }
}
