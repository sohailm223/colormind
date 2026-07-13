"use client";

import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const rainbowButtonVariants = cva(
  "group relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border border-transparent text-sm font-medium text-white shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_14px_42px_rgba(88,101,242,0.28)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-50 before:absolute before:inset-[-220%] before:z-0 before:animate-[rainbow-spin_5s_linear_infinite] before:bg-[conic-gradient(from_90deg,#ff3b7f,#ffb86c,#58ffb7,#55c7ff,#a879ff,#ff3b7f)] after:absolute after:inset-px after:z-0 after:rounded-[9px] after:bg-[#080911] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.18),0_18px_54px_rgba(85,199,255,0.34)]",
  {
    variants: {
      variant: {
        default: "bg-[#080911]",
        outline:
          "bg-transparent text-white before:opacity-80 after:bg-[rgba(8,9,17,0.72)]",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-7",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const RainbowButton = React.forwardRef(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const buttonClassName = cn(rainbowButtonVariants({ variant, size, className }));
    const content = (
      <>
        <span className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.22)_48%,transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </>
    );

    if (asChild) {
      const child = React.Children.only(children);

      if (!React.isValidElement(child)) {
        return null;
      }

      return React.cloneElement(child, {
        ref,
        className: cn(buttonClassName, child.props.className),
        ...props,
        children: (
          <>
            <span className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.22)_48%,transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {child.props.children}
            </span>
          </>
        ),
      });
    }

    return (
      <button ref={ref} className={buttonClassName} {...props}>
        {content}
      </button>
    );
  },
);

RainbowButton.displayName = "RainbowButton";

export { RainbowButton, rainbowButtonVariants };
