/* ------------------------------------------------------------------ *
 * Image conversion formats and the copy that goes with each pair.
 *
 * The five formats in CONVERSION_FORMATS are supported outputs. HEIC and
 * HEIF are accepted as inputs and are converted to one of those outputs. The
 * conversion pages and sitemap are generated from the same lists so routes
 * and guidance stay in sync.
 * ------------------------------------------------------------------ */

export const CONVERSION_FORMATS = ["png", "jpg", "webp", "avif", "gif"];
export const INPUT_FORMATS = [...CONVERSION_FORMATS, "heic", "heif"];

export const FORMAT_LABELS = {
  png: "PNG",
  jpg: "JPG",
  jpeg: "JPG",
  webp: "WebP",
  avif: "AVIF",
  gif: "GIF",
  heic: "HEIC",
  heif: "HEIF",
};

/** What each format is, and what it costs you. */
export const FORMAT_NOTES = {
  png: {
    kind: "Lossless",
    summary:
      "Lossless with full alpha, so screenshots, logos and anything with sharp edges come back pixel-for-pixel. The price is size.",
    transparency: "Full alpha channel",
    size: "Largest of the five for photographs",
    keepsAnimation: false,
  },
  jpg: {
    kind: "Lossy",
    summary:
      "The oldest lossy format here and still the smallest option for photographs at a given quality. It cannot store transparency.",
    transparency: "None — alpha is flattened onto white",
    size: "Smallest for photos",
    keepsAnimation: false,
  },
  webp: {
    kind: "Lossy or lossless",
    summary:
      "The modern default: roughly a quarter to a third smaller than JPG at the same visual quality, with transparency and animation supported.",
    transparency: "Full alpha channel",
    size: "25–35% smaller than JPG at equal quality",
    keepsAnimation: true,
  },
  avif: {
    kind: "Lossy or lossless",
    summary:
      "The newest of the set, built for photographs. Smallest files of all five, at the cost of slower encoding and patchier older-browser support.",
    transparency: "Full alpha channel",
    size: "30–50% smaller than JPG at equal quality",
    keepsAnimation: true,
  },
  gif: {
    kind: "Lossy palette",
    summary:
      "A 256-colour palette that is only worth keeping for short loops. Photographs usually get bigger when you convert to it.",
    transparency: "1-bit only",
    size: "Grows with photographic content",
    keepsAnimation: true,
  },
  heic: {
    kind: "HEVC input",
    summary:
      "HEIC is a high-efficiency photo format commonly used by iPhones. It is supported as an input and can be converted to PNG, JPG, WebP, AVIF or GIF.",
    transparency: "May include transparency",
    size: "Often smaller than JPEG at similar quality",
    keepsAnimation: false,
  },
  heif: {
    kind: "HEIF input",
    summary:
      "HEIF is a container for high-efficiency images. It is supported as an input and can be converted to PNG, JPG, WebP, AVIF or GIF.",
    transparency: "May include transparency",
    size: "Depends on the image codec and quality",
    keepsAnimation: false,
  },
};

export const normaliseFormat = (value) => {
  const format = String(value || "").toLowerCase().trim();
  if (format === "jpeg") return "jpg";
  return CONVERSION_FORMATS.includes(format) ? format : "";
};

export const normaliseInputFormat = (value) => {
  const format = String(value || "").toLowerCase().trim();
  if (format === "jpeg") return "jpg";
  return INPUT_FORMATS.includes(format) ? format : "";
};

/** Parse a `png-to-webp` style slug. Returns null for anything invalid. */
export const parseConversionSlug = (conversion) => {
  const [rawInput, rawOutput] = String(conversion || "").toLowerCase().split("-to-");
  const inputFormat = normaliseInputFormat(rawInput);
  const outputFormat = normaliseFormat(rawOutput);

  if (!inputFormat || !outputFormat || inputFormat === outputFormat) return null;

  return {
    conversion: `${inputFormat}-to-${outputFormat}`,
    inputFormat,
    outputFormat,
    inputLabel: FORMAT_LABELS[inputFormat],
    outputLabel: FORMAT_LABELS[outputFormat],
    input: FORMAT_NOTES[inputFormat],
    output: FORMAT_NOTES[outputFormat],
  };
};

