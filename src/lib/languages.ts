// Design languages.
//
// A language is a *preset of token values*, not a separate UI build. The
// same components render all four; only the tokens underneath change. That
// constraint is the point: if a language ever needs its own markup, the
// tokens are not actually driving the system and the whole premise is
// wrong.
//
// Colour is deliberately absent. Brand colour is the user's; a language
// changes how the system is shaped, not what it is coloured.

import type { LayoutConfig } from "@/lib/layout/scale";
import type { TypeConfig } from "@/types/wizard";

export type LanguageId = "refined" | "editorial" | "brutal" | "soft";

export type Language = {
  id: LanguageId;
  label: string;
  note: string;
  type: Pick<TypeConfig, "headingFont" | "bodyFont" | "ratio">;
  layout: Omit<LayoutConfig, "baseUnit">;
};

export const LANGUAGES: Language[] = [
  {
    id: "refined",
    label: "Refined",
    note: "Restrained product UI. Modest radius, layered shadow, hairline borders.",
    type: { headingFont: "Inter", bodyFont: "Inter", ratio: 1.25 },
    layout: {
      density: "default",
      radiusScale: 1,
      elevationStyle: "soft",
      borderWidth: 1,
    },
  },
  {
    id: "editorial",
    label: "Editorial",
    note: "Serif headings, square corners, no shadow. Space and type do the work.",
    type: { headingFont: "Instrument Serif", bodyFont: "Inter", ratio: 1.333 },
    layout: {
      density: "roomy",
      radiusScale: 0,
      elevationStyle: "none",
      borderWidth: 1,
    },
  },
  {
    id: "brutal",
    label: "Brutal",
    note: "Heavy borders, hard offset shadow, no rounding. Graphic rather than atmospheric.",
    type: { headingFont: "Space Grotesk", bodyFont: "Space Grotesk", ratio: 1.25 },
    layout: {
      density: "roomy",
      radiusScale: 0,
      elevationStyle: "hard",
      borderWidth: 3,
    },
  },
  {
    id: "soft",
    label: "Soft",
    note: "Generous rounding, no borders, gentle elevation. Reads friendly and consumer.",
    type: { headingFont: "DM Sans", bodyFont: "DM Sans", ratio: 1.2 },
    layout: {
      density: "default",
      radiusScale: 2,
      elevationStyle: "soft",
      borderWidth: 0,
    },
  },
];

/** Which language the current config matches, if any. */
export function activeLanguage(
  type: TypeConfig,
  layout: LayoutConfig,
): LanguageId | null {
  const match = LANGUAGES.find(
    (l) =>
      l.type.headingFont === type.headingFont &&
      l.type.bodyFont === type.bodyFont &&
      l.type.ratio === type.ratio &&
      l.layout.density === layout.density &&
      l.layout.radiusScale === layout.radiusScale &&
      l.layout.elevationStyle === layout.elevationStyle &&
      l.layout.borderWidth === layout.borderWidth,
  );
  return match?.id ?? null;
}
