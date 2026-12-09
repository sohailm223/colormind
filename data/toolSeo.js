export const TOOL_SEO = {
  tools: {
    slug: "tools",
    title: "Free Online Developer and Image Tools",
    intro:
      "PixHolm.com brings practical browser-based tools into one workspace for image optimization, resizing, conversion and downloading, colour and palette design, CSS gradients, code comparison, secure passwords, and temporary file sharing.",
    sections: [
      {
        heading: "Built for Daily Workflows",
        body: "Use focused tools for common website, content, ecommerce, and developer tasks without switching between complicated apps.",
      },
      {
        heading: "Image, Colour, Design, and Code Utilities",
        body: "Prepare image assets, explore colour palettes, build CSS gradients, compare code, generate strong passwords, and share temporary files from one browser-based toolkit.",
      },
      {
        heading: "Simple Browser Experience",
        body: "Each tool is designed to be quick to open, easy to understand, and useful for repeat production work.",
      },
      {
        heading: "More Tools Coming",
        body: "The tool directory is expanding with additional utilities for content formatting, design, gradients, and web workflows.",
      },
    ],
    faqs: [
      {
        question: "Are PixHolm tools free to use?",
        answer: "Yes. The live tools are designed as free online utilities for everyday web and content workflows.",
      },
      {
        question: "Which tools are currently available?",
        answer: "Live tools include image optimization, resizing, downloading and conversion; colour discovery and palette design; CSS gradients; code comparison; password generation; and FileDrops sharing.",
      },
      {
        question: "Do I need to install software?",
        answer: "No. Every tool runs in a normal browser tab at PixHolm.com, so there is nothing to install and no desktop app to keep updated.",
      },
      {
        question: "Who are these tools for?",
        answer: "They are useful for developers, designers, marketers, creators, ecommerce teams, and website owners.",
      },
    ],
  },
  "image-compressor": {
    slug: "image-compressor",
    title: "Compress Images to a Target File Size in KB",
    intro:
      "Compress JPG, PNG, and WebP images toward a specific file-size limit. Choose a preset such as 50KB, 100KB, 200KB, or 500KB, or enter a custom target, then compare the measured result before downloading.",
    sections: [
      {
        heading: "How Target-Size Compression Works",
        body: "Add one or more images, choose a target in KB, and select the output format. The compressor tests practical quality levels and, when necessary, smaller dimensions to find the largest result that fits the target. If the limit cannot be reached without going beyond those safeguards, it returns the smallest result it found and labels it clearly.",
      },
      {
        heading: "Choose 50KB, 100KB, 200KB, or 500KB",
        body: "A 50KB or 100KB target can suit strict application forms, profile images, and document portals. Targets around 200KB often work for CMS and marketplace uploads, while 500KB leaves more room for detailed website images. The right limit depends on the destination and the source image.",
      },
      {
        heading: "Balance Dimensions, Quality, and File Size",
        body: "Large pixel dimensions and fine detail require more bytes. The tool lowers encoding quality first and can reduce width and height in steps when quality changes alone are not enough. For exact pixel dimensions, resize the image before compressing it to a KB target.",
      },
      {
        heading: "JPG, PNG, and WebP for Forms and Websites",
        body: "Upload JPG, PNG, or WebP files up to 10 MB each and keep the source format or export to one of those three formats. JPG is practical for photos, while PNG or WebP can retain transparency. Use the measured output for online forms, job or school applications, CMS media libraries, marketplace listings, and website uploads.",
      },
    ],
    faqs: [
      {
        question: "Can I compress an image to 100KB?",
        answer: "Yes. Choose the 100 KB preset, add a JPG, PNG, or WebP image, and start compression. The result panel reports the actual file size and whether the target was reached.",
      },
      {
        question: "Will every image reach the exact target size?",
        answer: "No. File format, detail, transparency, and pixel dimensions affect what is achievable. The tool returns the best result it found and clearly reports when it could not reach the target within its quality and resizing limits.",
      },
      {
        question: "Which image formats are supported?",
        answer: "You can upload JPG, PNG, and WebP images up to 10 MB each. Keep the original format or choose JPG, PNG, or WebP for the downloaded result.",
      },
      {
        question: "How do dimensions and quality affect file size?",
        answer: "More pixels and fine image detail usually require more bytes. Lowering encoding quality can reduce the file first; reducing width and height can make a larger difference when the target is strict.",
      },
      {
        question: "Does JPG preserve a transparent background?",
        answer: "No. JPG does not support transparency, so transparent areas are flattened onto white. Choose PNG or WebP output when transparency must be retained.",
      },
      {
        question: "Can I compress several images at once?",
        answer: "Yes. Add multiple supported images, compress the batch with the same target settings, then download results individually or as a ZIP when at least two files finish.",
      },
    ],
  },
  "image-optimizer": {
    slug: "image-optimizer",
    title: "Optimize Images for Efficient Web Delivery",
    intro:
      "Prepare JPG, PNG, WebP, and AVIF images for efficient web delivery. Optimize up to 20 files at once, choose a quality level and output format, compare the original with the result, and download individual files or a ZIP without targeting an arbitrary KB value.",
    sections: [
      {
        heading: "Batch Optimization for JPG, PNG, WebP, and AVIF",
        body: "Add up to 20 supported images, with a 10 MB limit per file. Keep each source format or choose JPG, PNG, WebP, or AVIF output, then download results one at a time or together as a ZIP.",
      },
      {
        heading: "Quality Controls and Smaller-Result Safeguards",
        body: "Choose aggressive, balanced, or high-quality presets, or adjust quality from 50% to 95%. When keeping the source format, the optimizer can try WebP or JPG if they produce a smaller result, and it reports when no smaller file can be found instead of replacing the original with a larger one.",
      },
      {
        heading: "Local and Server-Assisted Processing",
        body: "Files below the processing threshold normally use browser canvas optimization. Larger files use the server optimizer by default, with local fallback if that request fails. Server processing uses format-aware encoders for JPEG, PNG, WebP, and AVIF; uploads are limited to 10 MB each.",
      },
      {
        heading: "Built for Website and CMS Assets",
        body: "Use the before-and-after preview and measured byte savings to prepare product photos, article images, landing-page graphics, and CMS uploads. Oversized images can optionally be reduced before optimization, while exact dimension work remains available in the Image Resizer.",
      },
    ],
    faqs: [
      {
        question: "What image formats can I optimize?",
        answer: "The optimizer accepts JPG, JPEG, PNG, WebP, and AVIF images up to 10 MB each. You can keep the source format or choose JPG, PNG, WebP, or AVIF output.",
      },
      {
        question: "Will optimization reduce image quality?",
        answer: "It can. JPG, WebP, AVIF, and palette-based PNG optimization may remove image detail to reduce file size. Use the quality controls and before-and-after preview to choose an acceptable balance.",
      },
      {
        question: "Can I optimize multiple images at once?",
        answer: "Yes. You can add up to 20 images, optimize the batch with shared settings, download files individually, or download completed results as a ZIP.",
      },
      {
        question: "Does image optimization happen in my browser?",
        answer: "Smaller files normally use browser canvas processing. Files at or above the configured threshold use the server optimizer by default, and the tool can fall back to local processing if the server request fails.",
      },
      {
        question: "Is this the same as compressing to an exact KB size?",
        answer: "No. Image Optimizer balances measured file-size reduction with your chosen quality and format. Use Image Compressor when a form or upload requires a target such as 100KB or 200KB.",
      },
      {
        question: "Does the optimizer change image dimensions?",
        answer: "It can offer to reduce images wider than 2000 pixels before optimization, but exact width, height, cropping, and aspect-ratio work belong in the Image Resizer.",
      },
    ],
  },
  "image-resizer": {
    slug: "image-resizer",
    title: "Resize Image Online for Web, Instagram, and Apps",
    intro:
      "Resize JPG, PNG, WebP, or AVIF images in batches for websites, ecommerce, ads, app screens, thumbnails, banners, and social posts. Set exact pixel dimensions or use 27 ready-made presets, control how each image fits the canvas, rename files, download a ZIP, or send resized assets to the Image Optimizer.",
    sections: [
      {
        heading: "How to Resize an Image Online",
        body: "Add one image or a batch, enter the width and height you need, then choose how each image should fit the output canvas. Preview the result, reposition it when necessary, and download an individual file or the complete batch as a ZIP.",
      },
      {
        heading: "Bulk Uploads and Batch Resize",
        body: "Drag and drop JPG, PNG, JPEG, WebP, or AVIF files, keep adding images to the same batch, remove individual files when needed, or reset the full workspace in one action.",
      },
      {
        heading: "Exact Pixel Sizes, Auto Height, and 27 Presets",
        body: "Set width and height from 16 to 6000 pixels, preserve the source proportions with auto height, lock a custom aspect ratio, or choose a preset for Instagram, YouTube, websites, product listings, app assets, and link previews.",
      },
      {
        heading: "Fit, Fill, Drag, Rotate, and Backgrounds",
        body: "Choose fit to keep the whole image visible or fill to cover the canvas and crop overflow at the edges. Drag the image inside the canvas, rotate it, adjust scale, and use a solid, transparent, or custom background.",
      },
      {
        heading: "Resize Without Stretching the Image",
        body: "Use auto height to calculate the matching height from the source image, or lock an aspect ratio before changing dimensions. Enlarging an image cannot recreate missing detail, so use dimensions close to the source when visual sharpness matters.",
      },
      {
        heading: "Export Formats and Optimizer Handoff",
        body: "Rename output files, download one resized image, export the full batch as a ZIP, or move resized images directly into the Image Optimizer. JPG, PNG, and WebP export work through the browser canvas; AVIF export is offered when the browser can encode it and otherwise falls back to WebP.",
      },
    ],
    faqs: [
      {
        question: "How do I resize an image online?",
        answer: "Choose or drop an image, enter the required width and height in pixels or select a preset, choose fit or fill, preview the result, and download the resized file. Processing happens in your browser.",
      },
      {
        question: "Can I resize multiple images at once?",
        answer: "Yes. Add several images to one batch, apply the same canvas dimensions and output format, adjust individual crops when needed, and download all results as a ZIP.",
      },
      {
        question: "Can I resize images for Instagram or a website?",
        answer: "Yes. Use exact width and height values or choose a ready-made preset for Instagram posts and stories, website heroes, banners, link previews, YouTube thumbnails, product images, and app assets.",
      },
      {
        question: "Can I resize an image to exact pixel dimensions?",
        answer: "Yes. Enter a width and height between 16 and 6000 pixels. Turn on auto height to preserve the source proportions, lock a custom aspect ratio, or use fixed dimensions when the destination requires them.",
      },
      {
        question: "How do I resize an image without stretching it?",
        answer: "Turn on auto height or lock the aspect ratio before changing the width or height. Fit keeps the complete image visible, while fill covers the canvas and may crop content at the edges instead of stretching it.",
      },
      {
        question: "Does resizing an image reduce its quality?",
        answer: "Reducing dimensions usually keeps the image looking sharp at its new size, but enlarging cannot add detail that is not present in the source. JPG and WebP use lossy encoding, while PNG is useful when transparency must be preserved.",
      },
      {
        question: "Can I add more images after uploading?",
        answer: "Yes. Choosing more files adds them to your current batch instead of replacing older images. You can remove files individually or use reset all.",
      },
      {
        question: "Can I choose the download format?",
        answer: "Yes. Export as JPG, PNG, or WebP. AVIF is also available when the browser supports AVIF canvas encoding; when it does not, the tool clearly switches that export to WebP.",
      },
      {
        question: "Can I rename resized files before downloading?",
        answer: "Yes. Click the file name on an image card to edit the output name before downloading that image or exporting the ZIP.",
      },
      {
        question: "Can I optimize images after resizing?",
        answer: "Yes. Use the optimize resized images action to send your resized batch into the Image Optimizer and reduce file size for faster pages.",
      },
      {
        question: "What is the best image size for a website?",
        answer: "The best size depends on the layout. Use only the dimensions your design needs to avoid oversized assets.",
      },
    ],
  },
  "image-downloader": {
    slug: "image-downloader",
    title: "Download Images From a Webpage URL",
    intro:
      "Download images from webpage URLs by scanning a public page, previewing discovered assets, selecting the files you need, and saving original image assets when available.",
    sections: [
      {
        heading: "Preview Before Download",
        body: "Scan a webpage and review discovered images before choosing what to save.",
      },
      {
        heading: "Bulk Image Downloader From URL",
        body: "Download one image, selected images, or a full group depending on your project needs.",
      },
      {
        heading: "Original Source Files",
        body: "The downloader aims to keep source image quality instead of recompressing files.",
      },
      {
        heading: "Respect Usage Rights",
        body: "Use downloaded images only when you own them, have permission, or they are licensed for your intended use.",
      },
    ],
    faqs: [
      {
        question: "Can this download images from any webpage?",
        answer: "It works with public webpages that allow images to be accessed. Some sites block automated requests or protected assets.",
      },
      {
        question: "Does it download private images?",
        answer: "No. The tool is intended for public webpages and accessible image URLs.",
      },
      {
        question: "Can I download selected images only?",
        answer: "Yes. You can select specific images from the scan results and download only those files.",
      },
      {
        question: "Are downloaded images free to use?",
        answer: "Not automatically. Always check ownership, copyright, and license terms before using images.",
      },
    ],
  },
  "password-generator": {
    slug: "password-generator",
    title: "Secure Random Password Generator With Custom Rules",
    intro:
      "Create secure random passwords with customizable length, numbers, symbols, uppercase letters, and lowercase letters for safer accounts, developers, and API users. Save generated passwords locally with a project name and optional username so you can reuse them later from the same browser.",
    sections: [
      {
        heading: "Password Generator With Custom Rules",
        body: "Adjust length and character types to match the requirements of different websites, apps, admin panels, and API accounts.",
      },
      {
        heading: "One-Click Copy",
        body: "Generate a password and copy it instantly, or save it in the browser-local vault with project and username details for future reference.",
      },
      {
        heading: "Preset Workflows",
        body: "Use presets for banking, email, Wi-Fi, developer, or social accounts to start with sensible settings.",
      },
      {
        heading: "Private Generation",
        body: "Passwords are generated in your browser. When you choose to save one, PixHolm Vault stores the encrypted record under your signed-in account.",
      },
    ],
    faqs: [
      {
        question: "How do I generate a secure password?",
        answer: "Choose a long random password, include uppercase letters, lowercase letters, numbers, and symbols when allowed, then store it in a password manager.",
      },
      {
        question: "Should I reuse generated passwords?",
        answer: "No. Use a different password for every important account to reduce risk if one account is compromised.",
      },
      {
        question: "Where should I store passwords?",
        answer: "You can save generated passwords locally in this browser with project and username details. For critical accounts, also keep credentials in a trusted password manager.",
      },
      {
        question: "Are passwords sent to a server?",
        answer: "No. Password generation happens locally in your browser. Saved Vault records require login and are encrypted before storage.",
      },
    ],
  },
  filedrops: {
    slug: "filedrops",
    title: "Free 5GB File Transfer With No Login and Expiring Links",
    intro:
      "Use FileDrops to send files up to 5 GB each, and up to 10 GB in a single drop, for free and without an account on either side. Create a private link that stops working after three downloads or when it expires in one, five or seven days, whichever comes first. Preview images, video, audio and PDFs before downloading, pull a whole drop down as a ZIP, watch download counts in the owner dashboard, and delete a drop together with its files when you are done.",
      introHtml:
    'Use <a href="/tools/filedrops">FileDrops</a>, built by <a href="/about">the PixHolm team</a>, to send files up to 5 GB each, and up to 10 GB in a single drop, for free and without an account on either side. Create a private link that stops working after three downloads or when it expires in one, five or seven days, whichever comes first. Preview images, video, audio and PDFs before downloading, pull a whole drop down as a ZIP, watch download counts in the owner dashboard, and delete a drop together with its files when you are done.',
     guideIntro:
    "FileDrops is a free way to hand someone a large file without either of you creating an account. Pick the files, choose how long the link should live, then share it by URL, by QR code, or by reading out a six-digit key. Uploads run in 4 MB parts, so a dropped connection costs you a few megabytes instead of the whole transfer.",


    sections: [
      {
        heading: "Free 5GB File Transfer",
        body: "FileDrops takes transfers up to 5 GB per file and up to 10 GB across a single drop, sent in resumable parts. That covers client assets, design exports, website files, videos, PDFs, ZIP archives, screenshots, and project handoffs without paid transfer friction.",
      },
      {
        heading: "No Login File Sharing",
        body: "Upload one or more files and generate a unique download page without creating an account. Recipients can open the private link and download files without signup, login, or extra onboarding.",
      },
      {
        heading: "Expiring Download Links, One to Seven Days",
        body: "Every FileDrops link expires: pick one, five or seven days when you upload, and a visible countdown tells uploaders and recipients exactly when a temporary file transfer stops being available.",
      },
      {
        heading: "Private Share Links for Clients and Teams",
        body: "Random share tokens help keep download links difficult to guess, so FileDrops works well for quick private file transfer, agency handoffs, support attachments, temporary client reviews, and team collaboration.",
      },
      {
        heading: "Owner Dashboard and Download Monitoring",
        body: "After uploading, your browser receives an owner token that lets you search recent drops, reopen old links, copy previous share URLs, monitor total download counts, and remove active uploads.",
      },
      {
        heading: "Preview Before Download",
        body: "Recipients can preview supported image, video, audio, and PDF files before downloading the full drop, while unsupported formats remain available as secure downloads.",
      },
      {
        heading: "Batch Downloads and ZIP Packaging",
        body: "Share one file or a batch of files. Multiple-file drops can be downloaded together as a ZIP archive, which is useful for client assets, reports, screenshots, and project handoffs.",
      },
      {
        heading: "Browser-Based Temporary Upload Workflow",
        body: "The FileDrops workspace keeps upload progress, selected files, generated links, recent uploads, and owner cleanup in one place, giving users a faster alternative to email attachments and messy file transfer threads.",
      },
    ],
   faqs: [
    {
      question: "Can I send large files for free?",
      answer:
        "Yes. FileDrops accepts uploads up to 5 GB per file, and up to 10 GB in a single drop, sent in 4 MB parts so a dropped connection resumes instead of starting over.",
    },
    {
      question: "Do I need to create an account or log in?",
      answer:
        "No. FileDrops is designed for no-login temporary file sharing. Upload files, generate a private expiring link, and share it with your recipient. Recipients do not need an account either.",
    },
    {
      question: "How long do FileDrops links last?",
      answer:
        "A FileDrops link expires one, five or seven days after upload, depending on what you picked, and it also stops after three downloads. Expired drops are removed when accessed.",
    },
    {
      question: "Can I share multiple files at once?",
      answer:
        "Yes. Upload multiple files in a single drop, up to 10 GB in total, and recipients can download them together as a ZIP archive up to 512 MB, or one by one when a drop is too large to bundle.",
    },
    {
      question: "Can I delete a shared file link?",
      answer:
        "Yes. The owner dashboard can delete any drop created from the same browser owner token, and deleting a drop removes its shared link and its files together.",
    },
    {
      question: "Can I see if someone downloaded my files?",
      answer:
        "Yes. The owner dashboard shows download counts for recent FileDrops so you can monitor whether a shared link has been used.",
    },
    {
      question: "Is FileDrops good for client file sharing?",
      answer:
        "Yes. It is built for temporary client handoffs, design reviews, support attachments, reports, screenshots, and private share links that do not need permanent hosting.",
    },
    {
      question: "Can I reopen or copy an old FileDrops link?",
      answer:
        "Yes. Click a recent upload in the owner dashboard to view its details, copy the share link, open the download page, or delete the drop.",
    },
    {
      question: "Which files can be previewed?",
      answer:
        "Images, video, audio, and PDF files can be previewed when the browser supports the format.",
    },
  ],
  },
  "code-diff-checker": {
    slug: "code-diff-checker",
    title: "Free Code Diff Checker and Code Reviewer",
    intro:
      "Compare original and changed code side by side, inspect added, removed, and modified lines, and save your last two comparisons locally in the browser.",
    sections: [
      {
        heading: "Local Code Comparison",
        body: "Paste code or upload files into the original and changed panels, then compare differences without sending code to a server.",
      },
      {
        heading: "Side-by-Side and Inline Diff",
        body: "Switch between side-by-side and inline views to inspect changes in the format that best fits your review workflow.",
      },
      {
        heading: "Recent Comparison History",
        body: "Guest users can automatically keep the last two successful comparisons in local browser storage for quick reopening.",
      },
      {
        heading: "Portable Review Output",
        body: "Export a patch or keep a local comparison snapshot so the review can continue without copying every changed line by hand.",
      },
    ],
    faqs: [
      {
        question: "Does the Code Diff Checker upload my code?",
        answer: "No. Basic comparison, file reading, and recent history work locally in your browser.",
      },
      {
        question: "How many comparisons are saved?",
        answer: "Guest users can save the latest two successful comparisons locally. Older comparisons are removed automatically.",
      },
      {
        question: "Can I compare uploaded code files?",
        answer: "Yes. Upload a file into either panel and the tool will read it locally, set the file name, and detect the language from the extension.",
      },
      {
        question: "Can I export the comparison?",
        answer: "Yes. Export the diff as a patch or save a local snapshot for later review.",
      },
    ],
  },
  colorlens: {
    slug: "colorlens",
    title: "Free Color Name Finder and Image Color Picker",
    intro:
      "Use PixHolm’s color name finder to pick a colour, enter a HEX value, or upload an image. Find the closest recognised color name, compare exact and nearest matches, read HEX, RGB, HSL and CMYK values, extract palettes, and check contrast.",
    sections: [
      {
        heading: "Real Colour Name Results",
        body: "The color name finder separates the exact picked colour from the closest recognised named reference and explains the match source and similarity.",
      },
      {
        heading: "Image Colour Picker",
        body: "Upload JPG, PNG, or WebP images, inspect pixels with an eyedropper-style workspace, and collect multiple colours from one image.",
      },
      {
        heading: "Palette Extraction and Export",
        body: "Extract dominant image palettes, generate complementary, analogous, triadic, monochromatic, and gradient palettes, then download CSS, JSON, CSV, or palette notes.",
      },
      {
        heading: "Accessibility Checks",
        body: "Check text and background contrast, see WCAG readability results, and get a black or white text recommendation.",
      },
    ],
    faqs: [
      {
        question: "Does the color name finder invent colour names?",
        answer: "No. It compares the picked colour against recognised named-colour libraries and clearly labels whether the result is exact or the closest match.",
      },
      {
        question: "Can I pick a colour from an image?",
        answer: "Yes. Upload an image, click a pixel, and the color name finder shows the picked colour codes and closest recognised name.",
      },
      {
        question: "Can I save palettes?",
        answer: "Yes. Saved palettes are stored locally in your browser with a name and project tag.",
      },
      {
        question: "Can I check colour accessibility?",
        answer: "Yes. The contrast checker reports WCAG pass or fail results for normal and large text.",
      },
    ],
  },
  "palette-studio": {
    slug: "palette-studio",
    title: "Free Palette Studio and Color Palette Generator",
    intro:
      "Generate shareable color palettes for websites, branding, UI systems, social graphics, and product launches with lock and reroll controls, WCAG contrast checks, and production-ready exports.",
    sections: [
      {
        heading: "Lock and Reroll Palette Generator",
        body: "Use Palette Studio like a fast creative workspace: lock the colours you love, press spacebar to reroll the rest, edit HEX values directly, and share the exact palette through the URL.",
      },
      {
        heading: "Built-In WCAG Contrast Checks",
        body: "Every adjacent colour pair is checked with real WCAG contrast math so designers and developers can spot accessible AA, AAA, large-text, and failing combinations before exporting.",
      },
      {
        heading: "CSS, Tailwind, and SCSS Export",
        body: "Copy CSS variables, Tailwind config colours, or SCSS variables instantly. You can also download the palette as JSON for handoff, documentation, or future tooling.",
      },
      {
        heading: "Shareable Palette URLs",
        body: "Palette links keep the selected colours in the query string, making it easy to share colour directions with clients, teammates, communities, and design-tool roundups.",
      },
    ],
    faqs: [
      {
        question: "How do I use Palette Studio?",
        answer: "Click Reroll or press the spacebar to generate new colours. Lock any swatch you want to keep, edit HEX values directly, then export the palette.",
      },
      {
        question: "Can I share a generated palette?",
        answer: "Yes. Palette Studio stores colours in the URL with a colors query parameter, so copying the page URL shares the same palette.",
      },
      {
        question: "Does Palette Studio check accessibility?",
        answer: "Yes. It calculates WCAG contrast ratios for adjacent palette pairs and labels AA, AAA, large-text, or failing contrast combinations.",
      },
      {
        question: "What export formats are supported?",
        answer: "You can copy CSS variables, Tailwind config colours, SCSS variables, or download the palette as JSON.",
      },
    ],
  },
  "gradient-generator": {
    slug: "gradient-generator",
    title: "Free CSS Gradient Generator for Web Backgrounds",
    intro:
      "Build a CSS gradient in a live preview, combine linear, radial, conic, and repeating layers, adjust colour stops and transparency, then copy production-ready code for your project.",
    sections: [
      {
        heading: "Create Linear, Radial, and Conic Gradients",
        body: "Choose a gradient type, set its direction or position, and tune each colour stop. Stack multiple layers to create soft light, depth, and richer backgrounds without an image file.",
      },
      {
        heading: "Design Transparent CSS Gradients",
        body: "Use transparent colour stops to fade an overlay into the background beneath it. Preview the result as you adjust colours, opacity, position, and layer order.",
      },
      {
        heading: "Start With a Preset or Build Your Own",
        body: "Browse Normal, Transparent, and Creative preset collections, then edit the colours and settings to make the gradient fit a hero, card, banner, button, or page background.",
      },
      {
        heading: "Animate Gradients When You Need Motion",
        body: "Keep a gradient still by default, or turn on animation to reveal controls for motion style, speed, and looping. The generated CSS respects reduced-motion preferences.",
      },
      {
        heading: "Copy CSS and Export Gradient Code",
        body: "Copy the generated CSS or export a project-friendly version for CSS, Tailwind, SCSS, HTML, or supported SVG combinations. The preview updates as you work, so you can check the result before using it.",
      },
    ],
    faqs: [
      {
        question: "What is a CSS gradient?",
        answer: "A CSS gradient blends two or more colours as a background image, so a design can use smooth colour transitions without loading a separate raster image.",
      },
      {
        question: "Which gradient types can I create?",
        answer: "The generator supports linear, radial, conic, and repeating gradient layers, which can be combined into a layered background.",
      },
      {
        question: "Can I make a gradient transparent?",
        answer: "Yes. Adjust a colour stop's opacity or choose a Transparent preset to fade a gradient over the background underneath it.",
      },
      {
        question: "Can I animate the gradient?",
        answer: "Yes. Turn on Animate to choose a motion style, speed, and loop behavior. Leave it off for a static gradient and simpler CSS.",
      },
      {
        question: "How do I copy a gradient into my website?",
        answer: "Adjust the live preview, open the code export, choose a format, and copy the generated CSS or other supported output into your project.",
      },
      {
        question: "Does the gradient generator upload my design?",
        answer: "No. Gradient editing and preview run in your browser; the tool does not upload your gradient settings to create the CSS.",
      },
    ],
  },
  "color-palette": {
    slug: "color-palette",
    title: "Color Palette Collections by Category",
    intro:
      "Browse curated color palettes by category for websites, branding, social media, interiors, seasonal campaigns, and visual inspiration.",
    sections: [
      {
        heading: "Category-Based Palette Discovery",
        body: "Explore new, popular, random, pastel, vintage, retro, neon, gold, light, dark, warm, cold, seasonal, and mood-based color palettes.",
      },
      {
        heading: "Fast Palette Copying",
        body: "Copy a full palette or CSS variable set instantly, then use the colours in landing pages, brand systems, social graphics, and client concepts.",
      },
      {
        heading: "Sanity-Managed Palettes",
        body: "Palette categories and palette entries are available as Sanity document types, so the collection can grow through Studio without code changes.",
      },
      {
        heading: "Collections for Real Projects",
        body: "Save liked palettes into a temporary collection while comparing options for websites, campaigns, interiors, wedding palettes, and social media designs.",
      },
    ],
    faqs: [
      {
        question: "Can palettes be managed from Sanity?",
        answer: "Yes. The tool includes Color Palette and Color Palette Category schema types for Sanity Studio.",
      },
      {
        question: "Can I copy palette colours?",
        answer: "Yes. Click a palette to copy all HEX colours, or use Copy CSS to copy CSS variables.",
      },
      {
        question: "Does the page work without Sanity content?",
        answer: "Yes. It ships with curated fallback palettes and automatically uses Sanity palettes when they are available.",
      },
      {
        question: "Can I browse palettes by category?",
        answer: "Yes. Use the category sidebar for new, popular, random, collection, style, mood, and seasonal palettes.",
      },
    ],
  },
};

