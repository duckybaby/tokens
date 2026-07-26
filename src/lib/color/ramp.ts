// Shade ramp generation.
//
// One canonical scale: 50-950, eleven steps, the seed pinned at 500. We
// build the ramp by interpolating HSL lightness from near-white (light end)
// through the seed (at the anchor) to near-black (dark end), keeping hue
// and saturation fixed. Hex is the working space (architecture rule 1);
// HSL via culori does the lightness math. No OKLCH here.
//
// Scales are authored light -> dark so every ramp renders the same
// direction left to right.

import { converter, formatHex, parse, wcagContrast } from "culori";
import type { ColorMode } from "@/types/wizard";

const toHsl = converter("hsl");

export type RampRole = "anchor" | "background" | "text";

export type RampStep = {
  label: string;
  hex: string;
  role: RampRole | null;
};

// 50-950, seed at 500, surface at 50, text at 900. The 950 tail exists for
// deep dark-mode surfaces. Chosen because it is the scale designers and
// devs both already read fluently, and it maps cleanly onto DTCG groups.
export const SCALE_LABELS = [
  "50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950",
];
const ANCHOR_INDEX = 5;
const BACKGROUND_INDEX = 0;
const TEXT_INDEX = 9;

// Lightness endpoints for the two ends of every ramp.
const LIGHT_L = 0.97;
const DARK_L = 0.13;

// Build the ramp for one seed. The seed keeps its exact hex at the anchor;
// the other steps interpolate lightness toward the light and dark ends.
export function generateScale(seedHex: string): RampStep[] {
  const parsed = parse(seedHex);
  const hsl = parsed ? toHsl(parsed) : null;
  const h = hsl?.h ?? 0;
  const s = hsl?.s ?? 0;
  const seedL = hsl?.l ?? 0.5;
  const normalizedSeed = (parsed ? formatHex(parsed) : null) ?? seedHex;

  // Clamp so the ramp stays monotonic even for very light or dark seeds.
  const lightEnd = Math.max(LIGHT_L, seedL);
  const darkEnd = Math.min(DARK_L, seedL);
  const anchorIndex = ANCHOR_INDEX;
  const backgroundIndex = BACKGROUND_INDEX;
  const textIndex = TEXT_INDEX;
  const labels = SCALE_LABELS;
  const lastIndex = labels.length - 1;

  return labels.map((label, i) => {
    let hex: string;
    if (i === anchorIndex) {
      hex = normalizedSeed;
    } else if (i < anchorIndex) {
      const t = i / anchorIndex;
      const l = lightEnd + (seedL - lightEnd) * t;
      hex = formatHex({ mode: "hsl", h, s, l }) ?? normalizedSeed;
    } else {
      const t = (i - anchorIndex) / (lastIndex - anchorIndex);
      const l = seedL + (darkEnd - seedL) * t;
      hex = formatHex({ mode: "hsl", h, s, l }) ?? normalizedSeed;
    }

    const role: RampRole | null =
      i === anchorIndex
        ? "anchor"
        : i === backgroundIndex
          ? "background"
          : i === textIndex
            ? "text"
            : null;

    return { label, hex, role };
  });
}

// Neutral ramp: built from two endpoints instead of a single anchor. The
// user picks the lightest and darkest grays; we interpolate HSL lightness
// between them across the scale, with hue/saturation pinned to gray. The
// endpoints are pinned exactly; only the in-between steps are
// interpolated. There is no anchor.
//
// Roles depend on the mode: in light mode the light end is the surface
// (background) and the dark end is text; in dark mode that flips. Same
// ramp, opposite ends doing each job.
export function generateNeutralScale(
  lightHex: string,
  darkHex: string,
  mode: ColorMode = "light",
): RampStep[] {
  const lightParsed = parse(lightHex);
  const darkParsed = parse(darkHex);
  const lightL = lightParsed ? (toHsl(lightParsed)?.l ?? 0.97) : 0.97;
  const darkL = darkParsed ? (toHsl(darkParsed)?.l ?? 0.13) : 0.13;
  const normalizedLight = (lightParsed ? formatHex(lightParsed) : null) ?? lightHex;
  const normalizedDark = (darkParsed ? formatHex(darkParsed) : null) ?? darkHex;

  const labels = SCALE_LABELS;
  const lastIndex = labels.length - 1;
  // Light mode: bg = light end (0), text = dark end (last). Dark mode flips.
  const backgroundIndex = mode === "light" ? 0 : lastIndex;
  const textIndex = mode === "light" ? lastIndex : 0;

  return labels.map((label, i) => {
    let hex: string;
    if (i === 0) {
      hex = normalizedLight;
    } else if (i === lastIndex) {
      hex = normalizedDark;
    } else {
      const t = i / lastIndex;
      const l = lightL + (darkL - lightL) * t;
      hex = formatHex({ mode: "hsl", h: 0, s: 0, l }) ?? normalizedLight;
    }
    const role: RampRole | null =
      i === backgroundIndex ? "background" : i === textIndex ? "text" : null;
    return { label, hex, role };
  });
}

// Black or white, whichever reads better on `hex`. Used for the role dots
// drawn on top of a ramp step.
export function dotColor(hex: string): "#000000" | "#ffffff" {
  const c = parse(hex);
  if (!c) return "#000000";
  return wcagContrast(c, "black") >= wcagContrast(c, "white")
    ? "#000000"
    : "#ffffff";
}

// Human-readable modifier for a marked step, e.g. "Default Neutral text
// colour" or "Default Brand surface colour". Returns null for unmarked
// steps. `groupLabel` is the color's display group (Brand, Neutral, etc).
export function roleModifier(
  role: RampRole | null,
  groupLabel: string,
): string | null {
  if (!role) return null;
  if (role === "anchor") return `Default ${groupLabel} colour`;
  if (role === "background") return `Default ${groupLabel} surface colour`;
  return `Default ${groupLabel} text colour`;
}
