import { NextResponse } from "next/server";
import { sanityWriteClient } from "@/lib/sanity/client";
import { SITE_EMAIL } from "@/lib/site";
import { isSmtpConfigured, sendSmtpMail } from "@/lib/email/smtp";

const clean = (value, max) => String(value || "").trim().replace(/\s+/g, " ").slice(0, max);

export async function POST(request) {
  try {
    const body = await request.json();
    if (body.website) return NextResponse.json({ ok: true });

    const review = {
      name: clean(body.name, 80),
      role: clean(body.role, 100),
      company: clean(body.company, 100),
      email: clean(body.email, 160).toLowerCase(),
      quote: clean(body.quote, 700),
      tool: clean(body.tool, 80),
      rating: Number(body.rating),
      consent: body.consent === true,
    };

    if (review.name.length < 2 || review.quote.length < 20 || !/^\S+@\S+\.\S+$/.test(review.email) || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || !review.consent) {
      return NextResponse.json({ error: "Please complete every required field and confirm permission to publish." }, { status: 400 });
    }

    const canStore = Boolean(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_WRITE_TOKEN || process.env.SANITY_API_TOKEN || process.env.SANITY_AUTH_TOKEN);
    const canEmail = isSmtpConfigured();
    if (!canStore && !canEmail) return NextResponse.json({ error: "Review submissions are temporarily unavailable." }, { status: 503 });

    let documentId = null;
    if (canStore) {
      const document = await sanityWriteClient.create({
        _type: "testimonial",
        ...review,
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
          replyTo: review.email,
          subject: `New ColorMind review from ${review.name}`,
          text: [`Rating: ${review.rating}/5`, `Tool: ${review.tool || "Not specified"}`, `Name: ${review.name}`, `Role: ${review.role || "Not specified"}`, `Company: ${review.company || "Not specified"}`, `Email: ${review.email}`, "", review.quote, "", documentId ? `Sanity document: ${documentId}` : "Not stored in Sanity"].join("\n"),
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
