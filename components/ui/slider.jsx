"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

const Slider = React.forwardRef(
  (
    {
      className,
      trackClassName,
      trackStyle,
      rangeClassName,
      thumbClassName,
      thumbStyle,
      ...props
    },
    ref,
  ) => (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        className={cn(
          "relative h-3 w-full grow overflow-hidden rounded-full bg-slate-200/70",
          trackClassName,
        )}
        style={trackStyle}
      >
        <SliderPrimitive.Range
          className={cn("absolute h-full bg-transparent", rangeClassName)}
        />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={cn(
          "block h-5 w-5 rounded-full border-2 border-white bg-white shadow-[0_2px_8px_rgba(15,23,42,0.28)] outline-none ring-offset-2 transition focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50",
          thumbClassName,
        )}
        style={thumbStyle}
      />
    </SliderPrimitive.Root>
  ),
);
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
