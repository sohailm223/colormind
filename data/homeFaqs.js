/* ------------------------------------------------------------------ *
 * Shared home-page FAQ copy.
 *
 * Read by three places, all from this one array so they cannot drift:
 * app/page.js emits it as the homepage's FAQPage JSON-LD, the homepage's
 * questions column renders it, and /faqs appends its own extra entries.
 *
 * Questions are phrased the way people search rather than the way a
 * company introduces itself. "How do I compress an image without losing
 * quality" is a query; "What is PixHolm.com" is not. Both kinds are here,
 * the product questions first because they are what actually gets typed.
 *
 * Every figure in the answers is the one the code enforces — 10 MB and 20
 * images for the optimizer, 24 MB for the converter, 5 GB per file and a
 * 512 MB ZIP for FileDrops, one to seven days of expiry. Nothing is
 * rounded up for effect.
 * ------------------------------------------------------------------ */

export const homeFaqs = [
  {
    category: "Images",
    question: "How do I compress an image without losing quality?",
    answer:
      "Open the image optimizer, drop your file in, and move the quality slider until the size and the sharpness balance the way you want. You compare the compressed result against the original side by side before downloading, so you can see exactly what the saving costs. It handles up to 20 images at once at 10 MB each, and exports PNG, JPG, WebP or AVIF.",
  },
  {
    category: "File sharing",
    question: "How do I share a large file without an account?",
    answer:
      "Use FileDrops. Upload the file, then send it whichever way suits the situation: copy the link, read out the six-digit key so the recipient can type it in themselves, or let them scan the QR code straight from a phone. Files can run to 5 GB each with a 10 GB ceiling per drop, and you can pull everything down as one ZIP up to 512 MB.",
  },
  {
    category: "Images",
    question: "How do I convert a PNG to JPG?",
    answer:
      "The image converter turns PNG, JPG, WebP, AVIF and GIF into one another, and accepts HEIC/HEIF inputs for conversion to those outputs — 30 conversion pairs in all. Choose the pair you need, drop in files up to 24 MB each, and download the converted set or take everything as a ZIP. Animated GIFs keep their animation, and transparency is flattened only where the target format cannot hold it.",
  },
  {
    category: "Privacy",
    question: "Is it safe to use an online password generator?",
    answer:
      "The generating happens entirely on your device: every password comes from the browser's own cryptographic random source, so nothing is requested from us and the tool works with the network switched off. If you choose to keep one in the Vault, it is encrypted with AES-256-GCM before it is stored, so what sits in the database is ciphertext — though saving is a server round trip by definition, and the tool never requires you to.",
  },
  {
    category: "File sharing",
    question: "How long do FileDrops links stay alive?",
    answer:
      "You choose at upload: one, five or seven days. When that window closes the link and the six-digit key both stop working automatically, and you can shorten the window or kill a drop early from the dashboard at any time.",
  },
  {
    category: "Privacy",
    question: "Are uploaded files private?",
    answer:
      "Most work happens in your browser — resizing, colour tools, code diffing and password generation never upload anything. Image compression and file conversion stream uploads to a short-lived private working directory for encoding; the output is streamed back and the working files are removed when the response finishes. FileDrops is the exception by design: it stores the file so someone else can collect it later, which is why drops expire and can be deleted early.",
  },
  {
    category: "General",
    question: "Do I need to create an account?",
    answer:
      "No. Every tool on the site runs without signing in. An account is only for keeping something between visits: your saved passwords, saved code comparisons, colour palettes, and the FileDrops dashboard where you manage the drops you have running.",
  },
  {
    category: "General",
    question: "Are the tools free, and are there limits?",
    answer:
      "All of them are free, with no daily cap and no paywall on the tools themselves. The limits that exist are technical rather than commercial — 10 MB per image in the optimizer, 24 MB in the converter, 5 GB per file in FileDrops — and they are stated on each tool before you upload anything.",
  },
  {
    category: "General",
    question: "Can I use these tools on a phone or tablet?",
    answer:
      "Yes. Every tool is built to work on a touch screen, and FileDrops is designed around it: the QR code exists so a phone can open a shared file by scanning rather than typing. Nothing requires a desktop browser.",
  },
  {
    category: "General",
    question: "What should I use first?",
    answer:
      "If you are preparing a website, start with the image optimizer and then the resizer. For design work, Palette Studio builds and exports palettes while the color name finder identifies a colour from a code, picker or screenshot. FileDrops handles getting the finished files to somebody else, and the password generator covers the account you are about to create.",
  },
];
