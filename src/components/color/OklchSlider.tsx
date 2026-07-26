"use client";

// One OKLCH channel slider: a gradient-filled track (the gradient is
// computed by the parent via channelGradient and passed in) with a
// circle-in-circle handle sitting on top. The outer ring grows on hover;
// the inner dot grows while dragging and settles back on release. Built
// on Radix Slider for keyboard + pointer behavior; the track shows the
// gradient instead of the usual filled range.
//
// The track is borderless on purpose. A hairline border covers the
// outermost pixel of the gradient and, on a dark track end, a light
// border reads as a gap that isn't filled. A soft shadow gives depth
// instead, so the gradient bleeds edge to edge.

import * as SliderPrimitive from "@radix-ui/react-slider";

type Props = {
  value: number;
  min: number;
  max: number;
  step: number;
  /** CSS gradient string for the track background. */
  gradient: string;
  onValueChange: (value: number) => void;
  ariaLabel?: string;
};

export function OklchSlider({
  value,
  min,
  max,
  step,
  gradient,
  onValueChange,
  ariaLabel,
}: Props) {
  return (
    <SliderPrimitive.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={(v) => onValueChange(v[0])}
      aria-label={ariaLabel}
      className="relative flex h-5 w-full touch-none select-none items-center"
    >
      {/* No Range child. The whole track is the gradient, so a fill would be
          invisible anyway — and it was the one element causing a hydration
          mismatch: Radix writes its width as a percentage of the value, and
          the server and client serialised that float to different precision
          (27.8293% against 27.829297631810704%). Deleting it removes the
          mismatch rather than papering over it. */}
      <SliderPrimitive.Track
        className="relative h-2.5 w-full grow overflow-hidden rounded-full shadow-sm"
        style={{ background: gradient }}
      />
      <SliderPrimitive.Thumb className="group/thumb flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-transparent shadow-[0_0_0_1.5px_rgba(0,0,0,0.4)] transition-transform duration-150 ease-out hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 active:scale-125">
        <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_1px_rgba(0,0,0,0.55)] transition-transform duration-200 ease-out group-active/thumb:scale-[1.6]" />
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
}
