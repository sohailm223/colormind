// data/toolWorkflows.js

import {
  Sparkles,
  Gauge,
  Images,
  Download,
  Scaling,
  Ratio,
  Maximize2,
  ImageDown,
  Link2,
  FileImage,
  CloudUpload,
  Files,
  ShieldCheck,
  Clock3,
  GitCompare,
  Braces,
  Split,
  CheckCircle2,
  ArrowRightLeft,
  ImagePlus,
  Settings2,
  FileDown,
  KeyRound,
  SlidersHorizontal,
  Copy,
  Shuffle,
  QrCode,
  FileType2,
  Store,
  Trash2,
  Smartphone,
  LayoutGrid,
  Percent,
  Search,
  Filter,
  HardDrive,
  Layers,
  PlayCircle,
  MousePointerClick,
  Lock,
  Timer,
  Code2,
  ToggleLeft,
  Type,
  EyeOff,
  RefreshCw,
} from "lucide-react";

export const toolWorkflows = {
  imageOptimizer: {
    eyebrow: "Image Optimizer Features",
    title: "Smaller images. Faster pages. Sharp results.",
    description:
      "A free image compressor for JPG, PNG, WebP and AVIF. Shrink images for faster pages while keeping them sharp.",

    features: [
      {
        title: "Smart Image Compression",
        description:
          "Reduce image file size while preserving important visual detail and clarity.",
        icon: Sparkles,
      },
      {
          title: "Built for Core Web Vitals",
          description:
            "Lighter images mean a faster largest-contentful-paint on the pages they sit on.",
          icon: Gauge,
        },
      {
          title: "Batch of 20",
          description:
            "Queue up to 20 images at a time, 10 MB each, and let the worker pool run.",
          icon: Images,
        },
      {
        title: "Optimized Downloads",
        description:
          "Export compressed images ready for websites, ecommerce stores, and CMS uploads.",
        icon: Download,
      },
      {
          title: "Quality Control",
          description:
            "Set the compression level and watch the file size fall as you move it.",
          icon: SlidersHorizontal,
        },
      {
        title: "Metadata Stripping",
        description:
          "Remove unnecessary EXIF and metadata to shrink file size without affecting image quality.",
        icon: Trash2,
      },
      {
          title: "Four Output Formats",
          description:
            "Export to PNG, JPG, WebP or AVIF and pick the right one per job.",
          icon: FileImage,
        },
      {
          title: "Side-by-Side Compare",
          description:
            "See the compressed result next to the original before you download it.",
          icon: GitCompare,
        },
    ],
  },

  imageResizer: {
    eyebrow: "Image Resizer Features",
    title: "Precise image sizing without distortion.",
    description:
      "Resize images by width, height, or aspect ratio for websites, social media, ecommerce, and digital content.",

    features: [
      {
        title: "Custom Dimensions",
        description:
          "Resize images to exact pixel dimensions for banners, thumbnails, products, and web assets.",
        icon: Scaling,
      },
      {
        title: "Aspect Ratio Control",
        description:
          "Maintain the original image proportions while adjusting width or height.",
        icon: Ratio,
      },
      {
        title: "Flexible Image Sizes",
        description:
          "Create smaller or larger image dimensions based on your required output size.",
        icon: Maximize2,
      },
      {
        title: "Sharp, Distortion-Free Export",
        description:
          "Download resized images with clean dimensions and reliable visual sharpness.",
        icon: Download,
      },
      {
        title: "Social Media Presets",
        description:
          "Resize images to ready-made dimensions for Instagram, Facebook, YouTube, and LinkedIn.",
        icon: LayoutGrid,
      },
      {
        title: "Bulk Resize",
        description:
          "Resize an entire batch of images to the same dimensions in one pass.",
        icon: Images,
      },
      {
        title: "Percentage-Based Scaling",
        description:
          "Scale images up or down by percentage instead of setting exact pixel values.",
        icon: Percent,
      },
    ],
  },

  imageDownloader: {
    eyebrow: "Image Downloader Features",
    title: "Find and download web images faster.",
    description:
      "Extract and download images from web pages with a simple image downloader built for quick asset collection.",

    features: [
      {
        title: "URL Image Detection",
        description:
          "Detect available images from a webpage URL without manually saving them one by one.",
        icon: Link2,
      },
      {
        title: "Image Preview",
        description:
          "Preview detected website images before choosing the files you want to download.",
        icon: FileImage,
      },
      {
        title: "Multiple Image Selection",
        description:
          "Select multiple website images and prepare them for download together.",
        icon: Images,
      },
      {
        title: "Quick Image Download",
        description:
          "Download selected images directly for design, content, research, or asset management.",
        icon: ImageDown,
      },
      {
        title: "Full-Site Image Scan",
        description:
          "Scan an entire webpage for embedded images instead of searching manually.",
        icon: Search,
      },
      {
        title: "Original Resolution Downloads",
        description:
          "Save images at their original resolution without unwanted recompression.",
        icon: HardDrive,
      },
      {
        title: "Filter by File Type",
        description:
          "Narrow results by JPG, PNG, WebP, or GIF before downloading.",
        icon: Filter,
      },
    ],
  },

  imageConverter: {
    eyebrow: "Image Converter Features",
    title: "Flexible image formats for every workflow.",
    description:
      "Convert HEIC and HEIF inputs, plus common image formats, to PNG, JPG, WebP, AVIF, or GIF for web and digital use.",

    features: [
      {
        title: "Format Switch",
        description:
          "Convert HEIC/HEIF inputs to PNG, JPG, WebP, AVIF, or GIF image formats.",
        icon: ArrowRightLeft,
      },
      {
        title: "Batch Conversion",
        description:
          "Convert multiple images together for faster bulk image processing.",
        icon: ImagePlus,
      },
      {
        title: "Modern Format Support",
        description:
          "Convert to AVIF and WebP for smaller file sizes on modern browsers.",
        icon: FileType2,
      },
      {
        title: "ZIP Export",
        description:
          "Download converted image batches together in one convenient ZIP file.",
        icon: FileDown,
      },
      {
        title: "Transparency Preservation",
        description:
          "Keep transparent backgrounds intact when converting to and from PNG or WebP.",
        icon: Layers,
      },
      {
        title: "Animated GIF Support",
        description:
          "Convert animated GIFs while preserving frame timing and motion.",
        icon: PlayCircle,
      },
      {
        title: "Drag & Drop Upload",
        description:
          "Add images for conversion instantly with a simple drag-and-drop interface.",
        icon: MousePointerClick,
      },
    ],
  },

  fileSharing: {
    eyebrow: "File Sharing Features",
    title: "Simple file sharing without the clutter.",
    description:
      "Free file sharing with expiring links — send a link, read out a six-digit key, or let the other side scan a QR code.",

    features: [
      {
        title: "Quick File Upload",
        description:
          "Upload documents, images, archives, and other files from one simple interface.",
        icon: CloudUpload,
      },
      {
        title: "Shareable File Links",
        description:
          "Create an easy-to-share link for uploaded files without complicated workflows.",
        icon: Link2,
      },
      {
          title: "5 GB Per File",
          description:
            "Send files far past the usual mail limits, with a 10 GB ceiling per drop.",
          icon: Files,
        },
      {
          title: "Six-Digit Receive Key",
          description:
            "Skip the link entirely — read the six digits out loud and the recipient types them in to pull the files down.",
          icon: KeyRound,
        },
      {
          title: "Download All as ZIP",
          description:
            "Grab every file in a drop as one archive, up to 512 MB.",
          icon: FileDown,
        },
      {
        title: "Expiring Links",
        description:
          "Set links to automatically expire after a set time or download limit.",
        icon: Timer,
      },
      {
          title: "Scan-to-Open QR Code",
          description:
            "Every drop carries a QR code that opens the download straight on a phone, so nothing has to be typed or pasted.",
          icon: QrCode,
        },
      {
        title: "Drag & Drop Upload",
        description:
          "Upload files instantly with a fast, simple drag-and-drop interface.",
        icon: MousePointerClick,
      },
    ],
  },

  codeDiffChecker: {
    eyebrow: "Code Diff Checker Features",
    title: "See exactly what changed in your code.",
    description:
      "Compare code, text, and development files side by side with a clear online code diff checker.",

    features: [
      {
        title: "Side-by-Side Comparison",
        description:
          "Compare two versions of code or text in a clean side-by-side diff view.",
        icon: Split,
      },
      {
        title: "Changed Line Detection",
        description:
          "Quickly identify added, removed, and modified lines between two versions.",
        icon: GitCompare,
      },
      {
        title: "Developer-Friendly View",
        description:
          "Review code differences clearly without manually searching through large blocks of text.",
        icon: Braces,
      },
      {
        title: "Clear Difference Highlighting",
        description:
          "Focus on meaningful changes with an easy-to-read comparison result.",
        icon: CheckCircle2,
      },
      {
        title: "Multiple Language Support",
        description:
          "Compare JavaScript, Python, JSON, HTML, CSS, and other code and text formats.",
        icon: Code2,
      },
      {
        title: "Inline & Split View Toggle",
        description:
          "Switch between inline and split diff views depending on how you like to review changes.",
        icon: ToggleLeft,
      },
      {
        title: "Ignore Whitespace Option",
        description:
          "Skip whitespace-only changes to focus on meaningful code differences.",
        icon: SlidersHorizontal,
      },
    ],
  },

  gradientGenerator: {
    eyebrow: "CSS Gradient Generator Features",
    title: "CSS backgrounds with a little more character.",
    description:
      "Build polished linear, radial, conic and repeating gradients, then copy production-ready code without leaving the browser.",
    features: [
      {
        title: "Three preset moods",
        description:
          "Start with a normal, transparent or creative gradient and shape it to fit the page.",
        icon: Sparkles,
      },
      {
        title: "Layered compositions",
        description:
          "Stack gradients, tune opacity and blend modes, and build richer backgrounds than a single colour sweep.",
        icon: Layers,
      },
      {
        title: "Fine-tune every stop",
        description:
          "Adjust colours, stop positions, angles and gradient centres in the live editor.",
        icon: SlidersHorizontal,
      },
      {
        title: "Optional animation",
        description:
          "Switch motion on when the design needs it, then preview and adjust the result.",
        icon: PlayCircle,
      },
      {
        title: "Useful export formats",
        description:
          "Copy CSS or export Tailwind, SCSS, SVG and a standalone HTML version.",
        icon: Code2,
      },
      {
        title: "Preview while you work",
        description:
          "See the full gradient surface update as colours, layers and settings change.",
        icon: CheckCircle2,
      },
    ],
  },

  passwordGenerator: {
    eyebrow: "Password Generator Features",
    title: "Strong passwords built around your rules.",
    description:
      "Generate secure random passwords with customizable length, characters, symbols, and complexity settings.",

    features: [
      {
        title: "Strong Random Passwords",
        description:
          "Generate unpredictable passwords designed to improve account security.",
        icon: KeyRound,
      },
      {
        title: "Custom Password Length",
        description:
          "Choose the password length based on your security requirements.",
        icon: SlidersHorizontal,
      },
      {
        title: "Character Controls",
        description:
          "Include uppercase letters, lowercase letters, numbers, and special characters.",
        icon: Shuffle,
      },
      {
        title: "One-Click Copy",
        description:
          "Copy your generated password instantly and use it wherever you need.",
        icon: Copy,
      },
      {
          title: "Password Strength Meter",
          description:
            "Watch entropy and strength update as you change the length and character set.",
          icon: Gauge,
        },
      {
          title: "Cryptographic Randomness",
          description:
            "Every password comes from the browser's own secure random source, never a pattern.",
          icon: Shuffle,
        },
      {
          title: "Save to Your Vault",
          description:
            "Keep a password, with its site and notes, and reach it again from any device.",
          icon: KeyRound,
        },
    ],
  },
};