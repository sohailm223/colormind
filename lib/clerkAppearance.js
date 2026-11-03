/* ------------------------------------------------------------------ *
 * The Clerk appearance shared by /login, /signup and the recovery flow.
 *
 * The auth surface sits inside the site's dark compartment (ink shaded with
 * the primary), so Clerk is themed for it: transparent card, filled fields,
 * paper button on ink, sage links. One object keeps the three pages identical.
 * ------------------------------------------------------------------ */

export const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: "#b6c5a4",
    colorText: "#f6f3ee",
    colorTextSecondary: "rgba(246,243,238,0.68)",
    colorBackground: "transparent",
    colorInputBackground: "rgba(255,255,255,0.06)",
    colorInputText: "#f6f3ee",
    colorDanger: "#f0a58a",
    borderRadius: "16px",
    fontFamily: "var(--font-body), Lato, Arial, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full border-0 bg-transparent p-0 shadow-none",
    header: "hidden",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    socialButtonsBlockButton:
      "h-12 rounded-full bg-white/10 text-sm font-medium text-[#f6f3ee] transition hover:bg-white/20",
    socialButtonsBlockButtonText: "font-medium text-[#f6f3ee]",
    dividerLine: "bg-white/15",
    dividerText: "font-highlight text-[15px] uppercase tracking-[0.18em] text-[#f6f3ee]/45",
    formFieldLabel: "font-highlight text-[15px] uppercase tracking-[0.16em] text-[#f6f3ee]/60",
    formFieldInput:
      "h-12 rounded-2xl bg-white/[0.06] px-4 text-base text-[#f6f3ee] transition focus:bg-white/10",
    formFieldInputShowPasswordButton: "text-[#f6f3ee]/60",
    formFieldAction: "font-highlight text-[15px] uppercase tracking-[0.14em] text-[#b6c5a4]",
    formButtonPrimary:
      "h-12 rounded-full bg-[#f6f3ee] text-sm font-semibold text-[#151310] transition hover:bg-[#b6c5a4]",
    formButtonReset: "font-highlight text-[15px] uppercase tracking-[0.14em] text-[#b6c5a4]",
    footer: "bg-transparent",
    footerActionText: "text-sm text-[#f6f3ee]/60",
    footerActionLink: "text-sm font-medium text-[#b6c5a4] hover:text-[#f6f3ee]",
    identityPreviewText: "text-[#f6f3ee]",
    identityPreviewEditButton: "text-[#b6c5a4]",
    otpCodeFieldInput: "rounded-xl bg-white/[0.06] text-[#f6f3ee]",
    formResendCodeLink: "text-[#b6c5a4]",
    alertText: "text-sm text-[#f6f3ee]",
    alert: "rounded-2xl bg-white/[0.06]",
    badge: "bg-white/10 text-[#f6f3ee]",
  },
};

export const CLERK_LIGHT_APPEARANCE = {
  variables: { colorPrimary: "#667451", colorText: "#171914", colorTextSecondary: "rgba(23,25,20,0.55)", colorBackground: "#ffffff", colorInputBackground: "#f3f4ef", colorInputText: "#171914", colorDanger: "#b54732", borderRadius: "14px", fontFamily: "var(--font-body), Lato, Arial, sans-serif" },
  elements: {
    rootBox: "w-full", cardBox: "w-full shadow-none", card: "w-full border-0 bg-white p-0 shadow-none", header: "hidden", headerTitle: "hidden", headerSubtitle: "hidden",
    socialButtonsBlockButton: "h-12 rounded-full border border-black/10 bg-white text-sm font-semibold text-[#171914] shadow-none transition hover:bg-[#f3f4ef]", socialButtonsBlockButtonText: "font-semibold text-[#171914]",
    dividerLine: "bg-black/10", dividerText: "font-highlight text-[10px] uppercase tracking-[0.18em] text-black/35", formFieldLabel: "font-highlight text-[10px] uppercase tracking-[0.14em] text-black/55",
    formFieldInput: "h-12 rounded-[0.9rem] border border-black/[0.07] bg-[#f3f4ef] px-4 text-base text-[#171914] shadow-none transition focus:border-[#7d8b68] focus:bg-white focus:ring-2 focus:ring-[#7d8b68]/20",
    formFieldInputShowPasswordButton: "text-black/45", formFieldAction: "font-highlight text-[10px] uppercase tracking-[0.12em] text-[#667451]", formButtonPrimary: "h-12 rounded-full bg-[#20241c] text-sm font-semibold text-white shadow-none transition hover:bg-[#667451]",
    formButtonReset: "font-highlight text-[10px] uppercase tracking-[0.12em] text-[#667451]", footer: "bg-transparent", footerActionText: "text-sm text-black/45", footerActionLink: "text-sm font-semibold text-[#667451] hover:text-[#303a26]",
    identityPreviewText: "text-[#171914]", identityPreviewEditButton: "text-[#667451]", otpCodeFieldInput: "rounded-xl border border-black/10 bg-[#f3f4ef] text-[#171914]", formResendCodeLink: "text-[#667451]", alertText: "text-sm text-[#171914]", alert: "rounded-xl bg-[#f3f4ef]", badge: "bg-[#eef0e8] text-[#52603f]",
  },
};
