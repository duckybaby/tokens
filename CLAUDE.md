@AGENTS.md

# tokens.shankar.design — Claude context

This is the living context doc. Update the **Current status** and **Decisions log** sections at the end of any session that ships meaningful work, so the next session can pick up cold.

---

## Goal (decided 2026-07-26, read this first)

This is a **credibility artifact**, not a growth play. Two aims:

1. Demonstrate deep design-systems judgment — not just building a system, but building one that *works*. Colour is the anchor, type and layout support it.
2. Give designers and devs a real starting point: pick colour + type + layout, see it rendered as actual product UI, export JSON for Figma and CSS for code.

Audience: **heads of design, and founders/CEOs of 150-200 person companies.** They skim. They evaluate judgment, not craft minutiae.

Time horizon: a **3-year artifact** ("I built this in 2026 — imagine now"). No launch date. Durability and provenance matter more than speed; the public commit history is part of the evidence.

Adoption is explicitly **not** the goal. If nobody uses it, fine — it costs nothing to host. This replaces a traditional portfolio: executed ideas that solve real designer pain, not case studies of company work. Sibling precedent: `ui.shankar.design` ("The History of UI · a field guide to interface design").

Consequences: no gallery, no fork, no auth, no monetisation, no growth loop. Do not optimise for users. Optimise for *legible expertise*. The thesis must be stated, not just implemented.

**The thesis, in one line:** a colour that passes 4.5:1 on white does not pass on a dark surface, so one value per colour is structurally broken — every colour needs a value per mode.

---

## Project summary

A design token generator. Pick colour, type and layout; watch a real product screen restyle itself; export Figma variables and CSS. Pure client-side hex maths, no backend, no per-request cost, no AI.

Live at `tokens.shankar.design`. Part of the Duck's Lab series (`<project>.shankar.design`).

`README.md` is the public-facing doc and is current as of 2026-07-27. It carries the argument, the ideas worth stealing, the architecture and the status. This doc carries the working detail: decisions log, UX principles, and what is half-built. Keep both current — the README is part of the credibility artifact, so a stale one costs more than a missing one.

---

## Current status

**The token engines are complete and the shell is rebuilt. What remains is designing the compositions properly, and the export.**

Everything is a pure function of `config`, resolved through one door:

```
config ──→ color/ramp ──→ tokens/semantic ──┐
config ──→ type/scale ──────────────────────┼──→ tokens/resolve ──→ compositions
config ──→ layout/scale ────────────────────┘
languages ──patches──→ config.layout
```

`resolveSystem(config, mode)` is the only thing compositions import. If a
composition ever needs `config`, the tokens are not driving it.

**Engines (done)**
- **Colour**: per-mode `{ light, dark }` on every colour. Non-default mode auto-derives via `@ant-design/colors` and stays in sync until "Edit manually". `colorModes { light, dark, default, auto }`.
- **Semantic**: 29 roles per mode (`bg.*`, `text.*`, `icon.*`, `border.*`, `accent.*`, four statuses × default/subtle/text, plus accents). Each carries `{ ref, hex }` so DTCG can emit real aliases. Light and dark are mapped separately on purpose. `solveTextStep` walks the ramp until AA clears rather than hardcoding a step.
- **Type**: 9 steps from base size + ratio, with leading and tracking derived per step. 11 semantic type roles. Any Google family (1,609, `/public/google-fonts.json`, loaded at runtime via the CSS API).
- **Layout**: hybrid spacing (linear low, geometric high), concentric `nestedRadius`, elevation as shadow on light and surface lightness on dark.
- **Languages**: Editorial / Brutal / Soft. Shape only — never touches fonts or colour. Editorial is the default, and the choice is stored.
- **Figma export**: per-mode DTCG with Figma's structured colour value. Verified importing. Primitive layer only.

**Shell (done)**
80% stage / 5vw gutter / 20% choices, 5vh padding. Stage is a `#f4f4f4` container holding a Studio Display bezel; the composition renders *under* the transparent glass on a fixed **1280×720** canvas, clipped not scrolled. Style dropdown and pagination sit inside the stage container. Mobile drops the stage entirely. Site chrome is light only.

**Compositions (stubbed)**
`Homepage`, `Dashboard`, `Elements` exist and are fully token-driven, but were written before the 1280×720 canvas so they overflow and get clipped. **This is the next real work.**

