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
      "Optimize JPG, PNG, and WebP images for faster websites while maintaining clean visual quality.",

    features: [
      {
        title: "Smart Image Compression",
        description:
          "Reduce image file size while preserving important visual detail and clarity.",
        icon: Sparkles,
      },
      {
        title: "Core Web Vitals Ready",
        description:
          "Ship lightweight images that improve page speed, LCP, and overall Core Web Vitals scores.",
        icon: Gauge,
      },
      {
        title: "Batch Optimization",
        description:
          "Optimize multiple images together instead of processing files individually.",
        icon: Images,
      },
      {
        title: "Optimized Downloads",
        description:
          "Export compressed images ready for websites, ecommerce stores, and CMS uploads.",
        icon: Download,
      },
      {
        title: "Lossless & Lossy Modes",
        description:
          "Choose lossless compression for pixel-perfect results or lossy for maximum file size savings.",
        icon: Settings2,
      },
      {
        title: "Metadata Stripping",
        description:
          "Remove unnecessary EXIF and metadata to shrink file size without affecting image quality.",
        icon: Trash2,
      },
      {
        title: "CMS & Ecommerce Ready",
        description:
          "Export optimized images built for WordPress, Shopify, and other CMS and store platforms.",
        icon: Store,
      },
      {
        title: "Retina & High-DPI Support",
        description:
          "Keep images sharp on retina and high-DPI displays without bloating file size.",
        icon: Smartphone,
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
      "Convert images between popular formats including PNG, JPG, WebP, AVIF, and GIF for web and digital use.",

    features: [
      {
        title: "Format Switch",
        description:
          "Convert between PNG, JPG, WebP, AVIF, and GIF image formats.",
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
      "Share files online through a clean file sharing experience designed for quick uploads and easy access.",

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
        title: "Multiple File Support",
        description:
          "Share multiple files together when a single file is not enough.",
        icon: Files,
      },
      {
        title: "Privacy Focused",
        description:
          "Keep file sharing simple with controlled access and privacy-focused handling.",
        icon: ShieldCheck,
      },
      {
        title: "Password Protected Links",
        description:
          "Add a password to shared links for an extra layer of file security.",
        icon: Lock,
      },
      {
        title: "Expiring Links",
        description:
          "Set links to automatically expire after a set time or download limit.",
        icon: Timer,
      },
      {
        title: "Large File Support",
        description:
          "Share large documents, videos, and archives without hitting restrictive size limits.",
        icon: HardDrive,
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
        title: "Passphrase Generation",
        description:
          "Create memorable, secure passphrases as an alternative to random strings.",
        icon: Type,
      },
      {
        title: "Exclude Ambiguous Characters",
        description:
          "Remove easily confused characters like 0, O, l, and 1 for easier manual entry.",
        icon: EyeOff,
      },
      {
        title: "Bulk Password Generation",
        description:
          "Generate multiple secure passwords at once for teams or multiple accounts.",
        icon: RefreshCw,
      },
    ],
  },
};