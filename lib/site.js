
const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://pixholm.com";

const parsedUrl = new URL(rawUrl);

export const SITE_URL = `https://pixholm.com`;

export const SITE_NAME = "PixHolm";

export const SITE_DESCRIPTION =
  "Compress, resize, and convert images, generate CSS gradients, build WCAG color palettes, and send 5GB files free in your browser. No account required.";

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

export const serializeJsonLd = (data) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
