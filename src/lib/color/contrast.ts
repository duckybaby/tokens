// WCAG 2.1 AA contrast checking and fix suggestions.
//
// Contrast: culori's wcagContrast() on sRGB hex strings. WCAG is defined
// in sRGB, not HSL, so we always feed parsed hex colors directly.
//
// Fix suggestions (hex-only model, 2026-05-26): binary-search HSL
// lightness for a value that hits the target ratio while keeping hue
// and saturation constant. Replaces the earlier apcach-based search
// which targeted OKLCH lightness. The HSL approach is perceptually less
// uniform but the search converges fine for the AA-normal target.

import { converter, formatHex, parse, wcagContrast, type Hsl } from "culori";
import type { ColorValue, ContrastResult } from "@/types";

const AA_NORMAL = 4.5;
const AA_LARGE = 3.0;
const AAA_NORMAL = 7.0;
const AAA_LARGE = 4.5;

const toHsl = converter("hsl");

export function contrastRatio(fg: ColorValue, bg: ColorValue): number {
  const fgParsed = parse(fg.hex);
  const bgParsed = parse(bg.hex);
  if (!fgParsed || !bgParsed) return 1;
  return wcagContrast(fgParsed, bgParsed);
}

export function checkContrast(
  fg: ColorValue,
  bg: ColorValue,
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

// Find a hex that hits the target WCAG ratio against `bg`, keeping the
// foreground's hue and saturation. We search HSL lightness via binary
// search: if bg is light, fg should darken (search [0, fg.L]); if bg is
// dark, fg should lighten (search [fg.L, 1]). 24 iterations gives ~4e-5
// L precision, well below the WCAG ratio's natural rounding.
function suggestFix(
  fg: ColorValue,
  bg: ColorValue,
  target: number,
): ContrastResult["fixAaNormal"] {
  const fgParsed = parse(fg.hex);
  const bgParsed = parse(bg.hex);
  if (!fgParsed || !bgParsed) return null;

  const fgHsl = toHsl(fgParsed);
  const bgHsl = toHsl(bgParsed);
  if (!fgHsl || !bgHsl) return null;

  // Direction: light bg (HSL L > 0.5) means we need a darker fg. Dark bg
  // means a lighter fg. HSL.l is a rough proxy for perceptual lightness
  // — good enough for direction selection in a search.
  const goDarker = (bgHsl.l ?? 0.5) > 0.5;
  const startL = fgHsl.l ?? 0.5;

  let lo = goDarker ? 0 : startL;
  let hi = goDarker ? startL : 1;
  let best: ContrastResult["fixAaNormal"] = null;

  for (let i = 0; i < 24; i++) {
    const midL = (lo + hi) / 2;
    const candidate: Hsl = {
      mode: "hsl",
      h: fgHsl.h ?? 0,
      s: fgHsl.s ?? 0,
      l: midL,
    };
    const candidateHex = formatHex(candidate);
    if (!candidateHex) break;
    const candidateParsed = parse(candidateHex);
    if (!candidateParsed) break;

    const ratio = wcagContrast(candidateParsed, bgParsed);
    if (ratio >= target) {
      best = { hex: candidateHex, ratio: round(ratio, 2) };
      // Tighten toward the original L for the closest passing match.
      if (goDarker) lo = midL;
      else hi = midL;
    } else {
      // Need more aggressive correction.
      if (goDarker) hi = midL;
      else lo = midL;
    }
  }

  return best;
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
