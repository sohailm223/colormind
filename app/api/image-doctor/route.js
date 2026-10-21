import { NextResponse } from "next/server";

import { scanSite } from "@/lib/imageDoctor/scan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/*
 * Guest-tier Website Image Doctor scan (PRD §3 limits: 3 pages per scan).
 * The scan itself is bounded inside lib/imageDoctor/scan.js — byte caps,
 * per-request timeouts, a 55s overall deadline, SSRF validation on every
 * hop — and this route sits in the API rate limiter's heavy bucket.
 */

export async function GET() {
  return NextResponse.json(
    { error: "POST a JSON body like { \"url\": \"https://example.com\" } to start a scan." },
    { status: 405, headers: { allow: "POST" } },
  );
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a url field." }, { status: 400 });
  }

  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url || url.length > 2048) {
    return NextResponse.json({ error: "Enter the website address you want to scan." }, { status: 400 });
  }

  try {
    const report = await scanSite(url);
    return NextResponse.json(report);
  } catch (error) {
    const message = error?.message || "Could not scan that website.";
    const isInputError =
      /valid|Only|not supported|resolve|standard web ports|credentials/i.test(message);
    return NextResponse.json({ error: message }, { status: isInputError ? 400 : 502 });
  }
}