**Not built**
- CSS custom properties export (DTCG works; devs cannot consume DTCG)
- Semantic tokens in the export (only primitives ship today)
- The hero — placeholder copy in `AppShell`
- Firestore, sharing, gallery: all cut. Not coming back.

**Verification**: `/check` runs assertions in a server component, so a broken
mapping fails `next build`. It covers role resolution, the light/dark
asymmetry, AA on every text-on-surface pairing, and that stored choices
(accents, status labels) actually reach the render layer.

### Build order

1. ~~Strip frameworks~~ done. One canonical 50-950 scale.
2. ~~Semantic alias layer~~ done.
3. ~~Type tokens~~ done.
4. ~~Layout tokens~~ done.
5. ~~Shell~~ done — rebuilt Apple-style.
6. ~~Design languages~~ done.
7. **Compositions** — redesign to the 1280×720 canvas. Next.
8. **Export** — DTCG + CSS custom properties.
9. **Thesis layer** — inline reasoning plus the written piece. The decisions log below is most of the content and is still invisible on the site.

## UX design principles

These were established during the Framework step iteration (2026-05-24). Every future screen must follow them. The user iterates each screen pedantically until they can vouch for every element.

1. **Single-focus hierarchy.** One hero element per level. Title is the focal point, everything else supports it. No competing elements at the same visual weight.
2. **Output left, input right (reversed 2026-07-27).** The stage is pinned on the left at 80%; choices scroll on the right at 20%. Selections read as *controls* when they sit beside the thing they control, and the Apple product-page arrangement puts the product first. The original rule had it the other way round; the pinned stage is what changed it.
3. **Simplicity over cleverness.** A plain radio list beats radio cards. Remove visual noise until only the essential remains. If an element doesn't earn its place, delete it.
4. **Content-first sizing.** Don't center content in a narrow column on desktop. Use the full width. Cap only for ultrawides (3840px). Scale elements to 125% for readability on modern screens.
5. **Consistent color language.** UI primary, decorative gradient, hover accents, and focus rings all use the same purple (#3B1560). One color, not two similar-but-different shades fighting each other.
6. **Hover informs, doesn't overwhelm.** Left accent bar + gradient wash. No border wrapping, no card-ification, no layout shift. The hover tells you what you're about to interact with without changing the page structure.
7. **Motion is purposeful.** Button hover: 300ms glow + scale (physical feedback). Grainient: atmospheric life. If an animation isn't graceful or purposeful, remove it (the stepper shimmer died for this reason).
8. **No steps at all (2026-07-27).** 11 steps → 6 → one scrolling page. A stepper implies a wrong order and dead placeholders read as abandonment. Sections are anchors; everything is reachable at once.
9. **Light, plain, and out of the way (replaced the frosted-glass rule 2026-07-27).** The grainient and the frosted card are deleted. The generated system is the only thing on screen allowed to be interesting; the tool around it is white, grey and quiet. Site chrome never follows system dark mode.
10. **Every screen gets iterated until vouched for.** No "ship and fix later" for UX. The foundation (typography, color, spacing, hover states) is established once and reused on every page.
11. **Nothing pops or jumps. Everything eases.** Any element that appears, disappears, or shifts position must transition, never snap. New rows grow in and slide the rows below them down (grid-rows `0fr`→`1fr` reveal). Controls that appear (tabs, dropdowns) animate their height or fade-slide in, never jolt the content below. When a list item is removed, it collapses first, then the gap closes. The shared primitives live in `globals.css`: `reveal-down` / `reveal-up` (height), `fade-slide-in` (inline appear), plus `transition-[grid-template-rows]` for stateful open/close. Apply this everywhere by default, not just where asked.

---

## Architecture rules

These are non-negotiable. Encode them in every PR.

1. **Hex is the working space, everywhere.** All internal color math operates on hex strings, with HSL (via `culori`'s converter) used where lightness or saturation manipulation is needed. No OKLCH anywhere. This was the second simplification — earlier we kept OKLCH internal to the color engine and showed both formats in the UI, but the conversions were unreliable and the user-facing tool is hex-native end-to-end.
2. **Every color displayed shows its hex value.** Uppercase preferred (`#BD423F`). `ColorSwatch` is the only component that renders a color value with click-to-copy. Other components may show hex inline where a swatch wouldn't fit (status rows, preview blocks, ramps), but always just the hex — no OKLCH, no rgb(), no second format.
3. **Every foreground/background pairing is AA-checked in real time.** Use `culori`'s `wcagContrast()` on parsed hex. Show the ratio, pass/fail badge, and a fix suggestion on failure (nearest hex that hits the target, found via HSL-lightness binary search in `lib/color/contrast.ts`). Status colors are now user-picked, so the same audit applies to them as to brand — no structural guarantee, just the visible audit.
4. **Dark mode color generation uses `@ant-design/colors`.** Brand and status colors are run through `generate(hex, { theme: "dark", backgroundColor: "#171717" })` which returns a 10-step ramp tuned for the dark surface. We use step 6 (index 5, AD's seed-equivalent slot) as the dark variant for any seed. Surfaces and text stay as fixed hex constants — base `#171717` matching the dark `--background` in globals.css, off-white text — no algorithmic generation needed there. The earlier OKLCH-based methodology and the hex/HSL replacement attempt both proved unreliable; AD's HSV-based algorithm has been battle-tested for years and produces results that match designer expectations.
5. **No AI/LLM calls.** Anywhere. All generation is deterministic JavaScript.
6. **Exports must produce valid, parseable output** for each format (DTCG, Style Dictionary, Tokens Studio, CSS, Tailwind, SCSS, raw JSON).
7. **The preview UI uses only generated tokens.** No hardcoded colors in `components/preview/*`.
8. **Server-render the shareable template page** (`app/[id]/page.tsx`). It's the OG-tag surface for shared URLs.

---

## Writing style

Follow Ducky's writing rules for all UI copy, README, comments, and commit messages.

- Sentence case everywhere (headings, buttons, labels)
- No banned words: delve, leverage, utilize, foster, harness, seamless, robust, comprehensive, dive into, navigate, journey, unlock
- No em dashes (use commas, periods, or "and" instead)
- Direct, clear, no hype
- Active voice
- Short sentences. If a sentence has three commas, split it

---

## Tech stack and key libraries

| Library | Use | Notes |
|---|---|---|
| `next` 16 | Framework | App Router, server components for `/[id]` and `/browse`, client tree for wizard |
| `react` 19 | UI | |
| `tailwindcss` 4 | Styling | Postcss plugin, `@custom-variant dark` for class-based dark mode |
| `culori` | Color math | Hex parsing, `wcagContrast()`, HSL conversion for lightness/saturation tuning |
| `@ant-design/colors` | Dark mode variants | HSV-based 10-step ramp tuned per theme + background. Used for both brand and status dark variants in `lib/color/darkMode.ts`. |
| ~~`@uiw/react-color`~~ | (orphan) | Was the wheel picker; replaced 2026-05-27 by the culori-based OKLCH picker. Safe to remove. |
| `pro-color-harmonies` | Palette harmonies | Used for accent harmonies in upcoming Secondary/Tertiary work |
| `@14ch/color-palette-generator` | Shade ramps | Full ramp generation with light/dark text mapping |
| `ogl` | WebGL | Powers the Grainient animated background |
| `zustand` | State management | Wizard config store |
| `nanoid` | Short IDs | Prefixed with `dkt_` for shareable URLs |
| `firebase` | Persistence | Phase 4 only. Firestore + App Check |

**Important Next.js caveat**: Next 16 has breaking changes. See `AGENTS.md` — read `node_modules/next/dist/docs/` before writing Next-specific code.

---

## Decisions log

When a future session asks "why did we pick X?", the answer goes here.

- **Framework: Next.js (not Vite)**. SSR for shareable URL OG tags.
- **Package manager: pnpm**. Fast, disk-efficient.
- **Styling: Tailwind**. Fast iteration, dogfoods our own Tailwind export.
- **Hosting: Firebase App Hosting (not Vercel)**. Whole project on Firebase, auto-deploy from GitHub.
- **Billing: Blaze plan with $5 budget alert and budget kill-switch**. App Hosting requires Blaze, actual cost $0. Kill-switch via Pub/Sub → Cloud Function.
- **Scrape protection: App Check (not robots.txt)**. Phase 4.
- **Firebase setup deferred to Phase 4**. No reason to provision before we have something to persist.
- **~~OKLCH as primary, RGB as reference~~**: retired 2026-05-26 (see hex-only refactor entry below).
- **Canonical ColorValue type**: `{ hex }`. All conversions through `lib/color/value.ts` (`colorFromHex` / `colorFromCss`).
- **Fix suggestions target AA-normal (4.5:1) only**: one suggestion is clearer than four.
- **Ramp prefix stripped**: normalize to step keys "50"-"950", re-attach label at export.
- **`minimum-release-age=4320` (3 days) in `.npmrc`**: supply-chain safety.
- **pnpm 11 build-script allowlist lives in `pnpm-workspace.yaml`**: `allowBuilds` map (name → true) for 4 packages (@firebase/util, protobufjs, sharp, unrs-resolver). pnpm 11 replaced the old `onlyBuiltDependencies` array with `allowBuilds`; the legacy key was removed on 2026-05-27. First clone: `pnpm install`, then if it reports ignored builds run `pnpm approve-builds` and re-install.
- **Picker: react-colorful, not custom OKLCH sliders**: designers want familiar gradients.
- **One ramp, not two**: real design systems share one ramp, reference different steps per mode.
- **shadcn/ui set up manually, not via CLI**: registry requires auth.
- **State management: Zustand**: small, no boilerplate, slice subscriptions.
- **Wizard restructured from 11 steps to 6 (2026-05-23)**: Framework → Colors → Typography → Layout → Interactions → Finish. Framework first because it sets vocabulary.
- **Two-panel layout (2026-05-24)**: left 65% for controls, right 35% for preview. Input and output are separate concerns. Content fills width, capped at 3840px for ultrawides.
- **Simple radio list, not radio cards (2026-05-24)**: cards added visual noise. A plain list with left accent bar hover is cleaner and reusable across all steps.
- **Deep purple #3B1560 as primary (2026-05-24)**: matched to the Grainient gradient's mid tone. One purple across UI and decoration. Started with OKLCH values but hex is more predictable for CSS tokens.
- **All CSS theme tokens in hex (2026-05-24)**: OKLCH in globals.css caused unreliable conversions. Hex is what you see. OKLCH stays internal to the color engine.
- **Grainient from reactbits.dev (2026-05-24)**: WebGL animated gradient (ogl) replaces static CSS gradient + SVG noise. GPU-accelerated, pauses when tab hidden. Dark purple tones, timeSpeed=1.
- **Frosted glass preview card (2026-05-24)**: `backdrop-filter: blur(20px)` + white at 6% opacity. Floats on the grainient. No scroll on right side.
- **125% root font-size (2026-05-24)**: everything scales up via rem. More readable on modern screens. Widths stay percentage-based so layout is unaffected.
- **Pill-shaped buttons with glow hover (2026-05-24)**: `rounded-full`, 300ms transition, shadow glow expands + brightness lifts + 2% scale on hover, presses down on active. Physical feedback.
- **Borders at 40% opacity (2026-05-24)**: softer. Borders guide, they don't shout.
- **No stepper bar (2026-05-24)**: tried progress bar, segmented pills, top border, shimmer. All competed with content. "1/6" text inline with title is enough.
- **No theme toggle (2026-05-24)**: auto (system preference) only. One less decision for users.
- **Hover: left accent bar + gradient wash (2026-05-24)**: combined approach. 3px left border transparent→purple, gradient from primary at 10% fading right. No layout shift, no card borders. Reusable for all wizard steps.
- **Back button hidden on step 1 (2026-05-24)**: nowhere to go back to. Shows from step 2 onward.
- **Colors step is an accordion (2026-05-26)**: three sections — Brand (required, open by default), Secondary (optional, up to 3), Tertiary (optional, up to 8). Brand section is a single-column picker. Replaces the earlier "everything in one scroll" layout.
- **Status colors auto-derive from brand, preview-only (2026-05-26)**: 4 colors (success/error/warning/info). Initially generated via hardcoded HSL anchors with brand-tuned saturation; that approach was scrapped on 2026-05-27 — see "Status colors via Material Color Utilities" below. Status colors live only in the preview, not the left panel. Labels stay at the defaults; rename UI may reappear later.
- **Hex-only refactor (2026-05-26)**: full OKLCH rip-out across types, math, and UI. `ColorValue` reduced to `{ hex }`. `lib/color/value.ts`, `status.ts`, `contrast.ts` rewritten with HSL math via culori. `darkMode.ts` first stubbed then rewritten via `@ant-design/colors` (see next entry). `apcach` removed from imports (still listed in `package.json` — orphan, can `pnpm remove apcach`). Architecture rules #1, #2 rewritten and old rule #9 (which carved out CSS-in-hex as a special case) folded into #1. Why: the OKLCH→hex display values weren't reliably matching what designers expected (gamut clipping, conversion noise), the "show both formats" rule felt like clutter rather than education, and the tool is hex-native end-to-end anyway. Trade-off: fix-suggestion precision regressed slightly — now uses an HSL-lightness binary search instead of `apcach`'s direct solve (still works, just less perceptually uniform).
- **Dark mode via `@ant-design/colors` (2026-05-26)**: replaced the stubbed `darkMode.ts` with AD's `generate(hex, { theme: "dark", backgroundColor: "#171717" })`. Returns the 10-step dark ramp; we use step 6 as the dark variant for any seed. Initially applied to brand + each status. Status dark variants moved to MCU on 2026-05-27 (see below). AD still handles the brand dark variant. Why: the OKLCH approach kept producing surprises, the hex/HSL replacement was a long write, and AD's HSV-based algorithm is mature and battle-tested. Surfaces and text stay as fixed hex constants — no algorithmic generation needed for those.
- **Status colors via Material Color Utilities (2026-05-27, reverted same day)**: tried wrapping `themeFromSourceColor(brand, customColors)` to brand-blend the 4 statuses (success/warning/info as customColors with `blend: true`, error from MCU's built-in `theme.palettes.error`). HCT tone system promised AA-guaranteed anchors. In practice the brand-blending wasn't producing visibly distinct results for the user's brands, the error palette barely changed across brands, and the algorithm felt like overhead for marginal output. See next entry — we ripped this out the same day.
- **Status colors are user-picked, not generated (2026-05-27)**: scrapped the entire status-color generation approach (hardcoded HSL → MCU). The Status Colors accordion now holds 4 swatch+popover pickers, one per status, pre-filled with Tailwind defaults (green-600 / red-600 / yellow-500 / blue-600). MCU is now an orphan dep. Why: the user's pain was "I'm not seeing the colors I want" no matter the algorithm. Designers know what red/green/amber/blue should look like for their system; the wizard's job is to make picking easy, not to guess. This also fixes the accessibility question — the same WCAG check that runs on brand-vs-surface now runs on every status-vs-surface pairing in the preview, no special-casing.
- **Color picker rewrite via `@uiw/react-color` primitives (2026-05-27, superseded same day)**: dropped react-colorful for @uiw primitives — first `Saturation`+`Hue`, then `Wheel`+`ShadeSlider`. The wheel still didn't use the space well and the user wanted the lightness/chroma/hue controls specifically. Replaced hours later by the OKLCH picker below; @uiw/react-color is now an orphan.
- **OKLCH picker, oklch.com-style (2026-05-27)**: built our own picker after the user pointed at evilmartians/oklch-picker. That repo is a standalone Vite app (vanilla TS + pug + three.js + nanostores), `"private": true` — not importable, so we reproduced the UX in React with `culori`. `lib/color/oklch.ts` does oklch↔hex + gamut checks + gradient-stop generation. `OklchPicker` shows three gradient-track sliders (Hue, Chroma, Lightness) with diamond handles + numeric inputs, plus a result bar (closest-sRGB swatch, editable hex that drives the sliders, copy button). `layout="row"` for the inline brand picker, `layout="stack"` for the popover. NO alpha, NO RGB inputs, NO P3 — output is sRGB hex only. **Note the irony:** OKLCH is back, but only *inside the picker*; the app model stays `{ hex }` (the picker gamut-maps anything outside sRGB on the way out). Internal oklch state syncs from value.hex only on external change to avoid the round-trip jump. NOTE: first built with per-channel gamut charts (the oklch.com "graphs"), but the user found them too much — dropped same day for the plain 3-slider row. The `OklchChart` component and `renderGamutChart` helper were removed; git history has them if charts ever come back.
- **WizardShell is `h-dvh overflow-hidden`, left scrolls only (2026-05-27)**: outer container fixed at dynamic viewport height. Left panel's content area scrolls via `overflow-y-auto`; right panel stays anchored, doesn't scroll, doesn't grow with the left's content. The user is responsible for keeping the preview short enough to fit. Why: the earlier `min-h-screen` let both panels grow together as the left's accordions expanded, pushing the right's frosted preview card off-screen — that was confusing for a "preview" surface that should always be visible.
- **Status + accents are inline pickers, not popovers (2026-05-30)**: status changed from swatch+popover rows to 4 stacked inline pickers; secondary (0-3) and tertiary (0-8) are built on a shared `AccentSection` (list of inline pickers, each with a trash remove, plus a dashed "add" button that appends a random accent via `randomAccentHex()`). Each accent carries a stable id so add/remove can animate (`reveal-down` / `reveal-up` grid-rows keyframes) without sibling pickers re-running their enter animation. Why: the user wanted every control visible without clicking.
- **Picker trimmed for density (2026-05-30)**: removed the per-channel number boxes, shortened the channel labels to H/C/L tags inline beside each track, thinned the tracks, and swapped the diamond handle for a circle-in-circle (outer ring grows on hover, inner dot on drag). Why: with up to ~16 pickers on the Colors step (1 brand + 4 status + 3 secondary + 8 tertiary), the full chrome was visually overwhelming. The hex field stays as the precise text input.
- **Left-panel scroll fix + themed scrollbar (2026-05-30)**: added `min-h-0` to the left panel's flex chain so its content actually scrolls once it overflows (the flex default `min-height: auto` had been clipping it under `overflow-hidden`). Moved the horizontal padding onto the header/separator/scroll children so the scroll container spans full width and the scrollbar sits at the panel's right edge; styled it via a `.scroll-thin` utility in globals.css (thin, rounded, muted-foreground tint, no grey default on hover).

- **Dropped the framework/naming choice entirely (2026-07-26)**: `FrameworkId`, the Framework step, `FrameworkPreview`, and `FRAMEWORK_SCALES` are gone. One canonical scale: 50-950, eleven steps, seed at 500, surface at 50, text at 900. Export is DTCG (Figma) + CSS custom properties (code); the SCSS / Tailwind / Style Dictionary / Tokens Studio stubs were deleted. Why: asking a naming-convention question before the user has picked a single colour was a weak opening for a page whose job is to impress in twenty seconds, it forced four ramp shapes through every code path, and the four "design languages" the product actually needs are *visual* presets, not naming conventions. Devs get CSS vars because they cannot consume DTCG.
- **The 6-step wizard became one scrolling page (2026-07-26)**: stepper, Back/Next, and `stepIndex` removed. Sections are anchors on a single page with the preview sticky beside them, closer to Apple's product pages than a form wizard. Why: four dead placeholder steps read as abandoned, and the sticky preview is the argument — the preview must never leave the screen.
- **A "design language" is a token preset, not a UI build (2026-07-26)**: the four languages reskin the same three compositions by overriding radius / density / type pairing / elevation / border weight. Never per-language markup. This keeps the cost at 3 builds + 4 presets instead of 12 builds, and the constraint doubles as proof that the tokens genuinely drive everything.

- **Compositions are the product, tokens are the proof (2026-07-27)**: three screens (Homepage, Dashboard, Elements) render from `resolveSystem(config, mode)` and nothing else. No hardcoded colour, size, radius or shadow anywhere in `components/compositions`. Inline styles rather than utility classes, because the values are runtime-derived and `radius: 7px` from a slider cannot be a class. The constraint is the argument: if a composition ever needs its own markup for a design language, the tokens are not really driving the system.
- **A design language is shape only (2026-07-27)**: Editorial / Brutal / Soft set radius, elevation, border weight and density. They never touch fonts, ratio or colour. An earlier version overwrote the user's typeface, which defeated the point — the compositions exist to show *the user's* selections styled four ways, not to swap in someone else's. Refined was deleted: it was the shape the defaults already had, so it named nothing.
- **The chosen language is stored, not derived (2026-07-27)**: comparing layout values against each preset worked only while a "Custom" option existed to fall back on. With that gone, a hand-nudged radius left the dropdown with no valid value. One field on the config, riding the existing persist.
- **Fixed 1280×720 composition canvas, clipped not scrolled (2026-07-27)**: the display's glass is exactly 5120×2880, so 16:9 fills it with no letterboxing, and a fixed canvas gives compositions one target to be authored against. A composition laid out at panel width is just a small screen — the type scale reads wrong because designers judge a screen by the relation between its type and its width. Screens in product shots do not scroll.
- **The bezel is measured, not eyeballed (2026-07-27)**: the screen inset percentages come from decoding the PNG's alpha channel (transparent region is 5120×2880 at 140px from top and sides). The composition paints *under* the bezel so the frame crops it, which also hides sub-pixel overhang. Two earlier attempts at sizing failed because `max-height: 100%` resolves against a shrink-wrapped wrapper with `height: auto`, which constrains nothing; the fix is a definite-height box holding an aspect-ratio frame.
- **Runtime Google Fonts, not next/font, for the generated system (2026-07-26)**: next/font needs family names at build time and the user can pick any of 1,609. The app's own UI stays on next/font so a pairing change never restyles the tool. The family list ships as `/public/google-fonts.json` (80KB, popularity-sorted — alphabetical buries Inter under ABeeZee) and is fetched only when a picker opens. Cost: the picker talks to Google's CDN.
- **Mono dropped (2026-07-26)**: two families is the decision that matters. The `code` type role went with it.
- **Everything the user picks must reach the compositions (2026-07-27)**: `secondaryColors`, `tertiaryColors` and `statusLabels` were being stored and never read, so adding an accent changed nothing on screen. Accents now resolve the same solid/subtle/text trio as a status. `/check` asserts this, because it is the kind of wiring that rots silently — add a config field, forget to consume it, and the control looks broken with no error.
- **Defaults live in `lib/wizard/defaults.ts` (2026-07-27)**: the store and the build-time check import the same object. A check asserting against its own copy of the defaults stops being a check the moment the two drift.
- **Slider `Range` deleted (2026-07-27)**: Radix writes its width as a percentage of the value and server/client serialised the float to different precision, causing a hydration mismatch on every load. It was invisible anyway — the whole track is the gradient. Deletion over rounding.
- **Copy guard is a deterrent, not protection (2026-07-27)**: a transparent layer over the composition swallows selection, drag and right-click. Devtools defeats it and always will. Server-side raster rendering is the real answer if it ever matters, at the cost of the live preview.

---

## File structure

Annotated tree. Only what matters; the engines are the part to read first.

```
src/
├── app/
│   ├── **page.tsx**              # renders AppShell
│   ├── **check/page.tsx**        # build-time self-check (fails the build)
│   ├── **preview/page.tsx**      # compositions standalone, no chrome
│   └── **layout.tsx**            # Inter + JetBrains Mono, Google preconnect
├── components/
│   ├── **AppShell.tsx**          # 80/20, pinned stage left, choices right
│   ├── compositions/             # **CompositionFrame** (bezel + controls),
│   │                             # **Stage** (1280x720 canvas), **atoms**,
│   │                             # **Homepage**, **Dashboard**, **Elements**
│   ├── color/                    # **OklchPicker**, **OklchSlider**, ColorSwatch
│   ├── type/                     # **FontPicker**, **FontLoader**
│   ├── wizard/                   # **StepBrandColor**, **StepType**,
│   │                             # **StepLayout**, **ColorsPreview**, …
│   └── ui/                       # Radix wrappers, shadcn pattern
├── lib/
│   ├── color/                    # **ramp** (50-950 scale), **semantic** via
│   │                             # tokens/, **contrast**, **darkMode**, **oklch**
│   ├── type/                     # **scale** (leading/tracking per step), **fonts**
│   ├── layout/                   # **scale** (spacing, radius, elevation)
│   ├── tokens/                   # **resolve** (the single door), **semantic**,
│   │                             # **figma**, **zip**
│   ├── **languages.ts**          # Editorial / Brutal / Soft, shape only
│   └── wizard/                   # **store** (zustand + persist), **defaults**,
│                                 # **mode**, **previewView**
└── types/                        # **index**, **wizard**
```

## Update protocol

When you finish a meaningful chunk of work (a new feature, a phase milestone, a non-obvious decision), update this doc **before ending the session**:

0. Update `README.md` if anything in it changed: the status section, the architecture graph, the stack table, or a new idea worth stealing. It is read by the audience this project exists for, so it cannot lag behind reality.
1. Move completed items from "Next up" to "Done" in **Current status**.
2. Add the next batch of work to "Next up".
3. If you made a non-obvious choice, add a one-line entry to **Decisions log**.
4. Update the file-structure annotation (italic → bold) for any file that now has real code.
5. Verify the **UX design principles** section still reflects the user's standards. If a new principle was established during the session, add it.

Keep this doc tight. If a section gets long, summarize older content.
