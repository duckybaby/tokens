// Semantic token layer: the roles a UI actually references.
//
// Primitives (primary.500, neutral.900) are a palette. Nobody builds a
// product against a palette — they build against roles: page background,
// body text, subtle border, the colour a primary button is. This maps
// roles onto primitive steps, per mode.
//
// Two things make this the interesting half of the system:
//
// 1. The mapping is not symmetric across modes. In light mode a raised
//    card is the same colour as the page and is separated by a border. In
//    dark mode borders mostly disappear, so elevation is expressed as
//    lightness — a raised surface is *lighter* than the page. Flipping a
//    ramp does not produce this; it has to be stated per mode.
// 2. Text on an accent is solved, not chosen. Whether white or black sits
//    on your brand colour depends on the brand colour, so it is computed
//    from contrast rather than hardcoded.
//
// Output carries both the resolved hex and the primitive reference, so the
// DTCG export can emit real aliases ({primary.500}) rather than flattened
// duplicate values. Aliases are what make the export a system instead of a
// second copy of the palette.

import { parse, wcagContrast } from "culori";
import type { ColorMode, WizardConfig } from "@/types/wizard";
import { STATUS_KEYS, type StatusKey } from "@/lib/color/status";
import {
  generateScale,
  generateNeutralScale,
  dotColor,
  SCALE_LABELS,
} from "@/lib/color/ramp";

const AA_NORMAL = 4.5;

// A resolved role: where it points, and what that resolves to right now.
export type SemanticToken = {
  /** Primitive path, e.g. "neutral.900" — becomes {neutral.900} in DTCG. */
  ref: string;
  hex: string;
};

export type SemanticSet = Record<string, SemanticToken>;

// Which primitive step each role uses, per mode. Steps are indices into the
// 50-950 scale by label.
//
// Light and dark are written out separately on purpose. The temptation is
// to derive dark by reversing light; that is exactly the mistake this file
// exists to avoid.
const SURFACE: Record<ColorMode, { base: string; subtle: string; raised: string }> = {
  // Light: the page and a card are the same colour. A card reads as raised
  // because of its border, not its lightness.
  light: { base: "50", subtle: "100", raised: "50" },
  // Dark: borders recede, so elevation is lightness. Raised is lighter.
  dark: { base: "950", subtle: "900", raised: "800" },
};

const TEXT: Record<ColorMode, { primary: string; secondary: string; muted: string }> = {
  light: { primary: "900", secondary: "700", muted: "500" },
  dark: { primary: "50", secondary: "200", muted: "400" },
};

const BORDER: Record<ColorMode, { subtle: string; default: string; strong: string }> = {
  light: { subtle: "100", default: "200", strong: "300" },
  dark: { subtle: "800", default: "700", strong: "600" },
};

// Accent and status share a shape: a solid, a hover, a tinted background,
// and a text tone readable on that tinted background.
const TONE: Record<ColorMode, { solid: string; hover: string; subtle: string; text: string }> = {
  light: { solid: "500", hover: "600", subtle: "50", text: "700" },
  // On dark, hover goes lighter (not darker) and the tinted background is a
  // deep step rather than a pale one.
  dark: { solid: "500", hover: "400", subtle: "900", text: "300" },
};

type Ramp = Record<string, string>;

function rampMap(steps: { label: string; hex: string }[]): Ramp {
  const out: Ramp = {};
  for (const s of steps) out[s.label] = s.hex;
  return out;
}

function contrast(a: string, b: string): number {
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return 0;
  return wcagContrast(pa, pb);
}

// Walk the ramp until the step clears AA against `against`, starting at
// `startStep` and moving away from it (darker in light mode, lighter in
// dark mode). Returns the first step that passes, or the most extreme step
// if none does.
//
// This exists because a fixed step cannot hold across hues. Yellow at step
// 700 sits at 3.6:1 on its own tint while blue at the same step clears 7:1
// — yellow's ramp simply does not darken as fast. Picking the step by
// contrast rather than by number is the difference between reporting an
// accessibility problem and not having one.
function solveTextStep(ramp: Ramp, startStep: string, against: string, mode: ColorMode): string {
  const start = SCALE_LABELS.indexOf(startStep);
  // Light mode: text sits on a pale tint, so darken (walk toward 950).
  // Dark mode: text sits on a deep tint, so lighten (walk toward 50).
  const step = mode === "light" ? 1 : -1;
  let best = startStep;
  for (let i = start; i >= 0 && i < SCALE_LABELS.length; i += step) {
    best = SCALE_LABELS[i];
    if (contrast(ramp[best], against) >= AA_NORMAL) return best;
  }
  return best;
}

