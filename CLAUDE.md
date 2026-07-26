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

A guided design token generator. The user picks a brand color, walks through a wizard, and gets a complete, accessible, production-ready token set out the other side. Pure frontend logic in OKLCH color space, with Firestore for sharing and Firebase App Hosting for deploy. No AI, no backend logic, no per-request cost.

Live at `tokens.shankar.design`. Shareable URLs at `tokens.shankar.design/{nanoid}`. Part of the Duck's Lab series (`<project>.shankar.design`).

For the full spec, read `README.md`.

---

## Current status

**Phase: 2 in progress. Framework step (1) complete and polished. Colors step (2): brand, status, secondary, tertiary, and neutral all shipped, plus per-mode light/dark colors (with auto-derivation + manual override), a rebuilt preview (All shades / Readability), localStorage persistence, and a working Figma export (primitive layer). Steps 3-6 are placeholders.**

Recent (2026-05-31, uncommitted note → now committed as 2e4f1b8 + transitions follow-up):
- **Per-mode colors**: every color is `{ light, dark }`. Non-default mode auto-derives via `@ant-design/colors` and stays in sync until the user hits "Edit manually". Mode controls (checkboxes + default dropdown) live at the top of the left panel; Light/Dark tabs switch the edited mode and drive the preview. Auto mode shows under an overlay. State in `colorModes { light, dark, default, auto }`.
- **Neutral**: shared light/dark endpoints (lightness-only pickers), ramp interpolated between; roles flip per mode.
- **Preview rebuild**: `ColorsPreview` has All shades (per-framework ramps for every color, anchor/bg/text dots, swatch tooltips with palette name + hex + copy) and Readability. Fixed-height rows, scrolls.
- **Figma export**: `lib/tokens/figma.ts` emits per-mode DTCG JSON using Figma's structured color value (`colorSpace`/`components`/`alpha`/`hex` — a bare hex string is rejected), packed with a hand-rolled `lib/tokens/zip.ts` (no dependency). Confirmed importing into Figma. Primitive layer only; semantic alias layer is the fast-follow. Reference: the user's real export is two files `Light.tokens.json` / `Dark.tokens.json`, semantic tokens aliasing a `Palette` collection.
- **Transitions**: new preview rows reveal-grow (siblings slide down); mode tabs height-animate in; default dropdown fade-slides in. See UX principle 11.

