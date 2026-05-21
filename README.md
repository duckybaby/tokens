# tokens.shankar.design

A guided design token generator that takes designers from a single brand color to a complete, accessible, production-ready token set. No AI processing, no ongoing costs. Pure frontend logic with OKLCH color science.

Live at: `tokens.shankar.design`
Shareable URLs: `tokens.shankar.design/{nanoid}`

Part of the Duck's Lab series. All projects live at `<project>.shankar.design`.

## What this is

A stepped wizard that walks designers through building a complete design token architecture. Pick your colors, choose your naming convention, configure your scales, and download production-ready JSON. Every color pairing is AA-checked. Dark mode is generated using OKLCH perceptual uniformity with contrast-first calculations.

## What this is not

- Not a color picker (Coolors, Adobe Color already exist)
- Not a naming tool (namedesigntokens.guide exists)
- Not a Style Dictionary wrapper
- Not an AI tool (zero API calls, runs forever for free)

This is the tool that generates what comes before Style Dictionary. The source-of-truth token JSON that feeds into everything else.

## Tech stack

| Layer | Library | Why |
|---|---|---|
| Color space math | `culori` | OKLCH conversions, WCAG contrast, gamut mapping, interpolation |
| Contrast targeting | `apcach` | Generate colors that hit exact contrast ratios against any background |
| Palette harmonies | `pro-color-harmonies` | OKLCH-native harmony generation |
| Ramp generation | `@14ch/color-palette-generator` | Full shade ramps with light/dark text color mapping |
| Short IDs | `nanoid` | Compact shareable URL codes |
| Persistence | Firebase Firestore | Free tier: 1GB storage, 50k reads/day |
| Frontend | Next.js (App Router, TypeScript) | SSR for shareable URL OG tags, SPA wizard |
| Styling | Tailwind CSS | Utility-first, dogfoods our own token output |
| Hosting | Firebase App Hosting | Auto-deploy on push, supports Next.js SSR |

All libraries are MIT licensed, free, and run client-side.

## User flow

The wizard runs in 11 steps.

1. **Brand color**: pick a primary brand color. Displayed in both OKLCH and RGB. Every color shown anywhere in the tool always shows both formats.
2. **Status colors**: auto-generate info, success, warning, error from the brand hue. User can override each.
3. **More colors?**: optional palette harmonies (complementary, analogous, triadic, split-complementary, tetradic) for 2-7 total brand/accent colors.
4. **Framework**: pick a naming convention (Material 3, Radix, Tailwind, W3C DTCG, or custom). Determines token names, role labels, output structure, and whether semantic aliases are generated.
5. **Role mapping**: assign colors to roles (primary, secondary, tertiary, neutral). Neutral is auto-generated as a brand-tinted gray scale.
6. **Interaction states**: configure hover, pressed, focus, disabled for each interactive color. Starting values use OKLCH lightness shifts and `apcach` contrast targeting.
7. **Scales**: spacing, typography, border radius, shadow/elevation, motion. Each has sensible defaults the user can adjust.
8. **Dark mode**: generated using OKLCH (see methodology below). Every pairing is AA-checked, failures flagged with a suggested fix. Labeled as "generated starting point, review these pairings."
9. **Preview**: live mini-UI (card, form, nav, toast, table) rendered entirely with the user's tokens. Light/dark toggle.
10. **Export**: download as W3C DTCG JSON, Style Dictionary JSON, Tokens Studio JSON, CSS custom properties, Tailwind config, SCSS variables, or raw JSON.
11. **Save and share**: writes to Firestore, generates a nanoid (e.g. `dkt_7xm2p`), produces a shareable URL with a forkable template page.

## Color display rules

Every color shown in the app, everywhere, always shows:
- OKLCH value: `oklch(65% 0.18 250)`
- RGB hex value: `#3B82F6`

Displayed as a toggle or stacked. Click either value to copy it. OKLCH is the primary working space, RGB is the familiar reference.

This applies to color pickers, palette swatches, ramp steps, state colors, preview elements, export previews, and the shareable template page.

## Accessibility (AA compliance)

Every generated color pairing is checked against WCAG 2.1 AA in real time:

- **Normal text** (below 18pt / 24px): requires 4.5:1
- **Large text** (18pt+ bold or 24px+ regular): requires 3:1
- **UI components** (borders, icons, focus indicators): requires 3:1

Contrast is calculated using `culori`'s `wcagContrast()` on sRGB values (WCAG is defined in sRGB, not OKLCH).