export const getImageConverterSeo = (inputLabel, outputLabel, conversion) => ({
  slug: "image-converter",
  canonicalPath: `/tools/image-converter/${conversion}`,
  title: `${inputLabel} to ${outputLabel} Image Converter`,
  intro: `Convert image online workflows from ${inputLabel} to ${outputLabel} for web publishing, content workflows, ecommerce, blogs, and design projects.`,
  sections: [
    {
      heading: "Fast Image Conversion Online",
      body: `Upload images and convert them from ${inputLabel} to ${outputLabel} with a simple browser-based workflow, including PNG to WebP, JPG to PNG, and AVIF exports when supported.`,
    },
    {
      heading: "Web-Friendly Output",
      body: "Prepare images for websites, landing pages, CMS uploads, social previews, and product content.",
    },
    {
      heading: "Batch Processing",
      body: "Convert multiple images in one session and download converted files when processing is complete.",
    },
    {
      heading: "Preserve Practical Quality",
      body: "The converter focuses on useful output for modern web projects while keeping the process quick and clear.",
    },
  ],
  faqs: [
    {
      question: `How do I convert ${inputLabel} to ${outputLabel}?`,
      answer: `Upload your ${inputLabel} files, choose the conversion workflow, then download the generated ${outputLabel} images.`,
    },
    {
      question: "Can I convert multiple images at once?",
      answer: "Yes. You can upload multiple images and convert them together in a batch.",
    },
    {
      question: "Will transparency be preserved?",
      answer: "Transparency support depends on the output format. JPG does not support transparency, so transparent areas may be flattened.",
    },
    {
      question: "Which formats are supported?",
      answer: "The converter accepts HEIC and HEIF as inputs, and can export PNG, JPG, WebP, AVIF, or GIF. HEIC output is not available.",
    },
    {
      question: "Can I convert PNG to WebP online?",
      answer: "Yes. Use a PNG to WebP conversion workflow to prepare lighter web images for modern browsers.",
    },
  ],
});
