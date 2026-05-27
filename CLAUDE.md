@AGENTS.md

# tokens.shankar.design — Claude context

This is the living context doc. Update the **Current status** and **Decisions log** sections at the end of any session that ships meaningful work, so the next session can pick up cold.

---

## Project summary

A guided design token generator. The user picks a brand color, walks through a wizard, and gets a complete, accessible, production-ready token set out the other side. Pure frontend logic in OKLCH color space, with Firestore for sharing and Firebase App Hosting for deploy. No AI, no backend logic, no per-request cost.

Live at `tokens.shankar.design`. Shareable URLs at `tokens.shankar.design/{nanoid}`. Part of the Duck's Lab series (`<project>.shankar.design`).

For the full spec, read `README.md`.

---

## Current status

**Phase: 2 in progress. Framework step (1) complete and polished. Colors step (2) in progress — Brand + status colors shipped, Secondary + Tertiary pending. Steps 3-6 are placeholders.**

Done:
- Scaffold: Next.js 16, TypeScript, Tailwind v4, pnpm, folder structure
- Color libs installed (culori, @ant-design/colors, @uiw/react-color, pro-color-harmonies, @14ch/color-palette-generator, nanoid, firebase, ogl). Orphans (no longer imported, safe to `pnpm remove`): `apcach` (left over from the 2026-05-26 hex-only refactor), `@material/material-color-utilities` (left over from the 2026-05-27 status auto-derivation that's since been ripped out — see decisions log), `react-colorful` (replaced by @uiw/react-color primitives in the picker rewrite).
- shadcn/ui foundation set up manually (registry requires auth). `components.json`, `lib/utils.ts` with `cn()`, themed `globals.css`, dark variant via `@custom-variant`.
- UI primitives: `components/ui/button.tsx` (pill-shaped, glow hover), `card.tsx`, `separator.tsx`, `progress.tsx`, `radio-group.tsx`, `accordion.tsx`, `popover.tsx`, `slider.tsx` (all Radix wrappers in the shadcn pattern)
- Zustand store: `lib/wizard/store.ts` holds `stepIndex`, `config.framework`, `config.brandColor`, `config.statusColors`, `config.statusLabels` (+ `setStatusColor`, `renameStatus` actions)
- Wizard types: `types/wizard.ts` defines 6 steps, `WizardConfig`, `FrameworkId`
- **Two-panel layout**: left 65% (wizard controls), right 35% (animated grainient + frosted glass preview card)
- `WizardShell.tsx`: title + "1/6" label + back/next buttons in top bar. No stepper bar, no theme toggle. Content below separator. Right panel has Grainient background + frosted card. Routes to `FrameworkPreview` or `ColorsPreview` based on the current step. Outer container is `h-dvh overflow-hidden` so only the left panel's content scrolls; the right panel stays fixed in place (the user's responsibility to keep preview content within viewport height).
- `StepFramework.tsx`: simple radio list (4 options: W3C DTCG default, Tailwind, Material 3, Radix). Left accent bar + gradient wash on hover. "See documentation" links inline.
- `FrameworkPreview.tsx`: right panel preview showing token names for selected framework in 3 sections (Colors, Typography, Layout), 4 items each.
- `StepBrandColor.tsx`: 4-section accordion. Brand (required, open) is a single picker that fills the available width. Status (required, collapsed) holds 4 fixed rows (success/error/warning/info) — each is a swatch button that opens the ColorPicker as a popover; defaults seeded from Tailwind. Secondary (optional, 0-3) and Tertiary (optional, 0-8) are still placeholders.
- `ColorPicker.tsx`: composed `@uiw/react-color` primitives — `Wheel` (circular hue + saturation, 280px diameter inline / 220 in popover) + `ShadeSlider` (horizontal value/lightness, matches wheel width). Right column (256px fixed) holds the Hex/RGB segmented toggle, the matching input (single hex or 3 RGB sliders + numeric inputs), and a big preview swatch anchored at the bottom (`mt-auto`) that balances the wheel's visual mass. Picker is a fixed-size widget — same dimensions every time it appears.
- `ColorPickerPopover.tsx`: wraps `ColorPicker` in a Radix popover. Used by status rows (and later secondary/tertiary) so the picker doesn't blow out the inline layout.
- `ColorsPreview.tsx`: right-panel preview for the Colors step. 5 blocks: BRAND (color block + hex), READABILITY (sample text on light + dark surfaces with AA pass/fail bar), RAMP (11 swatches with 500 seed marked), STATUS (reads `config.statusColors` directly), DARK MODE (rendered on the actual #171717 surface — dark variants of brand + each status via `@ant-design/colors`'s `generateDarkVariant`).
- `Grainient.tsx`: WebGL animated gradient (reactbits.dev component, ogl). Dark purple tones (#1A0A2E, #3B1560, #08030F), timeSpeed=1.
- Color engine: `lib/color/value.ts`, `contrast.ts`, `ramp.ts`, `darkMode.ts` all functional and hex-output. `darkMode.ts` wraps `@ant-design/colors` for both brand and status dark variants. `status.ts` is data-only now — just the StatusKey type, key order, default labels, and default hex values. No generation; the user picks status colors directly in the Status Colors accordion.
- Color components: `ColorSwatch`, `ColorPicker`, `ContrastBadge`, `RampStrip` all functional. `ColorSwatch` shows hex only (click to copy).
- Design system: Inter + JetBrains Mono at 125% scale, deep purple primary (#3B1560), hex-based tokens, soft borders at 40% opacity, pill buttons with 300ms glow+scale hover.

Next up (Phase 2 continued):
- Secondary accordion section: 0-3 optional accent color pickers. "Empty until expanded; remove inside to take away" UX — expanding an empty section auto-shows the first picker; an `+ add another` button until the cap.
- Tertiary accordion section: 0-8 optional accent color pickers. Same UX pattern as Secondary, different cap.
- Status colors are user-picked via the Status Colors accordion. Defaults in `lib/color/status.ts:DEFAULT_STATUS_COLORS` (Tailwind green-600 / red-600 / yellow-500 / blue-600). Users override per status via the swatch popover.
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
| `@uiw/react-color` | Color picker primitives | Composed `Saturation` + vertical `Hue` + hex/RGB inputs in `components/color/ColorPicker.tsx`. Replaced react-colorful in the picker rewrite. |
| `pro-color-harmonies` | Palette harmonies | Used for accent harmonies in upcoming Secondary/Tertiary work |
| `@14ch/color-palette-generator` | Shade ramps | Full ramp generation with light/dark text mapping |
| `ogl` | WebGL | Powers the Grainient animated background |
| `react-colorful` | Color picker | Familiar saturation/lightness + hue strip |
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
- **pnpm 11 build-script allowlist lives in `pnpm-workspace.yaml`**: `onlyBuiltDependencies` for 4 packages. First clone: `pnpm install && pnpm approve-builds && pnpm install`.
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
- **Color picker rewrite via `@uiw/react-color` primitives (2026-05-27)**: dropped react-colorful in favor of composed primitives from `@uiw/react-color`. Initial layout used `Saturation` (square SV area) + `Hue` (vertical strip); iterated to `Wheel` (circular hue + saturation) + `ShadeSlider` (horizontal value) when the rectangular layout felt unbalanced and the user asked for a more advanced, circular picker. Fixed-size widget (280px wheel inline, 220 in popover) — the picker is a tool, not a fluid block. Right column is 256px fixed-width, holds Hex/RGB segmented toggle + the matching input + a preview swatch anchored at the bottom. Same component renders inline (brand) and inside a Radix popover (statuses, soon secondary/tertiary). Why: react-colorful is great as a 3kB minimum-viable picker but a designer tool needs the wheel + format toggle + sliders + preview anchor that designers know from Figma/Sketch/Photoshop. ~15kB cost for @uiw/react-color is fair.
- **WizardShell is `h-dvh overflow-hidden`, left scrolls only (2026-05-27)**: outer container fixed at dynamic viewport height. Left panel's content area scrolls via `overflow-y-auto`; right panel stays anchored, doesn't scroll, doesn't grow with the left's content. The user is responsible for keeping the preview short enough to fit. Why: the earlier `min-h-screen` let both panels grow together as the left's accordions expanded, pushing the right's frosted preview card off-screen — that was confusing for a "preview" surface that should always be visible.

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
│   ├── color/                  # **ColorSwatch, ColorPicker, ColorPickerPopover, ContrastBadge, RampStrip**
│   └── shared/                 # **Grainient** (ThemeToggle exists but unused in wizard)
├── lib/
│   ├── color/                  # **value, contrast, ramp, status, darkMode**; harmony/states stubs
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
