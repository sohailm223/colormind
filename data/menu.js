import { Wrench, Palette, Code, Database, Settings, Badge } from "lucide-react";

export const MENU = [
  {
    label: "Tools",
    type: "dropdown",
    items: [
      {
        title: "AI Color Generator",
        href: "#",
        desc: "Create palettes from images or prompts",
        icon: Palette   
      },
      {
        title: "Image Compressor",
        href: "#",
        desc: "Lossless compression for web images",
         icon: Wrench     
      },
      {
        title: "PNG → JPG",
        href: "#",
        desc: "Quick convert & download",
        icon: Code
      },
      {
        title: "WebP → JPG",
        href: "#",
        desc: "No quality loss conversions",
        icon: Database
      },
    ],
  },
  {
    label: "Image Optimizer",
    href: "/tools/image-optimizer",
    badge:"Hot"
  },
  {
    label: "Image Resizer",
    href: "/tools/image-resizer",
    badge:"Hot"
  },
  {
    label: "Password Generator",
    href: "/tools/password-generator",
  },
  {
    label: "Blog",
    href: "#",
  },
  // {
  //   label: "Resources",
  //   href: "#",
  // },
];
