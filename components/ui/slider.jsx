"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

/*
 * The stock shadcn slider, with the track, range and thumb opened up to
 * callers. Gradient Studio paints the thing being edited onto the track —
 * a hue ramp on the hue slider, the layer itself on its opacity slider —
 * which the plain component cannot express. `trackClassName`/`trackStyle`,
 * `rangeClassName`, and `thumbClassName`/`thumbStyle` cover that without
 * forking the primitive.
 */
const Slider = React.forwardRef(
  (
    {
      className,
      trackClassName,
      trackStyle,
      rangeClassName,
      thumbClassName,
      thumbStyle,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const thumbs = (value ?? defaultValue ?? [0]).length || 1;

    return (
      <SliderPrimitive.Root
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        className={cn("relative flex w-full touch-none select-none items-center", className)}
        {...props}
      >
        <SliderPrimitive.Track
          style={trackStyle}
          className={cn("relative h-2 w-full grow overflow-hidden rounded-full bg-slate-200/80", trackClassName)}
        >
          <SliderPrimitive.Range className={cn("absolute h-full bg-primary", rangeClassName)} />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbs }).map((_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            style={thumbStyle}
            className={cn(
              "block h-5 w-5 shrink-0 rounded-full bg-white shadow-[0_1px_4px_rgba(15,23,42,0.25)] ring-1 ring-slate-900/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50",
              thumbClassName,
            )}
          />
        ))}
      </SliderPrimitive.Root>
    );
  },
);
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
