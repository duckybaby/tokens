// Canonical color-value helpers. Convert between OKLCH, hex, and ColorValue.
// All internal math stays in OKLCH; hex is the display reference only.

import { converter, formatHex, parse, type Oklch } from "culori";
import type { ColorValue, OklchColor } from "@/types";

const toOklch = converter("oklch");

function roundOklch(c: OklchColor): OklchColor {
  return {
    l: round(c.l, 4),
    c: round(c.c, 4),
    h: round(c.h ?? 0, 2),
  };
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

export function formatOklchCss(c: OklchColor): string {
  const lPct = round(c.l * 100, 2);
  const chroma = round(c.c, 4);
  const hue = round(c.h ?? 0, 2);
  return `oklch(${lPct}% ${chroma} ${hue})`;
}

export function colorFromOklch(c: OklchColor): ColorValue {
  const rounded = roundOklch(c);
  const culoriColor: Oklch = {
    mode: "oklch",
    l: rounded.l,
    c: rounded.c,
    h: rounded.h,
  };
  // formatHex gamut-maps to sRGB by default.
  const hex = formatHex(culoriColor) ?? "#000000";
  return {
    oklch: rounded,
    hex,
    cssOklch: formatOklchCss(rounded),
  };
}

export function colorFromHex(hex: string): ColorValue {
  const parsed = parse(hex);
  if (!parsed) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const oklch = toOklch(parsed);
  return colorFromOklch({
    l: oklch.l ?? 0,
    c: oklch.c ?? 0,
    h: oklch.h ?? 0,
  });
}

// Helper: parse any CSS color string into our ColorValue shape.
export function colorFromCss(css: string): ColorValue {
  const parsed = parse(css);
  if (!parsed) {
    throw new Error(`Invalid color: ${css}`);
  }
  const oklch = toOklch(parsed);
  return colorFromOklch({
    l: oklch.l ?? 0,
    c: oklch.c ?? 0,
    h: oklch.h ?? 0,
  });
}
