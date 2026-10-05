"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Quote, Send, Star } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

const initialForm = { name: "", email: "", role: "", company: "", tool: "", rating: 5, quote: "", consent: false, website: "" };

export default function TestimonialsExperience({ testimonials }) {
  const [form, setForm] = useState(initialForm);
  const [state, setState] = useState({ status: "idle", message: "" });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "loading", message: "" });
    try {
      const response = await fetch("/api/testimonials", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Submission failed.");
      setForm(initialForm);
      setState({ status: "success", message: payload.message });
    } catch (error) {
      setState({ status: "error", message: error.message || "Please try again." });
    }
  };

  return (
    <>
      <section className="px-4 py-16 md:px-6 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-sm font-semibold text-primary">Published feedback</p><h2 className="mt-2 font-heading text-4xl font-normal md:text-5xl">Notes from real workflows.</h2></div>
            <p className="max-w-md text-sm leading-7 text-slate-500">Every review below has been approved by its author and moderated before publication.</p>
          </div>
          {testimonials.length ? (
            <div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {testimonials.map((item) => (
                <article key={item._id} className="flex min-h-[300px] flex-col rounded-[2rem] bg-white p-7 shadow-[0_14px_45px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.05]">
                  <div className="flex items-center justify-between"><Quote className="h-6 w-6 text-primary" /><span className="flex gap-0.5 text-primary" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={`h-3.5 w-3.5 ${index < item.rating ? "fill-current" : "opacity-20"}`} />)}</span></div>
                  <blockquote className="mt-7 font-heading text-2xl font-normal leading-[1.25] text-slate-900">“{item.quote}”</blockquote>
                  <footer className="mt-auto pt-8"><p className="text-sm font-bold">{item.name}</p><p className="mt-1 text-xs text-slate-500">{[item.role, item.company].filter(Boolean).join(" · ") || "ColorMind user"}</p>{item.tool && <p className="mt-3 text-xs font-semibold text-primary">Used {item.tool.replaceAll("-", " ")}</p>}</footer>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9 rounded-[2rem] bg-[#eef2e9] px-7 py-12 text-center"><Quote className="mx-auto h-7 w-7 text-primary" /><h3 className="mt-5 font-heading text-3xl font-normal">The first approved notes are being collected.</h3><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">Submitted reviews remain private until they are checked in Sanity and explicitly approved for publication.</p></div>
          )}
        </div>
      </section>

      <section id="submit-review" className="scroll-mt-28 px-4 pb-16 md:px-6 md:pb-20">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2.25rem] bg-[#1c2118] text-white lg:grid-cols-[0.72fr_1.28fr]">
          <div className="p-7 sm:p-10 lg:p-12"><p className="text-sm font-semibold text-[var(--brand-primary-soft)]">Submit a review</p><h2 className="mt-4 font-heading text-4xl font-normal leading-tight">What job did ColorMind help you finish?</h2><p className="mt-5 text-sm leading-7 text-white/55">Your submission is stored as pending in Sanity and emailed to the ColorMind inbox. Nothing appears publicly until it is reviewed.</p></div>
          <form onSubmit={submit} className="bg-white p-6 text-slate-950 sm:p-9 lg:p-10">
            <input value={form.website} onChange={(event) => update("website", event.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Name *<input required minLength={2} maxLength={80} value={form.name} onChange={(event) => update("name", event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4" /></label>
              <label className="text-sm font-semibold">Email *<input required type="email" maxLength={160} value={form.email} onChange={(event) => update("email", event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4" /></label>
              <label className="text-sm font-semibold">Role<input maxLength={100} value={form.role} onChange={(event) => update("role", event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4" /></label>
              <label className="text-sm font-semibold">Company<input maxLength={100} value={form.company} onChange={(event) => update("company", event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4" /></label>
              <label className="text-sm font-semibold">Tool used<select value={form.tool} onChange={(event) => update("tool", event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4"><option value="">Choose a tool</option>{LIVE_TOOLS.map((tool) => <option key={tool.slug} value={tool.slug}>{tool.name.trim()}</option>)}</select></label>
              <label className="text-sm font-semibold">Rating *<select required value={form.rating} onChange={(event) => update("rating", Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl bg-[#f3f1eb] px-4 font-normal outline-none ring-primary/20 focus:ring-4">{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select></label>
            </div>
            <label className="mt-4 block text-sm font-semibold">Your review *<textarea required minLength={20} maxLength={700} rows={5} value={form.quote} onChange={(event) => update("quote", event.target.value)} className="mt-2 w-full rounded-xl bg-[#f3f1eb] px-4 py-3 font-normal leading-6 outline-none ring-primary/20 focus:ring-4" /></label>
            <label className="mt-4 flex items-start gap-3 text-sm leading-6 text-slate-600"><input required type="checkbox" checked={form.consent} onChange={(event) => update("consent", event.target.checked)} className="mt-1 h-4 w-4 accent-[var(--brand-primary)]" /><span>I confirm this is my genuine experience and give ColorMind permission to publish my name, role, company, rating, and review. My email stays private.</span></label>
            <div className="mt-6 flex flex-wrap items-center gap-4"><button disabled={state.status === "loading"} type="submit" className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-hover)] disabled:opacity-60">{state.status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send for review</button>{state.message && <p className={`inline-flex items-center gap-2 text-sm ${state.status === "success" ? "text-emerald-700" : "text-red-600"}`}>{state.status === "success" && <CheckCircle2 className="h-4 w-4" />}{state.message}</p>}</div>
          </form>
        </div>
      </section>
    </>
  );
}