Every pairing shows the ratio, a pass/fail badge, and (on failure) the nearest passing alternative. Fix suggestions use `apcach` to calculate the exact OKLCH lightness that hits the target ratio while keeping chroma and hue constant.

## Dark mode generation methodology

Dark mode is not simple ramp inversion. The tool uses these rules:

1. **Surface colors**: start at L=0.12-0.15 for the base. Each elevation level adds 5-8% lightness. Surfaces are tinted toward the brand hue with very low chroma (C=0.005-0.01) for subtle warmth.
2. **Text colors**: primary text at L=0.93 (off-white, not pure white). Secondary at L=0.7. Tertiary at L=0.5. Pure white is never used for body text.
3. **Brand/accent colors**: same hue. Lightness adjusted to maintain the same contrast ratio against the dark surface as the light-mode version had against the light surface. Chroma reduced 10-20% to prevent the neon effect.
4. **Interaction states**: recalculated from scratch using `apcach` against the dark surfaces. Not derived from light mode states.
5. **Shadows to elevation**: drop shadows replaced with surface lightness tokens. Names stay the same, values change from `box-shadow` to `background-color` with increased lightness.
6. **Status colors**: adjusted per-color. Warm colors (warning, error) need less chroma reduction than cool colors (info, success) on dark backgrounds. Each is AA-checked independently.

## Project structure

```
tokens/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Wizard home
│   │   ├── [id]/page.tsx         # Shareable template page (SSR for OG tags)
│   │   └── browse/page.tsx       # Gallery
│   ├── components/
│   │   ├── wizard/               # Wizard step components
│   │   ├── preview/              # Live UI preview components
│   │   ├── color/                # Color display and picker components
│   │   └── shared/               # Layout, navigation, etc.
│   ├── lib/
│   │   ├── color/                # Color generation (ramp, darkMode, contrast, harmony, states)
│   │   ├── tokens/               # Naming, export formats (DTCG, Style Dictionary, etc.)
│   │   ├── firebase.ts           # Firestore read/write (Phase 4)
│   │   └── nanoid.ts             # ID generation
│   └── types/                    # Shared TypeScript types
├── public/
├── CLAUDE.md                     # Living context doc for Claude Code sessions
├── README.md
└── package.json
```

## Firestore data model

```
Collection: tokenSets
Document ID: nanoid (e.g., "dkt_7xm2p")

{
  id, createdAt, updatedAt,
  config: { brandColor, statusColors, additionalColors, framework,
            customNaming, roleMapping, interactionStates,
            spacing, typography, borderRadius, elevation, motion },
  output: { lightMode, darkMode, contrastReport },
  meta: { name, isPublic, forkCount, forkedFrom }
}
```

Complete token sets are roughly 3-5KB. Firebase free tier (1GB) holds 200,000+ saved sets.

## Pages

- **`/`**: wizard home
- **`/{nanoid}`**: shareable template page (SSR for OG tags, "Fork this" button)
- **`/browse`**: gallery of publicly saved sets, filterable by framework, color count, dark mode support

## Hosting and cost controls

Hosted on Firebase App Hosting (Blaze plan required, pay-as-you-go). For the expected traffic, costs should sit comfortably in the free tier.

Cost-safety layers (all planned for Phase 4):
1. **Firebase App Check**: blocks Firestore reads from anything that isn't our real deployed frontend. Stops scrapers cold at Google's edge before they count against quota.
2. **Firestore security rules**: reads only on `isPublic == true`, fetch by ID only, no collection-level queries, size limits on writes.
3. **Budget kill-switch**: Pub/Sub budget alert → Cloud Function disables billing on the project at 100% of cap. Site goes offline rather than ever charging beyond the cap.
4. **robots.txt + per-page meta**: indexing on `/` and `/browse`, opt-in indexing per `isPublic` flag for individual sets.

## Build phases

- **Phase 1** (core color engine): color picker with OKLCH/RGB display, shade ramp generation, AA contrast checking, dark mode methodology
- **Phase 2** (wizard flow): step-by-step UI, brand → status → palette → framework → roles → interaction states → scales
- **Phase 3** (preview and export): live mini-UI preview, light/dark toggle, all seven export formats, downloads
- **Phase 4** (persistence and sharing): Firestore integration, nanoid URLs, template page, fork, browse gallery, App Check, security rules, budget kill-switch
- **Phase 5** (polish): responsive design (tablet+), onboarding hints, edge cases (gamut clipping, extreme chroma), perf (debounced color calc), SEO and OG tags

## Development

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

See `CLAUDE.md` for the living context doc, decisions log, and current status.
