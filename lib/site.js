const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://colormind.space";

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE_NAME = "ColorMind.space";

export const SITE_DESCRIPTION =
  "ColorMind.space is an AI-powered toolkit for designers, developers, and creators. Optimize images, resize assets, generate secure passwords, and streamline creative workflows.";

export const SITE_EMAIL = "hello@colormind.space";

export const SITE_AUTHOR = {
  name: "Sohail",
  url: `${SITE_URL}/about`,
  email: SITE_EMAIL,
};
