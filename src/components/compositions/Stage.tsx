"use client";

// Renders a composition on a fixed design canvas and scales it to fit the
// glass.
//
// Two reasons for a fixed canvas rather than a fluid one:
//
//   - A composition laid out at the panel's own width is just a small
//     screen. A 700px "dashboard" is a tablet, and the type scale reads
//     wrong against it because 48px display text is enormous relative to a
//     700px canvas. Designers judge a screen by the relationship between
//     its type and its width, so the width has to be believable.
//   - It gives compositions one target to be authored against. Anything
//     that fits 1280x720 fits the display exactly, at any panel size.
//
// The canvas is 16:9 because the display's glass is exactly 5120x2880.
// Content past 720 is clipped rather than scrolled: this is a picture of a
// screen, and screens in product shots do not scroll.
//
// Transform rather than zoom — composited, no layout re-run on resize, and
// unlike `zoom` it is not still half-supported.

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;

export function Stage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  const measure = useCallback(() => {
    const outer = outerRef.current;
    if (!outer) return;
    setScale(outer.clientWidth / DESIGN_WIDTH);
  }, []);

  useLayoutEffect(() => {
    measure();
    const outer = outerRef.current;
    if (!outer) return;
    const ro = new ResizeObserver(measure);
    ro.observe(outer);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div ref={outerRef} className="h-full w-full overflow-hidden">
      <div
        style={{
          width: DESIGN_WIDTH,
          height: DESIGN_HEIGHT,
          overflow: "hidden",
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          // Hidden until measured, so there is no single frame at 1280px
          // before the transform lands.
          visibility: scale ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}
