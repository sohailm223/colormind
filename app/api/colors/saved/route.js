import { NextResponse } from "next/server";

import { apiErrorResponse, readJson } from "@/lib/apiErrors";
import { normalizeSavedColorPayload } from "@/lib/api/validation.mjs";
import { requireSanityWriteStorage } from "@/lib/api/sanityStorage.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { requireVaultUser } from "@/lib/vault/auth";

const listQuery = `*[_type == "savedColor" && userId == $userId] | order(updatedAt desc) {
  _id, hex, websiteHost, websiteUrl, favorite, source, createdAt, updatedAt
}`;
const duplicateQuery = `*[_type == "savedColor" && userId == $userId && hex == $hex && websiteHost == $websiteHost][0]._id`;

export async function GET() {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Color");
    const colors = await sanityWriteClient.fetch(listQuery, { userId }, { cache: "no-store" });
    return NextResponse.json({ ok: true, colors: colors || [] });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Color request failed",
      unauthorizedMessage: "Sign in to save colors to PixHolm",
    });
  }
}

export async function POST(request) {
  try {
    const userId = await requireVaultUser();
    requireSanityWriteStorage("Color");
    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;

    const normalized = normalizeSavedColorPayload(parsed.body);
    if (normalized.error) {
      return NextResponse.json({ ok: false, message: normalized.error }, { status: 400 });
    }

    const now = new Date().toISOString();
    const document = { ...normalized, updatedAt: now };
    const existingId = await sanityWriteClient.fetch(
      duplicateQuery,
      { userId, hex: normalized.hex, websiteHost: normalized.websiteHost },
      { cache: "no-store" },
    );
    const color = existingId
      ? await sanityWriteClient.patch(existingId).set(document).commit()
      : await sanityWriteClient.create({ _type: "savedColor", userId, ...document, createdAt: now });

    return NextResponse.json({ ok: true, duplicateUpdated: Boolean(existingId), color });
  } catch (error) {
    return apiErrorResponse(error, {
      fallbackMessage: "Color request failed",
      unauthorizedMessage: "Sign in to save colors to PixHolm",
    });
  }
}
