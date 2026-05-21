// Shade ramp generation from a single seed color.
// Wraps @14ch/color-palette-generator which produces a flat
// { "--{prefix}-50": "#hex", ..., "--{prefix}-950": "#hex" } palette.
// We strip the prefix and return a normalized step map.

import { generateColorPalette } from "@14ch/color-palette-generator";
import type { ColorValue, Ramp } from "@/types";
import { colorFromHex } from "./value";

const PREFIX = "brand";
const STEP_LEVELS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export function generateRamp(seed: ColorValue): Ramp {
  const palette = generateColorPalette({
    prefix: PREFIX,
    seedColor: seed.hex,
    originLevel: 500,
  });

  const steps: Record<string, string> = {};
  for (const level of STEP_LEVELS) {
    const key = `--${PREFIX}-${level}`;
    const hex = palette[key];
    if (typeof hex === "string") {
      steps[String(level)] = hex;
    }
  }

  return { steps, seed };
}

export function rampStepAsColor(ramp: Ramp, step: string): ColorValue | null {
  const hex = ramp.steps[step];
  if (!hex) return null;
  return colorFromHex(hex);
}
