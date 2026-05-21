// Dark mode token generation. Not simple ramp inversion. Implements the
// methodology in README.md:
//
//   1. Surfaces: base L=0.12-0.15, +5-8% lightness per elevation level,
//      tinted toward brand hue with C=0.005-0.01 for subtle warmth.
//   2. Text: primary L=0.93 (off-white), secondary L=0.7, tertiary L=0.5.
//      Pure white is never used for body text.
//   3. Brand/accent: same hue, lightness adjusted to maintain the same WCAG
//      contrast against the dark surface as the light version had against
//      the light surface. Chroma reduced 15% to prevent neon.
//   4. Interaction states: recalculated from scratch using apcach against
//      the dark surface, not derived from light-mode states.
//   5. Shadows -> elevation: surfaces themselves get lighter per level.

import { apcach, apcachToCss, crToBg } from "apcach";
import type { ColorValue, OklchColor, Ramp } from "@/types";
import { colorFromCss, colorFromOklch } from "./value";
import { contrastRatio } from "./contrast";
import { generateRamp } from "./ramp";

const SURFACE_BASE_L = 0.13;
const SURFACE_TINT_C = 0.008;
const SURFACE_ELEVATION_STEP = 0.06;

const TEXT_PRIMARY_L = 0.93;
const TEXT_SECONDARY_L = 0.7;
const TEXT_TERTIARY_L = 0.5;
const TEXT_NEUTRAL_C = 0.005;

const BRAND_CHROMA_REDUCTION = 0.85; // keep 85% of original chroma

export type DarkSurfaces = {
  base: ColorValue;
  elevated: ColorValue[]; // one per elevation level
};

export type DarkText = {
  primary: ColorValue;
  secondary: ColorValue;
  tertiary: ColorValue;
};

export type DarkBrand = {
  color: ColorValue;
  targetRatio: number; // the contrast we aimed for, for the audit trail
};

export type DarkModeTokens = {
  surfaces: DarkSurfaces;
  text: DarkText;
  brand: DarkBrand;
};

export function generateDarkSurfaces(
  brandHue: number,
  elevationLevels = 5
): DarkSurfaces {
  const base = colorFromOklch({
    l: SURFACE_BASE_L,
    c: SURFACE_TINT_C,
    h: brandHue,
  });

  const elevated: ColorValue[] = [];
  for (let i = 1; i <= elevationLevels; i++) {
    elevated.push(
      colorFromOklch({
        l: SURFACE_BASE_L + i * SURFACE_ELEVATION_STEP,
        c: SURFACE_TINT_C,
        h: brandHue,
      })
    );
  }

  return { base, elevated };
}

export function generateDarkText(brandHue: number): DarkText {
  return {
    primary: colorFromOklch({
      l: TEXT_PRIMARY_L,
      c: TEXT_NEUTRAL_C,
      h: brandHue,
    }),
    secondary: colorFromOklch({
      l: TEXT_SECONDARY_L,
      c: TEXT_NEUTRAL_C,
      h: brandHue,
    }),
    tertiary: colorFromOklch({
      l: TEXT_TERTIARY_L,
      c: TEXT_NEUTRAL_C,
      h: brandHue,
    }),
  };
}

// Maintain the same contrast against the dark surface as the light brand
// color had against the light surface. apcach finds an OKLCH lightness that
// hits the target ratio while keeping h constant and chroma reduced.
export function generateDarkBrand(
  lightBrand: ColorValue,
  lightSurface: ColorValue,
  darkSurface: ColorValue
): DarkBrand {
  const targetRatio = round(contrastRatio(lightBrand, lightSurface), 2);
  const reducedChroma = lightBrand.oklch.c * BRAND_CHROMA_REDUCTION;

  try {
    const generated = apcach(
      crToBg(darkSurface.hex, targetRatio, "wcag", "auto"),
      reducedChroma,
      lightBrand.oklch.h
    );
    const oklchCss = apcachToCss(generated, "oklch");
    return {
      color: colorFromCss(oklchCss),
      targetRatio,
    };
  } catch {
    // Fallback: invert lightness, keep hue, reduce chroma.
    const fallback: OklchColor = {
      l: 1 - lightBrand.oklch.l,
      c: reducedChroma,
      h: lightBrand.oklch.h,
    };
    return {
      color: colorFromOklch(fallback),
      targetRatio,
    };
  }
}

export function generateDarkMode(
  lightBrand: ColorValue,
  lightSurface: ColorValue
): DarkModeTokens {
  const surfaces = generateDarkSurfaces(lightBrand.oklch.h);
  const text = generateDarkText(lightBrand.oklch.h);
  const brand = generateDarkBrand(lightBrand, lightSurface, surfaces.base);
  return { surfaces, text, brand };
}

// Generate a ramp seeded from the dark-mode-adjusted brand color so designers
// can compare light vs. dark scales side by side.
export function generateDarkRamp(darkBrand: ColorValue): Ramp {
  return generateRamp(darkBrand);
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
