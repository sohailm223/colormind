const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.colormind.space";

export const SITE_URL = rawUrl
  .replace(/\/+$/, "")
  .replace(/^https:\/\/colormind\.space(?=\/|$)/, "https://www.colormind.space");

export const SITE_NAME = "ColorMind.space";

export const SITE_DESCRIPTION =
  "ColorMind.space is a creative toolkit for designers, developers, and creators. Generate palettes, name colours, check contrast, optimize images, convert assets, and share files.";

export const SITE_BRAND_NOTE =
  "ColorMind.space is an independent browser-based toolkit and is not affiliated with colormind.io.";

export const SITE_EMAIL = "info@colormind.space";

export const SITE_SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/colormindspace",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/colormindspace",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/colormindspace",
  },
];

export const SITE_AUTHOR = {
  name: "ColorMind Team",
  url: `${SITE_URL}/about`,
  email: SITE_EMAIL,
};
