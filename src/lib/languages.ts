// Design languages.
//
// A language is a *preset of token values*, not a separate UI build. The
// same components render all four; only the tokens underneath change. That
// constraint is the point: if a language ever needs its own markup, the
// tokens are not actually driving the system and the whole premise is
// wrong.
//
// A language changes *shape* only: radius, elevation, border weight,
// density. Colour, fonts and the type ratio are the user's choices and a
// preset must never overwrite them — picking "Brutal" shows their brand and
// their typeface in a brutal shape, not somebody else's. The compositions
// exist to show what the user selected, styled four ways.

import type { LayoutConfig } from "@/lib/layout/scale";

export type LanguageId = "refined" | "editorial" | "brutal" | "soft";

export type Language = {
  id: LanguageId;
  label: string;
  note: string;
  layout: Omit<LayoutConfig, "baseUnit">;
};

export const LANGUAGES: Language[] = [
  {
    id: "refined",
    label: "Refined",
    note: "Modest radius, layered shadow, hairline borders. Restrained product UI.",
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
    note: "Square corners, no shadow, generous space. The layout gets out of the way.",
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
    layout: {
      density: "default",
      radiusScale: 2,
      elevationStyle: "soft",
      borderWidth: 0,
    },
  },
];

/** Which language the current config matches, if any. */
export function activeLanguage(layout: LayoutConfig): LanguageId | null {
  const match = LANGUAGES.find(
    (l) =>
      l.layout.density === layout.density &&
      l.layout.radiusScale === layout.radiusScale &&
      l.layout.elevationStyle === layout.elevationStyle &&
      l.layout.borderWidth === layout.borderWidth,
  );
  return match?.id ?? null;
}
