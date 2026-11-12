import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, KeyRound, LockKeyhole } from "lucide-react";

export default function AuthLayout({ eyebrow, title, description, benefits, formEyebrow, formTitle, formDescription, children, authEnabled, alternateHref, alternateLabel }) {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#eef0e8] px-4 pb-14 pt-28 text-[#171914] sm:px-6 md:pt-32 lg:px-8">
      <span aria-hidden="true" className="pointer-events-none absolute -left-48 top-12 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#aab493]/35 blur-[100px]" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-[#d1b883]/25 blur-[100px]" />
      <div className="mx-auto mb-5 flex w-full max-w-[1180px] items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-baseline font-heading text-[1.8rem] leading-none tracking-[-0.045em] text-[#171914]"><span>Pix</span><span className="text-[#667451]">Holm</span></Link>
        <Link href="/tools" className="group inline-flex items-center gap-2 font-highlight text-[11px] uppercase tracking-[0.18em] text-black/50 transition hover:text-[#52603f]"><ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />Back to tools</Link>
      </div>
      <section className="mx-auto grid w-full max-w-[1180px] overflow-hidden rounded-[2rem] bg-[#20241c] shadow-[0_30px_90px_-45px_rgba(20,25,17,0.65)] lg:grid-cols-[minmax(0,0.9fr)_minmax(28rem,1.1fr)]">
        <div className="relative isolate flex min-h-[35rem] flex-col overflow-hidden p-7 text-[#f6f3ee] sm:p-10 lg:p-12">
          <span aria-hidden="true" className="pointer-events-none absolute -left-28 -top-28 -z-10 h-80 w-80 rounded-full bg-[#71805b]/50 blur-[80px]" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-44 right-[-6rem] -z-10 h-96 w-96 rounded-full bg-[#4b563e]/50 blur-[90px]" />
          <p className="font-highlight text-[10px] uppercase tracking-[0.25em] text-[#b9c5a8]">{eyebrow}</p>
          <h1 className="mt-7 max-w-[12ch] font-heading text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[0.94] tracking-[-0.045em]">{title}</h1>
          <p className="mt-7 max-w-[40ch] text-[15px] leading-7 text-white/62">{description}</p>
          <div className="mt-auto grid gap-3 pt-12 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {benefits.map(({ title: itemTitle, text }) => (
              <div key={itemTitle} className="rounded-[1.15rem] bg-white/[0.065] p-4 backdrop-blur-sm">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#9aaa82]/15 text-[#b9c5a8]"><Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" /></span>
                <h2 className="mt-4 font-heading text-[1.05rem] leading-tight">{itemTitle}</h2>
                <p className="mt-2 text-xs leading-5 text-white/48">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 sm:p-10 lg:p-12">
          <div className="mx-auto w-full max-w-[27rem]">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#eef0e8] text-[#667451]"><LockKeyhole className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" /></span>
            <p className="mt-7 font-highlight text-[10px] uppercase tracking-[0.24em] text-[#667451]">{formEyebrow}</p>
            <h2 className="mt-3 font-heading text-[clamp(2rem,4vw,3rem)] font-normal leading-none tracking-[-0.035em] text-[#171914]">{formTitle}</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-black/52">{formDescription}</p>
            <div className="mt-8">
              {authEnabled ? children : <div className="rounded-[1.25rem] bg-[#f3f4ef] p-5 ring-1 ring-black/[0.06]"><KeyRound className="h-5 w-5 text-[#667451]" aria-hidden="true" /><h3 className="mt-4 font-heading text-xl text-[#171914]">Authentication is not configured</h3><p className="mt-2 text-sm leading-6 text-black/55">Add the Clerk publishable and secret keys to enable this form. Every public tool remains available without an account.</p></div>}
            </div>
            <div className="mt-8 flex items-center justify-between gap-5 border-t border-black/[0.08] pt-6">
              <p className="text-sm text-black/45">{alternateLabel}</p>
              <Link href={alternateHref} className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#596747] transition hover:text-[#303a26]">Continue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
          </div>
        </div>
      </section>
      <p className="mx-auto mt-5 max-w-[1180px] text-center font-highlight text-[10px] uppercase tracking-[0.18em] text-black/35">Free tools · private by design · account optional</p>
    </main>
  );
}
