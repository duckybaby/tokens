// WCAG 2.1 AA contrast checking and apcach-based fix suggestions.
// WCAG contrast is defined in sRGB, so we use culori's wcagContrast() against
// hex strings. Fix suggestions use apcach to find an OKLCH lightness that
// hits the target ratio while keeping hue and chroma constant.

import { parse, wcagContrast } from "culori";
import { apcach, apcachToCss, crToBg } from "apcach";
import type { ColorValue, ContrastResult } from "@/types";
import { colorFromCss } from "./value";

const AA_NORMAL = 4.5;
const AA_LARGE = 3.0;
const AAA_NORMAL = 7.0;
const AAA_LARGE = 4.5;

export function contrastRatio(fg: ColorValue, bg: ColorValue): number {
  const fgParsed = parse(fg.hex);
  const bgParsed = parse(bg.hex);
  if (!fgParsed || !bgParsed) return 1;
  return wcagContrast(fgParsed, bgParsed);
}

export function checkContrast(
  fg: ColorValue,
  bg: ColorValue
): ContrastResult {
  const ratio = round(contrastRatio(fg, bg), 2);
  const passes = {
    aaNormal: ratio >= AA_NORMAL,
    aaLarge: ratio >= AA_LARGE,
    aaaNormal: ratio >= AAA_NORMAL,
    aaaLarge: ratio >= AAA_LARGE,
  };

  const fixAaNormal = passes.aaNormal
    ? null
    : suggestFix(fg, bg, AA_NORMAL);

  return { ratio, passes, fixAaNormal };
}

// Find an OKLCH lightness that hits the target WCAG ratio against `bg`,
// keeping the foreground's hue and chroma. apcach's crToBg solves this
// directly. We pass contrastModel="wcag" to target WCAG (not APCA).
function suggestFix(
  fg: ColorValue,
  bg: ColorValue,
  target: number
): ContrastResult["fixAaNormal"] {
  try {
    const generated = apcach(
      crToBg(bg.hex, target, "wcag", "auto"),
      fg.oklch.c,
      fg.oklch.h
    );
    const oklchCss = apcachToCss(generated, "oklch");
    const hexCss = apcachToCss(generated, "hex");
    const fix = colorFromCss(oklchCss);
    const ratio = contrastRatio(fix, bg);
    return {
      oklch: fix.oklch,
      hex: typeof hexCss === "string" ? hexCss : fix.hex,
      ratio: round(ratio, 2),
    };
  } catch {
    // apcach can't always find a passing color (e.g. extreme chroma on a
    // mid-gray background). Return null in that case.
    return null;
  }
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
