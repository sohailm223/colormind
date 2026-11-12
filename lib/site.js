const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pixholm.com";

export const SITE_URL = rawUrl
  .replace(/\/+$/, "")
  .replace(/^https:\/\/www\.pixholm\.com(?=\/|$)/, "https://pixholm.com");

export const SITE_NAME = "PixHolm";

export const SITE_DESCRIPTION =
  "Optimize, resize and convert images online, create accessible color palettes and CSS gradients, compare code, and share files securely with free browser tools.";

export const SITE_BRAND_NOTE =
  "PixHolm is an independent browser-based creative and developer toolkit.";

export const SITE_EMAIL = "info@pixholm.com";

export const SITE_SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/pixholm",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/pixholm",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/pixholm",
  },
];

export const SITE_AUTHOR = {
  name: "PixHolm Team",
  url: `${SITE_URL}/about`,
  email: SITE_EMAIL,
};
