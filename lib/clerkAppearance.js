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
