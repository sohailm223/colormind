import { Crop, ImageIcon, KeyRound, Palette, Wand2 } from "lucide-react";

export const MENU = [
  // {
  //   label: "Tools",
  //   type: "dropdown",
  //   items: [
  //     {
  //       title: "Image Optimizer",
  //       href: "/tools/image-optimizer",
  //       desc: "Compress images without visible quality loss",
  //       icon: ImageIcon,
  //     },
  //     {
  //       title: "Image Resizer",
  //       href: "/tools/image-resizer",
  //       desc: "Resize and crop images with precise dimensions",
  //       icon: Crop,
  //     },
  //     {
  //       title: "Password Generator",
  //       href: "/tools/password-generator",
  //       desc: "Create strong random passwords in one click",
  //       icon: KeyRound,
  //     },
  //     {
  //       title: "Browse All Tools",
  //       href: "/tools",
  //       desc: "See live tools and upcoming releases",
  //       icon: Wand2,
  //     },
  //     {
  //       title: "Color Tools (Soon)",
  //       href: "/tools",
  //       desc: "Palette and gradient tools are on the roadmap",
  //       icon: Palette,
  //     },
  //   ],
  // },
  {
    label: "All Tools",
    href: "/tools",
  },
  {
    label: "Image Optimizer",
    href: "/tools/image-optimizer",
    badge: "Hot",
  },
  {
    label: "Image Resizer",
    href: "/tools/image-resizer",
    badge: "Hot",
  },
  {
    label: "Blog",
    href: "/blog",
  },
  {
    label: "Password Generator",
    href: "/tools/password-generator",
  },
];
