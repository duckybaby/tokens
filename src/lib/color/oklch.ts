// OKLCH helpers for the color picker. This is picker-internal: the app's
// color model stays { hex } (sRGB). The picker works in OKLCH for the
// lightness/chroma/hue controls, then converts to a gamut-mapped hex on
// the way out.
//
// All math via culori. ImageData-producing helpers must run client-side
// (the picker components are "use client"), never during SSR.

import { converter, formatHex, parse } from "culori";

const toRgb = converter("rgb");
const toOklch = converter("oklch");

export type Oklch3 = { l: number; c: number; h: number };

export type OklchChannel = "l" | "c" | "h";

// Practical chroma ceiling for the sliders/charts. sRGB tops out around
// 0.32-0.37 depending on hue; 0.37 gives a little headroom so the chart
// shows the gamut boundary curving rather than getting cut off flat.
export const CHROMA_MAX = 0.37;

export const CHANNEL_RANGE: Record<OklchChannel, [number, number]> = {
  l: [0, 1],
  c: [0, CHROMA_MAX],
  h: [0, 360],
};

// OKLCH -> hex, gamut-mapped to sRGB by culori's formatHex. Out-of-gamut
// inputs come back as the nearest displayable sRGB hex.
export function oklchToHex(o: Oklch3): string {
  return formatHex({ mode: "oklch", l: o.l, c: o.c, h: o.h }) ?? "#000000";
}

// hex -> OKLCH, for setting slider positions when the hex is set from
// outside (typed into the field, or driven by app state).
export function hexToOklch(hex: string): Oklch3 {
  const parsed = parse(hex);
  if (!parsed) return { l: 0, c: 0, h: 0 };
  const o = toOklch(parsed);
  return { l: o.l ?? 0, c: o.c ?? 0, h: o.h ?? 0 };
}

// Is this OKLCH color displayable in sRGB without gamut clipping?
export function inSrgbGamut(o: Oklch3): boolean {
  const rgb = toRgb({ mode: "oklch", l: o.l, c: o.c, h: o.h });
  if (!rgb) return false;
  return (
    rgb.r >= 0 && rgb.r <= 1 &&
    rgb.g >= 0 && rgb.g <= 1 &&
    rgb.b >= 0 && rgb.b <= 1
  );
}

// A pleasant random accent color as sRGB hex. Random hue with mid-range
// chroma and lightness, so it reads as a usable accent rather than a muddy
// or neon random RGB. Used to seed a new secondary/tertiary picker.
export function randomAccentHex(): string {
  const h = Math.random() * 360;
  const c = 0.12 + Math.random() * 0.1; // ~0.12–0.22
  const l = 0.55 + Math.random() * 0.2; // ~0.55–0.75
  return oklchToHex({ l, c, h });
}

// CSS linear-gradient (left→right) sweeping `channel` across its full
// range while the other two channels stay at `base`. Used as the slider
// track background. Out-of-gamut stops are gamut-mapped by oklchToHex,
// matching how oklch.com renders its tracks.
export function channelGradient(
  channel: OklchChannel,
  base: Oklch3,
  steps = 24,
): string {
  const [min, max] = CHANNEL_RANGE[channel];
  const stops: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const value = min + (max - min) * t;
    const hex = oklchToHex({ ...base, [channel]: value });
    stops.push(`${hex} ${(t * 100).toFixed(1)}%`);
  }
  return `linear-gradient(to right, ${stops.join(", ")})`;
}
