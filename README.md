# tokens.shankar.design

A design token generator. Pick colour, type and layout; watch a real product
screen restyle itself as you do; export Figma variables.

Work in progress. See [Status](#status) for what is done and what is next.

Runs entirely in the browser. No backend, no accounts, no AI, no per-request
cost. Part of the Duck's Lab series (`<project>.shankar.design`).

---

## The argument

> A colour that passes 4.5:1 on white does not pass on a dark surface. So one
> value per colour is structurally broken. Every colour needs a value per mode.

Most token tools hand you a palette and call it a design system. A palette is
`blue.500`. A design system is `accent.default`, `text.onAccent`,
`border.subtle` — roles that resolve differently in light and dark, and that
a product can actually be built against.

This tool generates the second thing, and the decisions it makes along the way
are the point of it.

---

## Ideas worth stealing

Each of these is a place where the obvious implementation is wrong. They are
the reason the repo exists.

**Colour values are per mode, and the mapping is not symmetric.** In light
mode a raised card is the *same colour* as the page and is separated by a
border. In dark mode borders recede, so elevation becomes lightness and a
raised surface is *lighter* than the page. Flipping a ramp does not produce
this; it has to be stated per mode. See `lib/tokens/semantic.ts`.

**Contrast is solved, not reported.** A fixed step cannot hold across hues:
yellow at step 700 sits at 3.6:1 on its own tint while blue at the same step
clears 7:1, because yellow's ramp does not darken as fast. `solveTextStep`
walks the ramp until AA clears. Text on a solid accent picks black or white by
measuring, not by assuming. Reporting a contrast failure is what every other
tool does; not having one is different.

**Leading and tracking are derived per step.** They are optical properties of
*size*, not constants of a family. `1.5` is right for 16px body and badly
wrong for a 48px display line. Leading follows a hyperbolic curve in size,
tracking a linear one that crosses zero just above body size. See
`lib/type/scale.ts`.

**Spacing is linear at the small end and geometric at the large end.** A flat
4px ladder gives twenty interchangeable steps between 4 and 80 and none of the
useful large ones. Component padding and page rhythm want different
resolutions.

**Nested radii are concentric.** An inner radius must be the outer radius
minus the gap between them, or the two curves visibly drift apart. This is the
detail that separates a system that looks considered from one that looks
approximately right.

**A design language changes shape, never content.** Editorial, Brutal and Soft
set radius, elevation, border weight and density. They never touch your fonts
or your colours — the compositions exist to show *your* selections styled
three ways, not to swap in someone else's taste.

---

## Architecture

Every engine is a pure function of `config`. None imports UI, none imports
another's UI, so sections can be reordered or relabelled freely.

```
config ──→ color/ramp ──→ tokens/semantic ──┐
config ──→ type/scale ──────────────────────┼──→ tokens/resolve ──→ compositions
config ──→ layout/scale ────────────────────┘
languages ──patches──→ config.layout
```

`resolveSystem(config, mode)` is the single door. Compositions import that and
nothing else — if a composition ever needs `config`, the tokens are not really
driving it.

**The compositions are the proof, not decoration.** There is no hardcoded
colour, size, radius or shadow anywhere in `components/compositions`. They use
inline styles rather than utility classes because the values are
runtime-derived, and `radius: 7px` computed from a slider cannot be a class.
If a design language ever needed its own markup, the premise would be broken.

**Canvas contract: 1280×720.** The Studio Display's glass is exactly
5120×2880, so a 16:9 canvas fills it with no letterboxing. Compositions are
authored to that box and scaled to fit; content past 720 is clipped, because a
screen in a product shot does not scroll.

---

## Verification

`/check` runs assertions inside a server component, so a broken mapping fails
`next build`. No test runner, no extra dependency, and it gets alias
resolution for free — a standalone script cannot resolve the `@/` paths.

It covers: every semantic role resolving in both modes, the light/dark
elevation asymmetry, AA on body text, text-on-accent and every status-on-tint
pairing, and that stored choices (accents, renamed statuses) actually reach
the render layer. That last one is the wiring that rots silently — add a
config field, forget to consume it, and the control looks broken with no
error anywhere.

---

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16, App Router | See `AGENTS.md` — this version has breaking changes |
| Colour maths | `culori` | Hex parsing, WCAG contrast, HSL and OKLCH conversion |
| Dark variants | `@ant-design/colors` | HSV ramp tuned per theme and background; mature, and it matches designer expectations where our own attempts did not |
| State | `zustand` + `persist` | Config is the single source of truth, saved to localStorage |
| Styling | Tailwind v4 | For the tool's own chrome only. Generated systems use inline styles |
| Fonts | `next/font` for the app, Google Fonts CSS API for generated systems | next/font needs family names at build time; users pick from 1,609 |
| Export | Hand-rolled DTCG + zip | No dependency for a few hundred lines |

Colour is hex end to end. OKLCH lives only inside the picker, which
gamut-maps to sRGB on the way out — an earlier OKLCH-native model produced
values that did not match what designers expected.

---

## Status

**Done.** Colour (per mode, with auto-derivation and manual override), 29
semantic roles, type scale and any Google font pairing, layout scale, three
design languages, three token-driven compositions, Figma variable export
(verified importing), localStorage persistence, the Apple-style shell.

**Next.** Redesign the compositions to the 1280×720 canvas — they predate it
and currently overflow. Then CSS custom properties export, semantic tokens in
the export (only primitives ship today), and the written thesis layer.

**Deliberately cut.** Firestore, shareable URLs, a browse gallery, fork, auth,
monetisation, a naming-convention chooser, dark mode for the tool's own
chrome. Some of these were built and removed; see the decisions log in
`CLAUDE.md` for why.

---

## Development

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. `/check` shows the self-check, `/preview` shows the
compositions without surrounding chrome.

`CLAUDE.md` is the living context doc: current status, the full decisions log,
and the UX principles. Read it before changing anything — most of the
non-obvious code has a decision behind it recorded there.
