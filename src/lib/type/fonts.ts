// Fonts for the generated system.
//
// Two different loading mechanisms are in play, on purpose:
//
//   - The *app's own* UI runs on Inter and JetBrains Mono, loaded by
//     next/font in layout.tsx: self-hosted, subset, no layout shift.
//   - The *generated system* can use any Google family, which next/font
//     cannot do — it needs the family names at build time. So those load
//     at runtime through the Google Fonts CSS API.
//
// The trade is deliberate. Restricting the user to a handful of bundled
// families would be the tidier build, but the whole point of this section
// is that it produces *their* system, not ours. Runtime loading costs one
// external stylesheet request and a brief swap; unlimited choice is worth
// it. Note this does mean the picker talks to Google's CDN.
//
// The family list itself lives in /public/google-fonts.json (~80KB, 1609
// latin families, popularity-sorted) and is fetched on demand when the
// picker opens, so it never enters the JS bundle.

export type FontCategory = "sans" | "serif" | "display" | "hand" | "mono";

/** One family as stored in /public/google-fonts.json. Keys are short to
 *  keep the payload small: n = name, c = category, w = weights. */
export type FontMeta = { n: string; c: FontCategory; w: number[] };

export const CATEGORY_LABELS: Record<FontCategory, string> = {
  sans: "Sans",
  serif: "Serif",
  display: "Display",
  hand: "Handwriting",
  mono: "Mono",
};

const FALLBACKS: Record<FontCategory, string> = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  serif: "ui-serif, Georgia, serif",
  display: "ui-sans-serif, system-ui, sans-serif",
  hand: "cursive",
  mono: "ui-monospace, SFMono-Regular, monospace",
};

// Weights the generated system asks for. Anything the family lacks is
// snapped to its nearest available weight when building the request.
export const NEEDED_WEIGHTS = [400, 500, 600, 700];

/** CSS font-family value for a family name. Quoted, with a fallback. */
export function fontStack(family: string, category: FontCategory = "sans"): string {
  return `"${family}", ${FALLBACKS[category]}`;
}

/** Nearest weight a family actually ships, so requests never 404. */
export function nearestWeight(available: number[], want: number): number {
  if (!available.length) return 400;
  return available.reduce((best, w) =>
    Math.abs(w - want) < Math.abs(best - want) ? w : best,
  );
}

/**
 * Google Fonts CSS API URL for a set of families.
 *
 * One request for all of them — the API takes repeated `family` params, and
 * batching avoids a waterfall of stylesheet loads as the user tries
 * pairings.
 */
export function googleFontsHref(
  families: { family: string; weights: number[] }[],
): string | null {
  const unique = new Map<string, number[]>();
  for (const f of families) {
    if (!f.family) continue;
    if (!unique.has(f.family)) unique.set(f.family, f.weights);
  }
  if (unique.size === 0) return null;

  const params = [...unique.entries()]
    .map(([family, weights]) => {
      const wanted = [...new Set(NEEDED_WEIGHTS.map((w) => nearestWeight(weights, w)))].sort(
        (a, b) => a - b,
      );
      return `family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@${wanted.join(";")}`;
    })
    .join("&");

  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}

// Presets: a starting point, not a limit. These are pairings that work,
// which is the part that takes judgment — the picker underneath them can
// reach all 1,609 families.
export type Pairing = {
  id: string;
  label: string;
  note: string;
  heading: string;
  body: string;
  mono: string;
};

export const PAIRINGS: Pairing[] = [
  {
    id: "neutral",
    label: "Inter / Inter",
    note: "One family throughout. Gets out of the way; the safe default for dense product UI.",
    heading: "Inter",
    body: "Inter",
    mono: "JetBrains Mono",
  },
  {
    id: "editorial",
    label: "Instrument Serif / Inter",
    note: "Serif headings against a neutral body. Reads considered, works when there is real prose.",
    heading: "Instrument Serif",
    body: "Inter",
    mono: "JetBrains Mono",
  },
  {
    id: "geometric",
    label: "Space Grotesk",
    note: "Quirky geometric sans with tight apertures. Distinctive, best in small doses.",
    heading: "Space Grotesk",
    body: "Space Grotesk",
    mono: "JetBrains Mono",
  },
  {
    id: "humanist",
    label: "DM Sans",
    note: "Warm geometric humanist. Friendly without being soft; good for consumer surfaces.",
    heading: "DM Sans",
    body: "DM Sans",
    mono: "JetBrains Mono",
  },
];

let cache: Promise<FontMeta[]> | null = null;

/** Fetch the family list once per session. */
export function loadFontList(): Promise<FontMeta[]> {
  cache ??= fetch("/google-fonts.json")
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => [] as FontMeta[]);
  return cache;
}
