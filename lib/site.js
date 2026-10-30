const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixholm.com";

export const SITE_URL = rawUrl
  .replace(/\/+$/, "")
  .replace(/^https:\/\/pixholm\.com(?=\/|$)/, "https://www.pixholm.com");

export const SITE_NAME = "PixHolm.com";

export const SITE_DESCRIPTION =
  "Free browser tools to compress and convert HEIC/HEIF images, resize images, download public images, make palettes and gradients, compare code, and share files.";

export const SITE_BRAND_NOTE =
  "PixHolm.com is an independent browser-based toolkit.";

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
