// Font families and curated pairings.
//
// Deliberately a short, opinionated list. A dropdown of 1,600 Google fonts
// is a search problem, not a design system — and picking a pairing that
// works is the part that takes judgment. Each family is loaded once in
// layout.tsx via next/font (self-hosted, subset, no layout shift) and
// exposed as a CSS variable; a pairing just points the three role slots at
// three of those variables.

export type FontId =
  | "inter"
  | "instrumentSerif"
  | "spaceGrotesk"
  | "dmSans"
  | "jetbrainsMono";

export type FontFamily = {
  id: FontId;
  label: string;
  /** CSS variable declared by next/font in layout.tsx. */
  cssVar: string;
  /** Fallback stack appended after the loaded family. */
  fallback: string;
};

const SANS_FALLBACK = "ui-sans-serif, system-ui, sans-serif";
const SERIF_FALLBACK = "ui-serif, Georgia, serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, monospace";

export const FONT_FAMILIES: Record<FontId, FontFamily> = {
  inter: { id: "inter", label: "Inter", cssVar: "--font-inter", fallback: SANS_FALLBACK },
  instrumentSerif: {
    id: "instrumentSerif",
    label: "Instrument Serif",
    cssVar: "--font-instrument-serif",
    fallback: SERIF_FALLBACK,
  },
  spaceGrotesk: {
    id: "spaceGrotesk",
    label: "Space Grotesk",
    cssVar: "--font-space-grotesk",
    fallback: SANS_FALLBACK,
  },
  dmSans: { id: "dmSans", label: "DM Sans", cssVar: "--font-dm-sans", fallback: SANS_FALLBACK },
  jetbrainsMono: {
    id: "jetbrainsMono",
    label: "JetBrains Mono",
    cssVar: "--font-jetbrains-mono",
    fallback: MONO_FALLBACK,
  },
};

export type PairingId = "neutral" | "editorial" | "geometric" | "humanist";

export type Pairing = {
  id: PairingId;
  label: string;
  /** One line on when to reach for it. */
  note: string;
  heading: FontId;
  body: FontId;
  mono: FontId;
};

export const PAIRINGS: Pairing[] = [
  {
    id: "neutral",
    label: "Inter / Inter",
    note: "One family throughout. Gets out of the way; the safe default for dense product UI.",
    heading: "inter",
    body: "inter",
    mono: "jetbrainsMono",
  },
  {
    id: "editorial",
    label: "Instrument Serif / Inter",
    note: "Serif headings against a neutral body. Reads considered, works when there is real prose.",
    heading: "instrumentSerif",
    body: "inter",
    mono: "jetbrainsMono",
  },
  {
    id: "geometric",
    label: "Space Grotesk",
    note: "Quirky geometric sans with tight apertures. Distinctive, best in small doses.",
    heading: "spaceGrotesk",
    body: "spaceGrotesk",
    mono: "jetbrainsMono",
  },
  {
    id: "humanist",
    label: "DM Sans",
    note: "Warm geometric humanist. Friendly without being soft; good for consumer surfaces.",
    heading: "dmSans",
    body: "dmSans",
    mono: "jetbrainsMono",
  },
];

/** CSS font-family value for a slot, e.g. `var(--font-inter), ui-sans-serif, …`. */
export function fontStack(id: FontId): string {
  const f = FONT_FAMILIES[id];
  return `var(${f.cssVar}), ${f.fallback}`;
}

export function pairingById(id: PairingId): Pairing {
  return PAIRINGS.find((p) => p.id === id) ?? PAIRINGS[0];
}
