"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import { motion, AnimatePresence } from "framer-motion";

// ─── Icon Components ─────────────────────────────────────────────────────────

const ChevronDown = ({ className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="5" viewBox="0 0 10 5" fill="none">
    <path d="M1.19922 0.5L5.19922 4.5L9.19922 0.5" className={className} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M9 18L15 12L9 6" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StarIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path
      d="M10.0003 1.66669L12.5753 6.88335L18.3337 7.72502L14.167 11.7834L15.1503 17.5167L10.0003 14.8084L4.85033 17.5167L5.83366 11.7834L1.66699 7.72502L7.42533 6.88335L10.0003 1.66669Z"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LinkIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path
      d="M8.33301 10.8333C8.69088 11.3118 9.14747 11.7077 9.6718 11.9941C10.1961 12.2806 10.7759 12.4509 11.3719 12.4936C11.9678 12.5363 12.566 12.4503 13.1258 12.2415C13.6856 12.0327 14.1939 11.7059 14.6163 11.2833L17.1163 8.78335C17.8753 7.9975 18.2953 6.94499 18.2858 5.85251C18.2763 4.76002 17.8381 3.71497 17.0656 2.94243C16.2931 2.1699 15.248 1.7317 14.1555 1.7222C13.063 1.71271 12.0105 2.13269 11.2247 2.89168L9.79134 4.31668"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.6668 9.16665C11.309 8.68821 10.8524 8.29233 10.328 8.00587C9.80371 7.7194 9.22391 7.54905 8.62796 7.50637C8.03201 7.46369 7.43384 7.54968 6.87405 7.7585C6.31425 7.96732 5.8059 8.29409 5.3835 8.71665L2.8835 11.2167C2.12451 12.0025 1.70453 13.055 1.71402 14.1475C1.72352 15.24 2.16172 16.285 2.93426 17.0576C3.70679 17.8301 4.75184 18.2683 5.84433 18.2778C6.93681 18.2873 7.98932 17.8673 8.77517 17.1083L10.2002 15.6833"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const BarChartIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M5 16.6667V11.6667" className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 16.6666V8.33331" className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 16.6666V3.33331" className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ShieldIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="16" viewBox="0 0 15 16" fill="none">
    <path
      d="M0.5 5.70833V1.125C0.5 0.95924 0.565848 0.800269 0.683058 0.683058C0.800269 0.565848 0.95924 0.5 1.125 0.5H13.625C13.7908 0.5 13.9497 0.565848 14.0669 0.683058C14.1842 0.800269 14.25 0.95924 14.25 1.125V5.70833C14.25 12.272 8.67922 14.4466 7.56689 14.8154C7.44254 14.8582 7.30746 14.8582 7.18311 14.8154C6.07078 14.4466 0.5 12.272 0.5 5.70833Z"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.8125 4.875L6.22914 9.25L3.9375 7.0625"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DocIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="17" viewBox="0 0 14 17" fill="none">
    <path d="M4.25 10.5H9.25" className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.25 8H9.25" className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`} strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M9.25015 1.75H12.375C12.5408 1.75 12.6997 1.81585 12.8169 1.93306C12.9342 2.05027 13 2.20924 13 2.375V15.5C13 15.6658 12.9342 15.8247 12.8169 15.9419C12.6997 16.0592 12.5408 16.125 12.375 16.125H1.125C0.95924 16.125 0.800269 16.0592 0.683058 15.9419C0.565848 15.8247 0.5 15.6658 0.5 15.5V2.375C0.5 2.20924 0.565848 2.05027 0.683058 1.93306C0.800269 1.81585 0.95924 1.75 1.125 1.75H4.24983"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.625 4.25V3.625C3.625 2.7962 3.95424 2.00134 4.54029 1.41529C5.12634 0.82924 5.9212 0.5 6.75 0.5C7.5788 0.5 8.37366 0.82924 8.95971 1.41529C9.54576 2.00134 9.875 2.7962 9.875 3.625V4.25H3.625Z"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ProcessIcon = ({ hovered }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path
      d="M4.99978 16.875C4.9177 16.875 4.83643 16.8589 4.7606 16.8274C4.68477 16.796 4.61587 16.75 4.55784 16.692C4.4998 16.6339 4.45376 16.565 4.42235 16.4892C4.39095 16.4134 4.37478 16.3321 4.37478 16.25L4.37482 12.9145C4.0414 13.0724 3.67346 13.1434 3.30522 13.121C2.93698 13.0985 2.58041 12.9832 2.26867 12.786C1.95693 12.5887 1.70015 12.3157 1.52222 11.9926C1.34428 11.6694 1.25098 11.3064 1.25098 10.9375C1.25098 10.5686 1.34428 10.2057 1.52222 9.88248C1.70015 9.5593 1.95693 9.28637 2.26867 9.08908C2.58041 8.8918 2.93698 8.77656 3.30522 8.75408C3.67346 8.73161 4.0414 8.80263 4.37482 8.96055L4.37478 5.62503C4.37478 5.54295 4.39095 5.46167 4.42236 5.38584C4.45377 5.31001 4.4998 5.24111 4.55784 5.18308C4.61588 5.12504 4.68478 5.079 4.76061 5.04759C4.83644 5.01618 4.91771 5.00002 4.99979 5.00002L8.6478 5.00006C8.48989 4.66664 8.41886 4.2987 8.44134 3.93046C8.46381 3.56222 8.57905 3.20565 8.77634 2.89391C8.97363 2.58217 9.24656 2.32539 9.56974 2.14746C9.89292 1.96953 10.2558 1.87622 10.6248 1.87622C10.9937 1.87622 11.3566 1.96953 11.6798 2.14746C12.003 2.32539 12.2759 2.58217 12.4732 2.89391C12.6705 3.20565 12.7857 3.56222 12.8082 3.93046C12.8307 4.2987 12.7597 4.66664 12.6017 5.00006L16.2497 5.00002C16.4155 5.00002 16.5745 5.06586 16.6917 5.18307C16.8089 5.30028 16.8747 5.45925 16.8748 5.62501L16.8748 8.96055C16.5414 8.80263 16.1734 8.73161 15.8052 8.75408C15.437 8.77655 15.0804 8.8918 14.7686 9.08908C14.4569 9.28637 14.2001 9.5593 14.0222 9.88248C13.8443 10.2057 13.7509 10.5686 13.7509 10.9375C13.7509 11.3064 13.8443 11.6694 14.0222 11.9926C14.2001 12.3157 14.4569 12.5887 14.7686 12.786C15.0804 12.9832 15.437 13.0985 15.8052 13.121C16.1734 13.1434 16.5414 13.0724 16.8748 12.9145L16.8748 16.25C16.8747 16.4158 16.8089 16.5748 16.6917 16.692C16.5745 16.8092 16.4155 16.875 16.2498 16.875L4.99978 16.875Z"
      className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PressIcon = ({ hovered }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"
    className={`transition-all duration-300 ease-in-out ${hovered ? "stroke-white" : "stroke-white/50"}`}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7h1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h11.5M7 14h6m-6 3h6m0-10h.5m-.5 3h.5M7 7h3v3H7V7Z" />
  </svg>
);

// ─── Hover Background ─────────────────────────────────────────────────────────

const HoverBg = () => (
  <span className="absolute inset-0 z-0 rounded-xl bg-white/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
);

// ─── Mega Menu Item ───────────────────────────────────────────────────────────

const MegaMenuItem = ({ href, icon, title, description }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      className="group relative flex items-start gap-2 rounded-xl p-2 transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <HoverBg />
      <div className="relative z-10 mt-1 flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 p-2 transition-all duration-300">
        {icon(hovered)}
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-2">
          <p className="text-sm font-normal text-white">{title}</p>
          <span className={`transition-all duration-300 ${hovered ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}>
            <ChevronRight />
          </span>
        </div>
        <p className="text-xs text-white/50">{description}</p>
      </div>
    </Link>
  );
};

// ─── Nav Item ─────────────────────────────────────────────────────────────────

const NavItem = ({ label, href = "#", hasDropdown = false, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <li
      ref={ref}
      className="group/nav-item relative py-4"
      onMouseEnter={() => children && setOpen(true)}
      onMouseLeave={() => children && setOpen(false)}
    >
      {/* Top glow line */}
      <span className="pointer-events-none absolute top-0 left-1/2 h-px w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-white to-transparent transition-all duration-500 group-hover/nav-item:w-32" />
      {/* Purple glow */}
      <span className="pointer-events-none absolute top-0 left-1/2 h-[85%] w-[calc(100%+120px)] -translate-x-1/2 bg-[radial-gradient(circle_at_center,#8D59FF44_40%,transparent_100%)] opacity-0 blur-[14px] transition-all duration-500 group-hover/nav-item:opacity-80" />

      <Link
        href={href}
        className="relative z-10 flex items-center gap-1.5"
        onClick={(e) => hasDropdown && e.preventDefault()}
      >
        <span className="font-default text-[13px] leading-[21.7px] font-normal text-white/60 capitalize transition-colors duration-500 group-hover/nav-item:text-white">
          {label}
        </span>
        {hasDropdown && (
          <span className={`block origin-center translate-y-px transition-transform duration-500 ${open ? "rotate-180" : ""}`}>
            <ChevronDown className="stroke-white/60 transition-colors duration-500 group-hover/nav-item:stroke-white" />
          </span>
        )}
      </Link>

      {children && (
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </li>
  );
};

// ─── Tools Mega Menu ────────────────────────────────────────────────────────

const ToolsMegaMenu = () => (
  <div className="  w-[890px] rounded-2xl border border-white/10 bg-[#0d0d14] p-4 shadow-2xl backdrop-blur-xl">
    <div className="grid grid-cols-12 gap-6">
      {/* Col 1 */}
      <div className="col-span-4 space-y-1">
        <MegaMenuItem href="/pricing"  icon={(h) => <StarIcon hovered={h} />}    title="Pricing"    description="Make cool SaaS experiences for your users!" />
        <MegaMenuItem href="/team"     icon={(h) => <LinkIcon hovered={h} />}     title="Team"       description="Increase engagement and growth while reducing churn." />
        <MegaMenuItem href="#"         icon={(h) => <ProcessIcon hovered={h} />}  title="Process"    description="Unify data, operations, and insights into a single source." />
        <MegaMenuItem href="#"         icon={(h) => <PressIcon hovered={h} />}    title="Press"      description="See what others are saying about us." />
      </div>

      {/* Col 2 */}
      <div className="col-span-4 space-y-1">
        <MegaMenuItem href="#" icon={(h) => <BarChartIcon hovered={h} />} title="Analytics"   description="Guide users through seamless setup." />
        <MegaMenuItem href="#" icon={(h) => <ShieldIcon hovered={h} />}   title="Security"    description="Automate tasks and boost engagement." />
        <MegaMenuItem href="#" icon={(h) => <DocIcon hovered={h} />}      title="Whitepaper"  description="Store and manage data securely." />
        <div className="mt-6 pt-2">
          <Link
            href="/pricing"
            className="group inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-5 py-3 transition-all duration-300 hover:bg-white/90"
          >
            <div className="h-5 overflow-hidden">
              <span className="block font-default text-sm font-medium leading-5 text-black/90 transition-transform duration-500 group-hover:-translate-y-full">
                Build overview
              </span>
              <span className="block font-default text-sm font-medium leading-5 text-black/90 transition-transform duration-500 group-hover:-translate-y-full">
                Build overview
              </span>
            </div>
            <span className="relative flex size-6 items-center justify-center overflow-hidden">
              <span className="absolute size-[22px] rounded-full bg-black/10 transition-all duration-300 group-hover:translate-x-8" />
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative z-10 stroke-black stroke-2">
                <path d="M6.75 13.5L11.25 9L6.75 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      {/* Col 3 */}
      <div className="col-span-4">
        <figure className="mb-3 overflow-hidden rounded-xl">
          <img
            src="https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=400&h=180&fit=crop"
            alt="What's New"
            className="h-40 w-full rounded-xl object-cover transition-transform duration-500 hover:scale-105"
          />
        </figure>
        <MegaMenuItem href="#" icon={(h) => <BarChartIcon hovered={h} />} title="Brandkit" description="Extend workflows with one-click app connections." />
        <MegaMenuItem href="#" icon={(h) => <DocIcon hovered={h} />}      title="Download"  description="Scale fast with flexibility and performance combined." />
      </div>
    </div>
  </div>
);

// ─── Platform Mega Menu ───────────────────────────────────────────────────────

const PlatformMegaMenu = () => {
  const links = ["Registration", "Projects Details", "Our Brandkit", "Download App", "Press", "Resources"];
  const cards = [
    {
      title: "Merge Unified",
      sub: "One API. Countless product integrations.",
      img: "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?w=300&h=180&fit=crop",
    },
    {
      title: "Combine Unified",
      sub: "One API. Countless product integrations.",
      img: "https://images.unsplash.com/photo-1637852985686-1b1eba8a15e2?w=300&h=180&fit=crop",
    },
  ];

  return (
    <div className="w-[890px] rounded-2xl border border-white/10 bg-[#0d0d14]/95 p-4 shadow-2xl backdrop-blur-xl">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4">
          <p className="mb-2 pl-2 text-xs text-white/40 font-medium uppercase tracking-wider">Overview</p>
          <ul className="space-y-0.5">
            {links.map((l) => (
              <li key={l}>
                <Link href="#" className="group relative block rounded-lg p-2 transition-all duration-200">
                  <HoverBg />
                  <span className="relative z-10 text-sm text-white">{l}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-8 grid grid-cols-2 gap-4">
          {cards.map((card) => (
            <Link
              key={card.title}
              href="/blog"
              className="group flex flex-col gap-3 rounded-2xl border border-white/10 p-3 transition-all duration-300 hover:border-white/20"
            >
              <figure className="overflow-hidden rounded-xl">
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-36 w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </figure>
              <div className="space-y-1 pb-1">
                <p className="text-sm font-normal text-white">{card.title}</p>
                <p className="text-xs text-white/50">{card.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Resources Dropdown ───────────────────────────────────────────────────────

const resourceLinks = [
  { label: "Case Studies", href: "/case-study" },
  { label: "Blog",         href: "/blog" },
  { label: "Glossary",     href: "#" },
  { label: "Support",      href: "#" },
  { label: "Contact",      href: "/contact" },
  { label: "Tutorial",     href: "#" },
];

const ResourcesDropdown = () => (
  <div className="w-[260px] rounded-2xl border border-white/10 bg-[#0d0d14]/95 p-3 shadow-2xl backdrop-blur-xl">
    <ul className="space-y-1">
      {resourceLinks.map((item) => (
        <li key={item.label}>
          <Link href={item.href} className="group relative flex items-center gap-3 rounded-xl p-3 transition-all duration-200">
            <HoverBg />
            <span className="relative z-10 text-sm text-white">{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

// ─── Mobile Accordion ─────────────────────────────────────────────────────────

const MobileAccordion = ({ label, links, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <li className="border-b border-white/10 pb-3">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between py-3"
      >
        <span className="text-sm font-normal text-white/90">{label}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M10 12L14 8L10 4" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="block py-2 pl-4 text-sm text-white/70 transition-colors hover:text-white/90"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
};

// ─── Logo SVG ─────────────────────────────────────────────────────────────────

const Logo = () => (
  <Image
    src="/logo.png"
    alt="ColorMind Space Logo"
    width={176}
    height={48}
    className="h-13 w-auto md:h-13"
    priority
/>
);
const LogoIcon = () => (
  <Image
    src="/icon.png"
    alt="ColorMind Space Logo"
    width={48}
    height={48}
    className="h-13 w-auto md:h-13"
    priority
/>
);

// ─── Main Header ──────────────────────────────────────────────────────────────

export default function HeaderNew() {
  const [mobileOpen, setMobileOpen] = useState(false);
   const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);
 

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      {/* ── Desktop Nav ── */}
      <header>
      <nav
        className={`bg-background-2/15 header-one border-stroke-3/18 fixed left-1/2 z-50 mx-auto flex w-full max-w-[350px] -translate-x-1/2 items-center justify-between rounded-[15px] border py-1.5 pr-5 pl-2 backdrop-blur-[80px] transition-all duration-500 ease-in-out md:max-w-[640px] lg:max-w-[818px] lg:gap-12 lg:py-0 lg:pr-1.5 lg:pl-1.5 xl:max-w-[1024px] 2xl:max-w-[1290px] ${
          isScrolled ? "top-3" : "top-6"
        }`}
      >

          {/* Logo */}
          <Link href="/home-v2" aria-label="ColorMind Space home" className="block  p-1">
            <LogoIcon />
          </Link>

          {/* Desktop Links */}
          <ul className="hidden items-center gap-6 lg:flex lg:gap-8">
            <NavItem label="Tools" hasDropdown>
              <ToolsMegaMenu />
            </NavItem>
            <NavItem label="About" href="/about" />
            <NavItem label="Platform" hasDropdown>
              <PlatformMegaMenu />
            </NavItem>
            <NavItem label="Services" href="/services" />
            <NavItem label="Resources" hasDropdown>
              <ResourcesDropdown />
            </NavItem>
          </ul>

          {/* CTA (Desktop) */}
          <div className="hidden lg:block">
            <Link
              href="/login"
              className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-[8px] bg-white px-6 py-[11px] transition-all duration-300 hover:bg-white/90"
            >
              <div className="h-5 overflow-hidden">
                <span className="block font-default text-sm font-medium leading-5 text-black/90 transition-transform duration-500 group-hover:-translate-y-full">
                  Try now
                </span>
                <span className="block font-default text-sm font-medium leading-5 text-black/90 transition-transform duration-500 group-hover:-translate-y-full">
                  Try now
                </span>
              </div>
            </Link>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex cursor-pointer flex-col items-end justify-center space-y-[7px] px-1 py-2 lg:hidden"
            aria-label="Toggle menu"
          >
            <span className="block h-px w-9 bg-white" />
            <span className="block h-px w-6 bg-white" />
          </button>
        </nav>
      </header>

      {/* ── Mobile Sidebar ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm xl:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Sidebar Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              className="fixed top-0 right-0 z-[9999] h-screen w-full border-l border-white/10 bg-[#0d0d14] sm:w-1/2 xl:hidden"
            >
              <div className="flex h-full flex-col p-5 sm:p-8">

                {/* Sidebar Header */}
                <div className="flex items-center justify-between">
                  <Link href="/home-v2" onClick={() => setMobileOpen(false)} className="block size-11">
                    <Logo />
                  </Link>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="relative flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                    aria-label="Close menu"
                  >
                    <span className="absolute block h-0.5 w-4 rotate-45 bg-white/90" />
                    <span className="absolute block h-0.5 w-4 -rotate-45 bg-white/90" />
                  </button>
                </div>

                {/* Accordion Links */}
                <div className="mt-6 flex-1 overflow-y-auto pb-10">
                  <ul className="space-y-0">
                    <MobileAccordion
                      label="Company"
                      defaultOpen
                      links={[
                        { label: "About Us",         href: "/about" },
                        { label: "Our Services",     href: "/services" },
                        { label: "Product Features", href: "#" },
                        { label: "Blog & News",      href: "/blog" },
                      ]}
                    />
                    <MobileAccordion
                      label="Collaborate"
                      links={[
                        { label: "Affiliate",       href: "#" },
                        { label: "Referral",        href: "#" },
                        { label: "Login",           href: "/login" },
                        { label: "Create Account",  href: "/signup" },
                        { label: "Download",        href: "#" },
                        { label: "Integration",     href: "#" },
                      ]}
                    />
                    <MobileAccordion
                      label="Resources"
                      links={[
                        { label: "Documentation",  href: "#" },
                        { label: "Tutorials",      href: "#" },
                        { label: "FAQ",            href: "#" },
                        { label: "Case Studies",   href: "/case-study" },
                        { label: "Whitepapers",    href: "#" },
                        { label: "Blog",           href: "/blog" },
                        { label: "Support",        href: "#" },
                        { label: "Glossary",       href: "#" },
                        { label: "Security",       href: "#" },
                        { label: "Privacy Policy", href: "#" },
                      ]}
                    />
                    <MobileAccordion
                      label="People & Culture"
                      links={[
                        { label: "Process",     href: "#" },
                        { label: "Team",        href: "/team" },
                        { label: "Career",      href: "#" },
                        { label: "Testimonial", href: "#" },
                        { label: "Contact",     href: "/contact" },
                        { label: "Pricing",     href: "/pricing" },
                      ]}
                    />
                  </ul>

                  {/* Mobile CTA */}
                  <div className="mt-8">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full rounded-xl bg-white py-3 text-center font-default text-sm font-medium text-black/90 transition-opacity hover:opacity-90"
                    >
                      Try now
                    </Link>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
