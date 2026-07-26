"use client";

// Renders a composition at a real design width and scales it to fit.
//
// Without this, a composition laid out at the panel's own width is just a
// small screen: a 700px "dashboard" is a tablet, and the type scale reads
// wrong against it because 48px display text is enormous relative to a
// 700px canvas. Designers judge a screen by the relationship between its
// type and its width, so the canvas has to be a believable width.
//
// So: lay out at DESIGN_WIDTH, then CSS-transform the whole thing down.
// Transform rather than zoom because transform is composited and does not
// re-run layout on every resize, and unlike `zoom` it is not still
// half-supported.

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

// A laptop-ish canvas. Wide enough that a three-column feature row and a
// sidebar-plus-table both read as desktop rather than tablet.
const DESIGN_WIDTH = 1280;

export function Stage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(0);

  const measure = useCallback(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const k = outer.clientWidth / DESIGN_WIDTH;
    setScale(k);
    setHeight(inner.scrollHeight * k);
  }, []);

  useLayoutEffect(() => {
    measure();
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    // Watch both: the panel resizing, and the composition's own height
    // changing when density or the type scale moves.
    const ro = new ResizeObserver(measure);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div ref={outerRef} className="w-full">
      {/* Height is the scaled height, so the parent scrolls by the amount
          actually on screen rather than the unscaled 1280px layout. */}
      <div style={{ height: height || undefined }}>
        <div
          ref={innerRef}
          style={{
            width: DESIGN_WIDTH,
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
    </div>
  );
}
