// data/megaMenuConfig.js
// ─── MEGA MENU CONFIGURATION ──────────────────────────────────────────────────
// Edit this file to customize menu items without touching component code
// ─────────────────────────────────────────────────────────────────────────────

export const megaMenuConfig = [
  {
    label: "Tools",
    items: [
      {
        title: "Pricing",
        description: "Make cool SaaS experiences for your users!",
        icon: "⭐",
        href: "/pricing",
      },
      {
        title: "Team",
        description: "Increase engagement and growth while reducing churn.",
        icon: "🔗",
        href: "/team",
      },
      {
        title: "Process",
        description: "Unify data, operations, and insights into a single source.",
        icon: "📊",
        href: "/process",
      },
      {
        title: "Press",
        description: "See what others are saying about us.",
        icon: "📄",
        href: "/press",
      },
    ],
  },
  {
    label: "About",
    href: "/about",
  },
  {
    label: "Platform",
    items: [
      {
        title: "Analytics",
        description: "Guide users through seamless setup.",
        icon: "📈",
        href: "/analytics",
      },
      {
        title: "Security",
        description: "Automate tasks and boost engagement.",
        icon: "🔒",
        href: "/security",
      },
      {
        title: "Whitepaper",
        description: "Store and manage data securely.",
        icon: "📋",
        href: "/whitepaper",
      },
      {
        title: "Brandkit",
        description: "Extend workflows with one-click app connections.",
        icon: "🎨",
        href: "/brandkit",
      },
      {
        title: "Download",
        description: "Scale fast with flexibility and performance combined.",
        icon: "⬇️",
        href: "/download",
      },
    ],
  },
  {
    label: "Services",
    href: "/services",
  },
  {
    label: "Resources",
    items: [
      {
        title: "Documentation",
        description: "Learn how to use all features.",
        icon: "📚",
        href: "/docs",
      },
      {
        title: "API Reference",
        description: "Complete API documentation.",
        icon: "⚙️",
        href: "/api",
      },
      {
        title: "Support",
        description: "Get help from our team.",
        icon: "💬",
        href: "/support",
      },
      {
        title: "Community",
        description: "Join our community forum.",
        icon: "👥",
        href: "/community",
      },
    ],
  },
];

// ─── HOW TO USE ───────────────────────────────────────────────────────────────
// In your app/layout.js:
//
// import CenteredMegaMenuNavbar from "@/components/header/CenteredMegaMenuNavbar";
// import { megaMenuConfig } from "@/data/megaMenuConfig";
//
// export default function RootLayout({ children }) {
//   return (
//     <html>
//       <body>
//         <CenteredMegaMenuNavbar menuConfig={megaMenuConfig} />
//         {children}
//       </body>
//     </html>
//   );
// }
//
// ─────────────────────────────────────────────────────────────────────────────
