"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

import { trackEvent } from "@/lib/analytics";

export default function NewsletterSubscribeForm({ tone = "dark" }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const isLight = tone === "light";

  const onSubmit = (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    trackEvent("newsletter_signup", {
      source: "footer",
      email_domain: trimmedEmail.includes("@") ? trimmedEmail.split("@").pop().toLowerCase() : "",
    });
    setSubmitted(true);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row md:ml-auto md:w-full md:max-w-xl">
      <label className="sr-only" htmlFor="footer-email">
        Email address
      </label>
      <input
        id="footer-email"
        name="email"
        type="email"
        required
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setSubmitted(false);
        }}
        placeholder="you@example.com"
        className={`min-h-12 min-w-0 flex-1 rounded-full px-5 text-sm outline-none transition ${
          isLight
            ? "border border-slate-200 bg-white text-slate-950 placeholder:text-slate-400 focus:border-primary/60"
            : "border border-white/20 bg-white/10 text-white placeholder:text-white/55 focus:border-white/70"
        }`}
      />
      <button
        type="submit"
        className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition hover:-translate-y-0.5 ${
          isLight
            ? "bg-primary text-white hover:bg-slate-950"
            : "bg-white text-primary hover:bg-[#f6f3ee]"
        }`}
      >
        {submitted ? "Subscribed" : "Subscribe"}
        {submitted ? <Check className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
      </button>
    </form>
  );
}
