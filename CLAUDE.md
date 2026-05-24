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

**Phase: 2 in progress. Framework step (step 1) complete and polished. Colors step (step 2) functional. Steps 3-6 are placeholders.**

Done:
- Scaffold: Next.js 16, TypeScript, Tailwind v4, pnpm, folder structure
- All color libs installed (culori, apcach, pro-color-harmonies, @14ch/color-palette-generator, nanoid, firebase, react-colorful, ogl)
- shadcn/ui foundation set up manually (registry requires auth). `components.json`, `lib/utils.ts` with `cn()`, themed `globals.css`, dark variant via `@custom-variant`.
- UI primitives: `components/ui/button.tsx` (pill-shaped, glow hover), `card.tsx`, `separator.tsx`, `progress.tsx`, `radio-group.tsx`
- Zustand store: `lib/wizard/store.ts` holds `stepIndex`, `config.framework`, `config.brandColor`
- Wizard types: `types/wizard.ts` defines 6 steps, `WizardConfig`, `FrameworkId`
- **Two-panel layout**: left 65% (wizard controls), right 35% (animated grainient + frosted glass preview card)
- `WizardShell.tsx`: title + "1/6" label + back/next buttons in top bar. No stepper bar, no theme toggle. Content below separator. Right panel has Grainient background + frosted card.
- `StepFramework.tsx`: simple radio list (4 options: W3C DTCG default, Tailwind, Material 3, Radix). Left accent bar + gradient wash on hover. "See documentation" links inline.
- `FrameworkPreview.tsx`: right panel preview showing token names for selected framework in 3 sections (Colors, Typography, Layout), 4 items each.
- `StepBrandColor.tsx`: picker + values card + contrast card (light + dark surfaces) + ramp. Uses Zustand.
- `Grainient.tsx`: WebGL animated gradient (reactbits.dev component, ogl). Dark purple tones (#1A0A2E, #3B1560, #08030F), timeSpeed=1.
- Color engine: `lib/color/value.ts`, `contrast.ts`, `ramp.ts`, `darkMode.ts` all functional.
- Color components: `ColorSwatch`, `ColorPicker`, `ContrastBadge`, `RampStrip` all functional.
- Design system: Inter + JetBrains Mono at 125% scale, deep purple primary (#3B1560), hex-based tokens (not OKLCH in CSS), soft borders at 40% opacity, pill buttons with 300ms glow+scale hover.

Next up (Phase 2 continued):
- Expand `StepBrandColor.tsx` (Colors step) to include status colors, optional accents, and role assignments. Preview panel for this step.
- `StepTypography.tsx`: font family, font weights, base size, scale ratio, letter spacing, line height. Live preview.
- `StepLayout.tsx`: spacing, border radius, elevation/shadows, motion/duration.
- `StepInteractions.tsx`: hover/pressed/focus/disabled for interactive colors.
- `StepFinish.tsx`: export (all 7 formats) + save/share.

Not yet decided:
- Whether dark-mode brand should floor the target contrast at AA (4.5:1) even when the light brand fails. Currently it preserves the light ratio faithfully, so a failing light brand produces a failing dark brand, with both flagged.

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

1. **OKLCH is the working space.** All internal color math uses OKLCH (`culori`'s `oklch()` parser, `apcach` for contrast targeting). RGB/hex is the display reference only.
2. **Every color displayed shows both formats.** OKLCH and RGB hex, always, everywhere. `ColorSwatch` is the only component that renders a color value. Click either format to copy.
3. **Every foreground/background pairing is AA-checked in real time.** Use `culori`'s `wcagContrast()` on sRGB. Show the ratio, pass/fail badge, and an `apcach`-computed fix suggestion on failure.
4. **Dark mode follows the methodology in README.md.** Not simple ramp inversion. Surfaces L=0.12-0.15, luminance-based elevation, off-white text at L=0.93, brand chroma reduced 10-20%, states recalculated from scratch.
5. **No AI/LLM calls.** Anywhere. All generation is deterministic JavaScript.
6. **Exports must produce valid, parseable output** for each format (DTCG, Style Dictionary, Tokens Studio, CSS, Tailwind, SCSS, raw JSON).
7. **The preview UI uses only generated tokens.** No hardcoded colors in `components/preview/*`.
8. **Server-render the shareable template page** (`app/[id]/page.tsx`). It's the OG-tag surface for shared URLs.
9. **CSS colors in hex, not OKLCH.** We tried OKLCH in globals.css and the conversions were unreliable. All theme tokens are hex. OKLCH stays internal to the color engine.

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
| `culori` | Color math | OKLCH parsing, conversions, `wcagContrast()`, gamut mapping |
| `apcach` | Contrast targeting | "Give me an OKLCH color that hits ratio X against background Y" |
| `pro-color-harmonies` | Palette harmonies | OKLCH-native (complementary, triadic, etc.) |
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
- **OKLCH as primary, RGB as reference**: the tool teaches OKLCH by always showing both.
- **Canonical ColorValue type**: `{ oklch, hex, cssOklch }`. All conversions through `lib/color/value.ts`.
- **apcach fix suggestions target AA-normal (4.5:1) only**: one suggestion is clearer than four.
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
│   ├── ui/                     # **button, card, separator, progress, radio-group**
│   ├── wizard/                 # **WizardShell, StepFramework, StepBrandColor, FrameworkPreview**
│   ├── preview/                # 4 preview components, stubs
│   ├── color/                  # **ColorSwatch, ColorPicker, ContrastBadge, RampStrip**
│   └── shared/                 # **Grainient** (ThemeToggle exists but unused in wizard)
├── lib/
│   ├── color/                  # **value, contrast, ramp, darkMode**; harmony/states stubs
│   ├── tokens/                 # naming + 6 export format stubs
│   ├── wizard/                 # **Zustand store**
│   ├── **utils.ts**            # cn() helper
│   ├── _firebase.ts_           # Firestore client, stub
│   └── _nanoid.ts_             # ID generation, stub
└── types/
    ├── **index.ts**            # ColorValue, OklchColor, ContrastResult, Ramp
    ├── **wizard.ts**           # WizardConfig, WIZARD_STEPS, FrameworkId
    └── **apcach.d.ts**         # Ambient declarations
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
