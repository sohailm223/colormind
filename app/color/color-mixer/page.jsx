import ColorMixer from "@/components/ColorMixer";
import { SITE_URL, serializeJsonLd } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color/color-mixer`;
const title = "Color Mixer – Mix Multiple Colors by Percentage | PixHolm";
const description = "Mix two or more colors online with adjustable percentages. Compare paint-style RYB, RGB, HSL and OKLab mixing, then copy HEX, RGB, HSL and CSS values.";
const ogImage = getToolOgImage("colorlens", "PixHolm Color Mixer");

export const metadata = {
  title,
  description,
  keywords: ["color mixer", "mix colors online", "mix colors by percentage", "multi color mixer", "paint color mixer", "color mixing calculator"],
  alternates: { canonical: canonicalUrl },
  openGraph: { title, description, url: canonicalUrl, images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

const faqs = [
  ["How many colors can I mix?", "You can mix between two and ten colors. Each color can be added, removed, duplicated, reordered or assigned its own percentage."],
  ["Why do RYB, RGB, HSL and OKLab produce different results?", "Each model represents color differently. RYB approximates traditional paint, RGB combines digital channels, HSL interpolates hue and lightness, and OKLab aims for perceptually smoother changes."],
  ["Do the percentages need to total 100%?", "The mixer normalizes contributions automatically. Changing one unlocked percentage adjusts the other unlocked colors so the total remains 100%."],
  ["Is the RYB result an exact paint recipe?", "No. It is a mathematical approximation. Real paint results vary with pigment, brand, opacity, medium, surface and lighting."],
];

export default function ColorMixerPage() {
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${canonicalUrl}#faq`, mainEntity: faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  return <><ColorMixer/><section className="bg-white px-4 py-16 sm:px-6 lg:px-8"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}}/><div className="mx-auto max-w-4xl"><h2 className="font-heading text-4xl text-slate-950">How multi-color mixing works</h2><p className="mt-5 text-base leading-8 text-slate-600">Every input contributes according to its normalized percentage. The selected model determines how those contributions are combined, which is why the same recipe can look different in paint-style, screen and perceptual modes.</p><div className="mt-10 grid gap-4 md:grid-cols-2"><Info title="Percentage and equal mixing">Use precise percentages for a repeatable recipe, or distribute every input equally with one action. Lock colors when their contribution must remain unchanged.</Info><Info title="Paint and digital results">RYB is useful for exploring traditional color relationships, while RGB describes digital channels. HSL and OKLab provide alternative interpolation for design work.</Info><Info title="Connected PixHolm workflow">Open the closest named color, continue in Palette Studio, check contrast, save the palette or export the exact recipe as CSS and JSON.</Info><Info title="Private browser workflow">Mixing, history and local palette saving run in your browser. Sharing works by encoding colors, ratios and the selected model in the URL.</Info></div><h2 className="mt-16 font-heading text-4xl">Frequently asked questions</h2><div className="mt-6 divide-y divide-slate-200">{faqs.map(([q,a])=><details key={q} className="py-5"><summary className="cursor-pointer font-semibold text-slate-950">{q}</summary><p className="mt-3 leading-7 text-slate-600">{a}</p></details>)}</div></div></section></>;
}

function Info({title,children}) { return <article className="rounded-2xl border border-slate-200 p-6"><h3 className="font-heading text-2xl">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{children}</p></article>; }