Done:
- Scaffold: Next.js 16, TypeScript, Tailwind v4, pnpm, folder structure
- Color libs installed (culori, @ant-design/colors, pro-color-harmonies, @14ch/color-palette-generator, nanoid, firebase, ogl). The 2026-05-27 cleanup removed three orphans (`apcach`, `@material/material-color-utilities`, `react-colorful`). `@uiw/react-color` became a fourth orphan later that day when the OKLCH picker replaced the wheel — still in package.json, safe to `pnpm remove @uiw/react-color`.
- shadcn/ui foundation set up manually (registry requires auth). `components.json`, `lib/utils.ts` with `cn()`, themed `globals.css`, dark variant via `@custom-variant`.
- UI primitives: `components/ui/button.tsx` (pill-shaped, glow hover), `card.tsx`, `separator.tsx`, `progress.tsx`, `radio-group.tsx`, `accordion.tsx`, `popover.tsx`, `slider.tsx` (all Radix wrappers in the shadcn pattern)
- Zustand store: `lib/wizard/store.ts` holds `stepIndex` and `config` (`framework`, `brandColor`, `statusColors`, `statusLabels`, `secondaryColors`, `tertiaryColors`). Actions: set framework/brand/status, renameStatus, and add/set/remove for secondary and tertiary accents. **In-memory only — no persistence yet, so a page refresh resets to defaults. Durable save (and `/{id}` share URLs) is Phase 4.**
- Wizard types: `types/wizard.ts` defines 6 steps, `WizardConfig`, `FrameworkId`
- **Two-panel layout**: left 65% (wizard controls), right 35% (animated grainient + frosted glass preview card)
- `WizardShell.tsx`: title + "1/6" label + back/next buttons in top bar. No stepper bar, no theme toggle. Content below separator. Right panel has Grainient background + frosted card. Routes to `FrameworkPreview` or `ColorsPreview` based on the current step. Outer container is `h-dvh overflow-hidden` so only the left panel's content scrolls; the right panel stays fixed in place (the user's responsibility to keep preview content within viewport height).
- `StepFramework.tsx`: simple radio list (4 options: W3C DTCG default, Tailwind, Material 3, Radix). Left accent bar + gradient wash on hover. "See documentation" links inline.
- `FrameworkPreview.tsx`: right panel preview showing token names for selected framework in 3 sections (Colors, Typography, Layout), 4 items each.
- `StepBrandColor.tsx`: 4-section accordion, only one open at a time. Brand (required, open) is a single inline OklchPicker. Status (required) is 4 stacked inline pickers (success/error/warning/info), each labeled, defaults from Tailwind. Secondary (0-3) and Tertiary (0-8) share an `AccentSection`: a list of inline pickers each with a remove (trash) button, plus a dashed "Click to add a colour" button (sized to a picker) that appends a random accent. Adding slides the new picker open; removing collapses it first (stable ids drive the add/remove animations). Collapsed section headers show the chosen colors as small chips that fade out when the section opens.
- `OklchPicker.tsx` + `OklchSlider.tsx`: oklch.com-style picker, deliberately light. Three thin gradient tracks tagged H/C/L (no per-channel number boxes — the hex field is the only text input). The handle is a circle-in-circle: outer ring grows on hover, inner dot grows while dragging and settles on release. Result bar = a wide swatch + a compact hex field with copy, matched in height. Optional `label` renders inline in the result bar (status + accent rows use it); optional `onRemove` adds a trash button. `layout="row"` puts the three sliders side by side; `layout="stack"` stacks them. Works in OKLCH internally (via `lib/color/oklch.ts`, which also exposes `randomAccentHex()`) but outputs gamut-mapped sRGB hex — the app model stays `{ hex }`. No charts, no alpha, no RGB inputs, no P3.
- `ColorPickerPopover.tsx`: wraps `OklchPicker` (stacked sliders) in a Radix popover at a fixed `w-[340px]`. Used by status rows (and later secondary/tertiary) so the picker doesn't blow out the inline layout.
- `ColorsPreview.tsx`: right-panel preview for the Colors step. 5 blocks: BRAND (color block + hex), READABILITY (sample text on light + dark surfaces with AA pass/fail bar), RAMP (11 swatches with 500 seed marked), STATUS (reads `config.statusColors` directly), DARK MODE (rendered on the actual #171717 surface — dark variants of brand + each status via `@ant-design/colors`'s `generateDarkVariant`).
- `Grainient.tsx`: WebGL animated gradient (reactbits.dev component, ogl). Dark purple tones (#1A0A2E, #3B1560, #08030F), timeSpeed=1.
- Color engine: `lib/color/value.ts`, `contrast.ts`, `ramp.ts`, `darkMode.ts` all functional and hex-output. `darkMode.ts` wraps `@ant-design/colors` for both brand and status dark variants. `status.ts` is data-only now — just the StatusKey type, key order, default labels, and default hex values. No generation; the user picks status colors directly in the Status Colors accordion.
- Color components: `ColorSwatch`, `OklchPicker` (+ `OklchSlider`), `ColorPickerPopover`, `ContrastBadge`, `RampStrip` all functional. `ColorSwatch` shows hex only (click to copy).
- Design system: Inter + JetBrains Mono at 125% scale, deep purple primary (#3B1560), hex-based tokens, soft borders at 40% opacity, pill buttons with 300ms glow+scale hover.

### Build order (set 2026-07-26 after the council session — dependency order, not preference)

1. ~~Strip frameworks~~ **done 2026-07-26.** One canonical 50-950 scale. `StepFramework`, `FrameworkPreview`, `config.framework`, `FRAMEWORK_SCALES`, the stepper (`stepIndex`/`next`/`back`), and the SCSS/Tailwind/StyleDict/TokensStudio export stubs are all deleted. Store at v4.
2. **Semantic alias layer** — bg / surface / text / border / accent → primitives, per mode. Hard blocker: you cannot build a dashboard off primitives. Also the credibility hole a head of design spots instantly.
3. **Type tokens** — families, scale ratio, weights, line-height.
4. **Layout tokens** — spacing, radius, elevation, border weight.
5. **New shell** — scroll page + sticky preview (partially done in step 1; needs the real section anchors).
6. **4 design languages** — each is a *preset of token choices* (radius / density / type pairing / elevation / border), NOT a hand-built UI. Same markup, different tokens. If a composition needs per-language markup, the thesis is broken — that constraint is the proof.
7. **3 compositions** — homepage, dashboard, elements sheet. Token-driven only. Built in parallel.
8. **Export** — DTCG per-mode zip (Figma, verified working) + CSS custom properties (code). Two formats only.
9. **Thesis layer** — inline "why this way" next to each decision, plus a written piece. Mine the decisions log below; it is already 80% of the content and currently invisible.

Deferred, possibly permanently: interaction states, motion. "Colour, type and layout done properly" signals senior; six shallow steps signals tutorial.

Next up (older list, being superseded by the build order above):
- Wire secondary + tertiary accents into the right-panel ColorsPreview (only brand + status are previewed right now).
- Optional: persist the wizard config to localStorage so a refresh doesn't reset selections (durable Firestore save stays Phase 4).
- Preview redo: the user wants to rebuild ColorsPreview from scratch. Treat the current preview blocks as a stand-in, not the final design.
- Status color rename UI is paused. With status colors moved to preview-only, there's no rename surface. Decide whether to reintroduce rename in the redone preview or move it to the Finish step's token-naming options.
- `StepTypography.tsx`: font family, font weights, base size, scale ratio, letter spacing, line height. Live preview.
- `StepLayout.tsx`: spacing, border radius, elevation/shadows, motion/duration.
- `StepInteractions.tsx`: hover/pressed/focus/disabled for interactive colors.
- `StepFinish.tsx`: export (all 7 formats) + save/share.
- Surface + text generation for dark mode. Currently the dark surface is a fixed `#171717`; elevation levels and text colors haven't been generated yet. Probably fixed hex constants rather than per-brand generation — they don't need to vary by brand.

Not yet decided:
- Whether dark-mode brand should floor the target contrast at AA (4.5:1) even when the light brand fails, once the hex/HSL dark-mode generator lands. Open question deferred from the OKLCH version.

---

## UX design principles

These were established during the Framework step iteration (2026-05-24). Every future screen must follow them. The user iterates each screen pedantically until they can vouch for every element.

1. **Single-focus hierarchy.** One hero element per level. Title is the focal point, everything else supports it. No competing elements at the same visual weight.
2. **Input left, output right.** The wizard is about making choices (left panel) and seeing results (right panel). These are separate concerns and get separate spaces.
3. **Simplicity over cleverness.** A plain radio list beats radio cards. Remove visual noise until only the essential remains. If an element doesn't earn its place, delete it.
4. **Content-first sizing.** Don't center content in a narrow column on desktop. Use the full width. Cap only for ultrawides (3840px). Scale elements to 125% for readability on modern screens.
5. **Consistent color language.** UI primary, decorative gradient, hover accents, and focus rings all use the same purple (#3B1560). One color, not two similar-but-different shades fighting each other.
6. **Hover informs, doesn't overwhelm.** Left accent bar + gradient wash. No border wrapping, no card-ification, no layout shift. The hover tells you what you're about to interact with without changing the page structure.
7. **Motion is purposeful.** Button hover: 300ms glow + scale (physical feedback). Grainient: atmospheric life. If an animation isn't graceful or purposeful, remove it (the stepper shimmer died for this reason).
8. **Reduce steps, not content.** 11 steps → 6. Combine related decisions. Framework first (sets vocabulary). "Finish" not "Review" (users can always go back).
9. **Frosted glass + grainient = visual depth.** The right panel isn't a sidebar. It's a visual statement. The frosted card floats on the animated gradient. Premium feel without UI complexity.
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

---

## File structure

Annotated tree. **bold** = real code, _italic_ = placeholder stub.

```
src/
├── app/
│   ├── **page.tsx**            # Renders WizardShell
│   ├── _[id]/page.tsx_         # Shareable template page (server component)
│   ├── _browse/page.tsx_       # Gallery (server component)
│   ├── **layout.tsx**          # Inter + JetBrains Mono fonts, theme init script
│   └── **globals.css**         # Tailwind + hex theme tokens + dark mode
├── components/
│   ├── ui/                     # **button, card, separator, progress, radio-group, accordion**
│   ├── wizard/                 # **WizardShell, StepFramework, StepBrandColor, FrameworkPreview, ColorsPreview**
│   ├── preview/                # 4 preview components, stubs
│   ├── color/                  # **ColorSwatch, OklchPicker, OklchSlider, ColorPickerPopover, ContrastBadge, RampStrip**
│   └── shared/                 # **Grainient** (ThemeToggle exists but unused in wizard)
├── lib/
│   ├── color/                  # **value, contrast, ramp, status, darkMode, oklch**; harmony/states stubs
│   ├── tokens/                 # naming + 6 export format stubs
│   ├── wizard/                 # **Zustand store** (now includes statusLabels + renameStatus)
│   ├── **utils.ts**            # cn() helper
│   ├── _firebase.ts_           # Firestore client, stub
│   └── _nanoid.ts_             # ID generation, stub
└── types/
    ├── **index.ts**            # ColorValue ({ hex }), ContrastResult, ContrastFix, Ramp
    └── **wizard.ts**           # WizardConfig, WIZARD_STEPS, FrameworkId, statusLabels
```

---

## Update protocol

When you finish a meaningful chunk of work (a new feature, a phase milestone, a non-obvious decision), update this doc **before ending the session**:

1. Move completed items from "Next up" to "Done" in **Current status**.
2. Add the next batch of work to "Next up".
3. If you made a non-obvious choice, add a one-line entry to **Decisions log**.
4. Update the file-structure annotation (italic → bold) for any file that now has real code.
5. Verify the **UX design principles** section still reflects the user's standards. If a new principle was established during the session, add it.

Keep this doc tight. If a section gets long, summarize older content.
