const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://colormind.space";

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE_NAME = "ColorMind.space";

export const SITE_DESCRIPTION =
  "ColorMind.space is a developer toolkit for designers, developers, and creators. Optimize images, resize assets, generate secure passwords, and streamline creative workflows.";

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
];

export const SITE_AUTHOR = {
  name: "Sohail",
  url: `${SITE_URL}/about`,
  email: SITE_EMAIL,
};
