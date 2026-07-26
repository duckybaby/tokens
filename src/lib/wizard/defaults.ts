// The shipped defaults, in their own module so both the store and the
// build-time self-check import the same object. A check that asserts
// against its own copy of the defaults stops being a check the moment the
// two drift.

import type { ModeColor, WizardConfig } from "@/types/wizard";
import type { ColorMode } from "@/types/wizard";
import { colorFromHex } from "@/lib/color/value";
import { deriveVariant } from "@/lib/color/darkMode";
import { LANGUAGES, DEFAULT_LANGUAGE } from "@/lib/languages";
import {
  DEFAULT_STATUS_COLORS,
  DEFAULT_STATUS_LABELS,
  STATUS_KEYS,
  type StatusKey,
} from "@/lib/color/status";

// Build a ModeColor from a base hex in `base` mode, deriving the other
// mode's value. Used to seed new colors and the initial config.
export function modeColorFrom(hex: string, base: ColorMode = "light"): ModeColor {
  const other: ColorMode = base === "light" ? "dark" : "light";
  return {
    [base]: colorFromHex(hex),
    [other]: colorFromHex(deriveVariant(hex, other)),
  } as ModeColor;
}

function initialStatusColors(): Record<StatusKey, ModeColor> {
  const out = {} as Record<StatusKey, ModeColor>;
  for (const key of STATUS_KEYS) {
    out[key] = modeColorFrom(DEFAULT_STATUS_COLORS[key]);
  }
  return out;
}

export const initialConfig: WizardConfig = {
  // Light only out of the box; the user opts into dark via the checkboxes.
  colorModes: { light: true, dark: false, default: "light", auto: null },
  brandColor: modeColorFrom("#3b82f6"),
  statusColors: initialStatusColors(),
  statusLabels: { ...DEFAULT_STATUS_LABELS },
  secondaryColors: [],
  tertiaryColors: [],
  neutral: {
    // Near-white and near-black grays. Not pure #fff/#000 so the lightest
    // and darkest ramp steps still read as usable surface/text colors.
    light: colorFromHex("#fafafa"),
    dark: colorFromHex("#0a0a0a"),
  },
  // 16px base, major third. A 1.25 ratio is wide enough to give headings
  // real presence without the 4xl step running off a phone screen.
  type: {
    headingFont: "Inter",
    bodyFont: "Inter",
    baseSize: 16,
    ratio: 1.25,
  },
  language: DEFAULT_LANGUAGE,
  layout: {
    baseUnit: 4,
    ...(LANGUAGES.find((l) => l.id === DEFAULT_LANGUAGE) ?? LANGUAGES[0]).layout,
  },
};
