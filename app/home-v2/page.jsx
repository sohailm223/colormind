import { LIVE_TOOLS } from "@/data/tools";
import { getTipCategoryHref, proTipsByCategory } from "@/data/homeProTips";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import EditorialCover from "@/components/home-v2/EditorialCover";

/* ------------------------------------------------------------------ *
 * The Second Edition homepage (Home V2).
 *
 * Additive by design: the live homepage at `/` is untouched and still the
 * canonical front page. This route is a private preview — self-canonical,
 * noindex, and deliberately absent from sitemap.js. To promote it later:
 * add it to the sitemap, flip `robots` below to index, and repoint `/`.
 *
 * Deliberately static: no CMS reads, so the cover can never be blocked by a
 * Sanity outage. Copy is intentionally minimal; the page is the artefact.
 *
 * The pro-tips index is derived here, on the server, so only three tips per
 * discipline reach the client bundle (the full set is 80 tips long).
 * ------------------------------------------------------------------ */

export const metadata = {
  title: {
    absolute: "ColorMind — The Second Edition (Home V2)",
  },
  description:
    "A preview of the next ColorMind.space home page: ten free browser tools for image, colour, security and developer work, typeset as a printer's proof you can re-ink.",
  alternates: {
    canonical: "/home-v2",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  openGraph: {
    title: "ColorMind — The Second Edition",
    description:
      "An editorial cover for ten free browser tools: image optimiser, resizer, converter, palette studio, colorlens, password generator, FileDrops and more.",
    url: "/home-v2",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind.space second edition" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ColorMind — The Second Edition",
    description: "A preview of the next ColorMind.space home page.",
    images: ["/og-main.png"],
  },
};

/* The pro-tips block reprints the front page's own notes (data/homeProTips.js)
   under a discipline plate. Counts come from the full pro-tips library so the
   numbers on the label match the knowledge base they link to. */
const DISCIPLINE_IMAGES = {
  "Next.js": "/7.webp",
  React: "/4.webp",
  CSS: "/2.webp",
  WordPress: "/6.webp",
  Performance: "/1.webp",
  HTML: "/3.webp",
};

const tipCategories = Object.entries(proTipsByCategory).map(([name, tips]) => {
  const href = getTipCategoryHref(name);
  const slug = href.replace("/pro-tips/", "");
  return {
    name,
    slug,
    href,
    count: getProTipsForCategory(slug).length,
    summary: proTipCategories.find((category) => category.slug === slug)?.summary || "",
    image: DISCIPLINE_IMAGES[name] || "/1.webp",
    tips: tips.map(({ title, level, description, code }) => ({
      title,
      level,
      description,
      code: code || null,
    })),
  };
});

export default function HomeV2Page() {
  return <EditorialCover tools={LIVE_TOOLS} tipCategories={tipCategories} />;
}