/**
 * Resolve every semantic role for one mode.
 *
 * `group` is the primitive group name used in the ref path, so the DTCG
 * export can alias straight at it.
 */
export function resolveSemantic(
  config: WizardConfig,
  mode: ColorMode,
): SemanticSet {
  const neutral = rampMap(
    generateNeutralScale(config.neutral.light.hex, config.neutral.dark.hex, mode),
  );
  const primary = rampMap(generateScale(config.brandColor[mode].hex));

  const surface = SURFACE[mode];
  const text = TEXT[mode];
  const border = BORDER[mode];
  const tone = TONE[mode];

  const out: SemanticSet = {};
  const put = (role: string, group: string, ramp: Ramp, step: string) => {
    out[role] = { ref: `${group}.${step}`, hex: ramp[step] };
  };

  // Surfaces
  put("bg.base", "neutral", neutral, surface.base);
  put("bg.subtle", "neutral", neutral, surface.subtle);
  put("bg.raised", "neutral", neutral, surface.raised);

  // Text, and the icon roles that shadow it. Icons start aliased to text
  // because that is correct on day one and they diverge later (a muted icon
  // often needs more weight than muted text). Keeping them as separate
  // tokens now means that divergence is a value change, not a refactor.
  put("text.primary", "neutral", neutral, text.primary);
  put("text.secondary", "neutral", neutral, text.secondary);
  put("text.muted", "neutral", neutral, text.muted);
  put("icon.primary", "neutral", neutral, text.primary);
  put("icon.secondary", "neutral", neutral, text.secondary);
  put("icon.muted", "neutral", neutral, text.muted);

  // Borders
  put("border.subtle", "neutral", neutral, border.subtle);
  put("border.default", "neutral", neutral, border.default);
  put("border.strong", "neutral", neutral, border.strong);

  // Accent (brand-driven interactive surfaces). accent.text sits on
  // accent.subtle, so its step is solved rather than assumed.
  put("accent.default", "primary", primary, tone.solid);
  put("accent.hover", "primary", primary, tone.hover);
  put("accent.subtle", "primary", primary, tone.subtle);
  put(
    "accent.text",
    "primary",
    primary,
    solveTextStep(primary, tone.text, primary[tone.subtle], mode),
  );

  // Text sitting on the solid accent: solved from contrast, not chosen.
  // dotColor returns whichever of black/white reads better on the input.
  const onAccent = dotColor(primary[tone.solid]);
  out["text.onAccent"] = { ref: onAccent === "#ffffff" ? "white" : "black", hex: onAccent };

  // Optional accents get the same three-part treatment as a status, so a
  // secondary colour is usable the moment it is added rather than being a
  // swatch that drives nothing.
  const accents = [
    ...config.secondaryColors.map((a, i) => [`secondary-${i + 1}`, a] as const),
    ...config.tertiaryColors.map((a, i) => [`tertiary-${i + 1}`, a] as const),
  ];
  for (const [name, accent] of accents) {
    const ramp = rampMap(generateScale(accent[mode].hex));
    put(`${name}.default`, name, ramp, tone.solid);
    put(`${name}.subtle`, name, ramp, tone.subtle);
    put(`${name}.text`, name, ramp, solveTextStep(ramp, tone.text, ramp[tone.subtle], mode));
  }

  // Status roles: solid, tinted background, readable text on that tint.
  // The text step is solved per status — yellow needs to go considerably
  // darker than blue to clear the same ratio on its own tint.
  for (const key of STATUS_KEYS) {
    const ramp = rampMap(generateScale(config.statusColors[key][mode].hex));
    put(`${key}.default`, key, ramp, tone.solid);
    put(`${key}.subtle`, key, ramp, tone.subtle);
    put(`${key}.text`, key, ramp, solveTextStep(ramp, tone.text, ramp[tone.subtle], mode));
  }

  return out;
}

/** Every role id, stable order. Useful for rendering and for tests. */
export function semanticRoleIds(): string[] {
  const base = [
    "bg.base", "bg.subtle", "bg.raised",
    "text.primary", "text.secondary", "text.muted", "text.onAccent",
    "icon.primary", "icon.secondary", "icon.muted",
    "border.subtle", "border.default", "border.strong",
    "accent.default", "accent.hover", "accent.subtle", "accent.text",
  ];
  const status = STATUS_KEYS.flatMap((k: StatusKey) => [
    `${k}.default`, `${k}.subtle`, `${k}.text`,
  ]);
  return [...base, ...status];
}