/** All five-format pairs plus HEIC/HEIF input pages for each supported output. */
export const conversionSlugs = () => [
  ...CONVERSION_FORMATS.flatMap((inputFormat) =>
    CONVERSION_FORMATS.filter((outputFormat) => outputFormat !== inputFormat).map(
      (outputFormat) => ({ conversion: `${inputFormat}-to-${outputFormat}` }),
    ),
  ),
  ...["heic", "heif"].flatMap((inputFormat) =>
    CONVERSION_FORMATS.map((outputFormat) => ({
      conversion: `${inputFormat}-to-${outputFormat}`,
    })),
  ),
];

/** The other pairs sharing this input or output — used for internal links. */
export const siblingConversions = (inputFormat, outputFormat) => [
  ...CONVERSION_FORMATS.filter(
    (format) => format !== inputFormat && format !== outputFormat,
  ).map((format) => `${inputFormat}-to-${format}`),
  ...INPUT_FORMATS.filter(
    (format) => format !== inputFormat && format !== outputFormat,
  ).map((format) => `${format}-to-${outputFormat}`),
]
  .filter((pair) => pair !== `${inputFormat}-to-${outputFormat}`)
  .filter((pair, index, all) => all.indexOf(pair) === index)
  .slice(0, 6);

/** Highlights what the specific pair changes, in the order that matters. */
export const pairNotes = (inputFormat, outputFormat) => {
  const input = FORMAT_NOTES[inputFormat];
  const output = FORMAT_NOTES[outputFormat];
  const notes = [output.summary];

  if (input.transparency !== output.transparency) {
    notes.push(
      output.transparency.startsWith("None")
        ? `${FORMAT_LABELS[outputFormat]} has no alpha channel, so transparency is flattened onto white. If you need it kept, choose WebP, AVIF or PNG.`
        : `Transparency survives this one: ${FORMAT_LABELS[inputFormat]} stores ${input.transparency.toLowerCase()}, and ${FORMAT_LABELS[outputFormat]} keeps ${output.transparency.toLowerCase()}.`,
    );
  }

  if (input.keepsAnimation && !output.keepsAnimation) {
    notes.push(
      `Animated ${FORMAT_LABELS[inputFormat]} files will be reduced to a single frame — ${FORMAT_LABELS[outputFormat]} has no animation.`,
    );
  }

  notes.push(`Expected size: ${output.size.toLowerCase()}.`);

  return notes;
};

/** Three questions that differ per pair, so the pages are not duplicates. */
export const pairFaqs = (inputFormat, outputFormat) => {
  const input = FORMAT_LABELS[inputFormat];
  const output = FORMAT_LABELS[outputFormat];
  const outputNotes = FORMAT_NOTES[outputFormat];
  const faqs = [
    {
      question: `Is converting ${input} to ${output} lossy?`,
      answer:
        outputNotes.kind === "Lossy" || outputNotes.kind === "Lossy palette"
          ? `Yes. ${output} is a ${outputNotes.kind.toLowerCase()} format, so pixels are re-encoded. The converter defaults to quality 86, which holds detail well; raise it to 95+ for flat graphics.`
          : `No, ${output} can store the image without throwing detail away, so edges and text stay crisp. That also means the file is unlikely to shrink much — ${
              outputNotes.kind === "Lossless" ? "PNG often grows" : "WebP lossless trades size for exactness"
            }.`,
    },
    {
      question: `Does ${input} to ${output} keep transparency?`,
      answer: outputNotes.transparency.startsWith("None")
        ? `${output} cannot store an alpha channel, so transparent areas are filled with white. Convert to PNG, WebP or AVIF instead if the cut-out has to stay.`
        : `${output} stores ${outputNotes.transparency.toLowerCase()}, so transparent areas are preserved${
            FORMAT_NOTES[inputFormat].transparency.startsWith("None")
              ? ` — starting from ${input}, which has no alpha, the result is a normal full-frame image.`
              : "."
          }`,
    },
    {
      question: `How large can my ${input} files be?`,
      answer:
        "Up to 24 MB per image, and you can add several at once — the converter handles the batch and lets you download everything as a ZIP when it is done.",
    },
  ];

  return faqs;
};
