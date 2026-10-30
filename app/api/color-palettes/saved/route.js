import { NextResponse } from "next/server";

import { apiErrorResponse, readJson } from "@/lib/apiErrors";
import { normalizePalettePayload } from "@/lib/api/validation.mjs";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";

const savedPaletteProjection = `{
  _id,
  name,
  websiteHost,
  websiteUrl,
  colors,
  roles,
  source,
  createdAt,
  updatedAt
}`;

const listQuery = `*[_type == "savedColorPalette" && userId == $userId] | order(updatedAt desc) ${savedPaletteProjection}`;
const duplicateQuery = `*[_type == "savedColorPalette" && userId == $userId && websiteHost == $websiteHost][0]._id`;

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Palette");
    const palettes = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, palettes: palettes || [] });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Palette request failed",
      unauthorizedMessage: "Sign in to save palettes to PixHolm",
    });
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Palette");
    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;
    const normalized = normalizePalettePayload(parsed.body);
    if (normalized.error) {
      return NextResponse.json({ ok: false, message: normalized.error }, { status: 400 });
    }

    const now = new Date().toISOString();
    const existingId = normalized.websiteHost
      ? await sanityWriteClient.fetch(
          duplicateQuery,
          { userId, websiteHost: normalized.websiteHost },
          { cache: "no-store" },
        )
      : null;

    const document = { ...normalized, updatedAt: now };
    const palette = existingId
      ? await sanityWriteClient.patch(existingId).set(document).commit()
      : await sanityWriteClient.create({ _type: "savedColorPalette", userId, ...document, createdAt: now });

    return NextResponse.json({
      ok: true,
      duplicateUpdated: Boolean(existingId),
      palette: {
        _id: palette._id,
        ...normalized,
        createdAt: palette.createdAt || now,
        updatedAt: now,
      },
    });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Palette request failed",
      unauthorizedMessage: "Sign in to save palettes to PixHolm",
    });
  }
}
