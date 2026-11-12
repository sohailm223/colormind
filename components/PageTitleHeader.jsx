"use client";

import { Sparkles } from "lucide-react";

/* Shared so a page can lift the description out of this block and set it below
   the tool itself on phones without the type changing shape. */
export const PAGE_TITLE_DESCRIPTION_CLASS = "mt-6 max-w-2xl text-base leading-8 text-slate-600";

export default function PageTitleHeader({
  eyebrow = "",
  mainTitle = "",
  title = "",
  description = "",
  icon: Icon = Sparkles,
  className = "",
  focusClassName = "text-primary italic",
  align = "left",
}) {
  const renderTitle = (text) => {
    if (!text) return null;

    // Detect anything wrapped inside {{ }}
    const parts = text.split(/(\{\{.*?\}\})/g);

    return parts.map((part, index) => {
      const isFocus = part.startsWith("{{") && part.endsWith("}}");

      if (isFocus) {
        const focusText = part.slice(2, -2);

        return (
          <span key={index} className={focusClassName}>
            {focusText}
          </span>
        );
      }

      return <span key={index}>{part}</span>;
    });
  };

  const alignmentClasses =
    align === "center"
      ? "mx-auto items-center text-center"
      : align === "right"
        ? "ml-auto items-end text-right"
        : "items-start text-left";

  return (
    <div
      className={`flex flex-col ${alignmentClasses} ${className}`}
    >
      {/* Eyebrow */}
      {eyebrow && (
        <div className="inline-flex w-fit items-center gap-3 rounded-full bg-white/72 px-5 py-3 text-[15px] font-semibold uppercase tracking-[0.24em] text-primary ring-1 ring-primary/20">
          {Icon && <Icon className="h-4 w-4 shrink-0" />}

          <span>{eyebrow}</span>
        </div>
      )}

      {/* Main Heading */}
      {mainTitle && (
        <h1 className="sr-only text-[clamp(3rem,5vw,3.5rem)] leading-[1.1] text-slate-950">
          {renderTitle(mainTitle)}
        </h1>
      )}
      {/* Main Heading */}
      {title && (
        <h2 className="tool-startup-title mt-8 text-[clamp(3rem,5vw,3.5rem)] leading-[1.1] text-slate-950">
          {renderTitle(title)}
        </h2>
      )}

      {/* Description */}
      {description && (
        <p className={PAGE_TITLE_DESCRIPTION_CLASS}>
          {description}
        </p>
      )}
    </div>
  );
}
