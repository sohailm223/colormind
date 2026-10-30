import { NextResponse } from "next/server";

import { readJson } from "@/lib/apiErrors";
import { normalizeTestimonialPayload } from "@/lib/api/validation.mjs";
import { sanityWriteClient } from "@/lib/sanity/client";
import { SITE_EMAIL } from "@/lib/site";
import { isSmtpConfigured, sendSmtpMail } from "@/lib/email/smtp";

export async function POST(request) {
  try {
    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;

    const normalized = normalizeTestimonialPayload(parsed.body);
    if (normalized.honeypot) return NextResponse.json({ ok: true });
    if (normalized.error) {
      return NextResponse.json({ error: normalized.error }, { status: 400 });
    }

    const canStore = Boolean(
      process.env.SANITY_API_WRITE_TOKEN ||
      process.env.SANITY_WRITE_TOKEN ||
      process.env.SANITY_API_TOKEN ||
      process.env.SANITY_AUTH_TOKEN,
    );
    const canEmail = isSmtpConfigured();
    if (!canStore && !canEmail) {
      return NextResponse.json({ error: "Review submissions are temporarily unavailable." }, { status: 503 });
    }

    let documentId = null;
    if (canStore) {
      const document = await sanityWriteClient.create({
        _type: "testimonial",
        ...normalized,
        status: "pending",
        featured: false,
        sortOrder: 100,
        submittedAt: new Date().toISOString(),
      });
      documentId = document?._id || null;
    }

    if (canEmail) {
      const destination = process.env.REVIEW_NOTIFICATION_EMAIL || SITE_EMAIL;
      try {
        await sendSmtpMail({
          to: destination,
          replyTo: normalized.email,
          subject: `New PixHolm review from ${normalized.name}`,
          text: [
            `Rating: ${normalized.rating}/5`,
            `Tool: ${normalized.tool || "Not specified"}`,
            `Name: ${normalized.name}`,
            `Role: ${normalized.role || "Not specified"}`,
            `Company: ${normalized.company || "Not specified"}`,
            `Email: ${normalized.email}`,
            "",
            normalized.quote,
            "",
            documentId ? `Sanity document: ${documentId}` : "Not stored in Sanity",
          ].join("\n"),
        });
      } catch (emailError) {
        console.error("testimonial SMTP notification failed", emailError);
        if (!canStore) throw emailError;
      }
    }

    return NextResponse.json({ ok: true, message: "Thanks—your review was received and is awaiting approval." });
  } catch (error) {
    console.error("testimonial submission failed", error);
    return NextResponse.json({ error: "We could not submit the review. Please try again." }, { status: 500 });
  }
}
