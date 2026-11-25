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

/* Editorial copy for the conversion pages with observed Search Console demand.
 * Keep this close to the format facts so visible copy, metadata, and FAQ schema
 * always describe the behaviour of the actual converter. */
export const PRIORITY_CONVERSION_CONTENT = {
  "gif-to-jpg": {
    title: "GIF to JPG Converter – Convert GIF Images to JPG Online | PixHolm",
    description: "Convert GIF images to JPG online for free. Upload one or more GIF files, choose a quality setting, and download shareable JPG images without signup.",
    introduction: "Turn a GIF into a lightweight JPG when you need a still image for an email, document, CMS, or photo library. Animated GIFs are exported as their first frame because JPG does not support animation.",
    why: "JPG is widely accepted by websites, email tools, and document editors. It is a practical output for a photographic still, but it cannot keep GIF animation or transparency.",
    useCases: "Use it to save a cover frame from a short animation, prepare a GIF still for a blog, or share an image where JPG is required.",
    faqs: [
      { question: "How do I convert GIF to JPG online?", answer: "Upload GIF files on this page and select Convert All to JPG. When each file finishes, download it individually or download the completed batch." },
      { question: "Can I convert multiple GIF files to JPG?", answer: "Yes. Add several GIF files in one batch. Each file is converted separately and completed files can be downloaded together." },
      { question: "Does GIF to JPG preserve animation?", answer: "No. JPG is a still-image format, so an animated GIF is converted to a single frame." },
      { question: "Does JPG support transparency?", answer: "No. Transparent GIF areas are flattened onto white in the JPG output." },
      { question: "Is the GIF to JPG converter free?", answer: "Yes. The converter is free to use and does not require an account." },
    ],
  },
  "heic-to-png": {
    title: "HEIC to PNG Converter – Convert HEIC Images to PNG Online | PixHolm",
    description: "Convert HEIC images to PNG online for free. Turn iPhone photos into widely compatible PNG files with batch uploads and direct downloads.",
    introduction: "Convert an iPhone HEIC photo into a PNG when an app, editor, or website does not accept HEIC. PNG is widely supported and keeps sharp edges and any transparency available in the source.",
    why: "HEIC is efficient for modern devices, while PNG opens reliably in more editors and web workflows. PNG preserves image data well, though photo files can be larger than HEIC.",
    useCases: "Use it for iPhone photos needed in an editor that does not read HEIC, high-quality screenshots, or image assets that need a broadly supported format.",
    faqs: [
      { question: "How can I convert HEIC to PNG?", answer: "Add HEIC photos to this page, then use the preselected PNG output and start the conversion. Download each finished PNG or the batch." },
      { question: "Can I convert iPhone photos to PNG?", answer: "Yes. HEIC is commonly used by iPhones, and this converter accepts HEIC input for PNG output." },
      { question: "Does PNG preserve image quality?", answer: "PNG uses lossless compression, so it preserves sharp detail. A PNG photo may be larger than the original HEIC file." },
      { question: "Can I convert multiple HEIC files at once?", answer: "Yes. Add multiple HEIC images and download the completed results individually or as a batch." },
      { question: "Are HEIC uploads stored permanently?", answer: "No. Files are processed for conversion and the temporary working files are removed after the download response completes." },
    ],
  },
  "gif-to-avif": {
    title: "GIF to AVIF Converter – Convert GIF to AVIF Online | PixHolm",
    description: "Convert GIF files to AVIF online for free. Keep transparency where available, reduce image weight for modern browsers, and download the converted AVIF files.",
    introduction: "Convert a GIF to AVIF for a modern image format that can keep transparency and can produce smaller files for compatible browsers. Animated GIFs remain animated when the source and output can be encoded as animation.",
    why: "AVIF is designed for efficient modern image delivery. It can be a better fit than GIF for web assets, but encoding takes more work and older software may not open it.",
    useCases: "Use it for modern website assets, lightweight animated graphics, or image delivery where your audience uses current browsers.",
    faqs: [
      { question: "What are the benefits of converting GIF to AVIF?", answer: "AVIF can preserve transparency and often uses fewer bytes for modern web delivery than older image formats." },
      { question: "Does AVIF support animation?", answer: "Yes. This converter preserves animation for animated GIF input when producing AVIF output." },
      { question: "Can AVIF reduce file size?", answer: "Often, especially for photographic or complex imagery, though the result depends on the source frames, dimensions, and quality setting." },
      { question: "How do I download converted AVIF files?", answer: "After conversion completes, use the download action for one file or download all completed results as a ZIP." },
      { question: "Is GIF to AVIF conversion free?", answer: "Yes. You can convert supported GIF files without creating an account." },
    ],
  },
  "gif-to-webp": {
    title: "GIF to WebP Converter – Convert GIF to WebP Online | PixHolm",
    description: "Convert GIF files to WebP online for free. Create modern WebP images with transparency support, batch uploads, quality controls, and direct downloads.",
    introduction: "Convert GIF files to WebP when you need a modern web format with transparency support. Animated GIFs can remain animated in WebP output, depending on the source file.",
    why: "WebP supports both transparency and animation, making it a useful web replacement for many GIFs. It is supported by modern browsers and can be more efficient for many images.",
    useCases: "Use it for animated website graphics, product demos, lightweight social embeds, and web assets that need transparent pixels.",
    faqs: [
      { question: "Why convert GIF to WebP?", answer: "WebP supports transparency and animation in a modern web format, which can make it a useful delivery format for GIF-style assets." },
      { question: "Does WebP support animated images?", answer: "Yes. Animated GIF input can be encoded as animated WebP by this converter." },
      { question: "Is WebP better than GIF?", answer: "For many web uses, WebP offers more colour depth and alpha transparency. Choose based on the browsers and software your audience needs to support." },
      { question: "Can I convert multiple GIF files to WebP?", answer: "Yes. Add multiple GIF files and convert the batch to WebP." },
      { question: "Can WebP keep transparent pixels?", answer: "Yes. WebP supports a full alpha channel, so transparency is retained when it exists in the GIF source." },
    ],
  },
  "avif-to-png": {
    title: "AVIF to PNG Converter – Convert AVIF Images to PNG Online | PixHolm",
    description: "Convert AVIF images to PNG online for free. Create lossless, widely compatible PNG files with batch conversion and direct downloads.",
    introduction: "Convert AVIF images to PNG when you need a file that opens in a wider range of design tools, legacy apps, or publishing workflows. PNG keeps sharp detail and transparency but may increase the file size.",
    why: "AVIF is efficient for modern delivery, while PNG is a dependable interchange format for editing, screenshots, and workflows that require lossless output.",
    useCases: "Use it when a design tool cannot import AVIF, when you need a lossless asset for editing, or when a platform specifically asks for PNG.",
    faqs: [
      { question: "Why convert AVIF to PNG?", answer: "PNG is widely accepted by editors and publishing tools that may not support AVIF yet." },
      { question: "Does PNG preserve transparency?", answer: "Yes. PNG supports a full alpha channel, so transparent pixels in an AVIF source are retained." },
      { question: "Can I convert AVIF images in my browser?", answer: "You can add AVIF files through this page and run the conversion from the browser interface. The conversion service returns the PNG file for download." },
      { question: "Does converting AVIF to PNG increase file size?", answer: "It often can. PNG is lossless and AVIF is designed for efficient compression, so a PNG result may use more bytes." },
      { question: "Can I convert several AVIF files at once?", answer: "Yes. Add multiple AVIF files, then download completed PNG files one at a time or as a batch." },
    ],
  },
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
  const priorityContent = PRIORITY_CONVERSION_CONTENT[`${inputFormat}-to-${outputFormat}`];
  if (priorityContent) return priorityContent.faqs;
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
