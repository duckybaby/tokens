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

**Phase: 2 in progress. Wizard shell built, StepBrandColor live, 10 step placeholders.**

Done:
- Scaffold: Next.js 16, TypeScript, Tailwind, pnpm, folder structure
- All color libs installed (culori, apcach, pro-color-harmonies, @14ch/color-palette-generator, nanoid, firebase, react-colorful)
- shadcn/ui foundation set up manually (registry now requires auth, can't init from this container). `components.json` configured, `lib/utils.ts` with `cn()`, Tailwind v4 theme variables in `globals.css`, neutral base color palette, dark variant via `@custom-variant`.
- UI primitives: `components/ui/button.tsx`, `card.tsx`, `separator.tsx`, `progress.tsx` (all shadcn new-york patterns)
- Zustand store: `lib/wizard/store.ts` holds `stepIndex` and `config.brandColor` (other config fields added per step)
- Wizard types: `types/wizard.ts` defines `WIZARD_STEPS` (11 steps) and `WizardConfig`
- `components/wizard/WizardShell.tsx`: header + progress bar + step container + back/next nav. Renders step components from a switch on `step.id`. Placeholder for unbuilt steps.
- `components/wizard/StepBrandColor.tsx`: picker + values card + contrast card (light + dark surfaces) + ramp. Uses Zustand store for state.
- `src/app/page.tsx`: renders `<WizardShell />` (was the Phase 1 demo).
- Core types in `src/types/index.ts` (OklchColor, ColorValue, ContrastResult, Ramp)
- Ambient types for apcach in `src/types/apcach.d.ts` (package ships no .d.ts)
- `lib/color/value.ts`: canonical helpers (`colorFromOklch`, `colorFromHex`, `colorFromCss`, `formatOklchCss`)
- `lib/color/contrast.ts`: WCAG check via culori, apcach-based fix suggestion targeting AA-normal (4.5:1)
- `lib/color/ramp.ts`: shade ramp from a seed color (wraps @14ch/color-palette-generator, strips prefix, normalized to step keys "50".."950")
- `lib/color/darkMode.ts`: full methodology — surfaces (L=0.13 base, +6% per elevation, brand-hue tint), text (L=0.93/0.7/0.5), brand recalculated against dark surface via apcach with 15% chroma reduction. Also exposes `generateDarkRamp` (ramp seeded from the dark-adjusted brand).
- `components/color/ColorSwatch.tsx`: shows OKLCH and hex, click either to copy
- `components/color/ColorPicker.tsx`: react-colorful's HexColorPicker (familiar saturation/lightness + hue strip) plus a hex input. Hex → OKLCH happens internally via colorFromHex.
- `components/color/ContrastBadge.tsx`: ratio + pass/fail + fix suggestion
- `components/color/RampStrip.tsx`: visualizes a ramp, click step to copy. Optional `seedStep` prop marks "you are here" on the user's chosen step.
- `src/app/page.tsx`: Phase 1 demo. Single-column layout, picker → values + contrast → light ramp → dark ramp → mini dark-mode preview.
- Layout metadata fixed (was "Create Next App")
- Build green, lint clean, page renders, contrast and fix suggestions verified

Phase 1 UX polish (2026-05-21):
- Replaced custom OKLCH sliders with react-colorful's standard visual picker. OKLCH is still the math layer; the picker is just the entry point. Designers see the familiar gradient instead of three abstract sliders.
- Removed the duplicate swatch (right column "Current value" was redundant with the picker's own preview).
- Added a `seedStep` marker to RampStrip so users can see where their chosen color lands in the ramp (typically step 500).
- Briefly added a separate dark ramp, then removed it (see decisions log). Real design systems share one ramp and reference different steps per mode.
- Added `components/shared/ThemeToggle.tsx`: light/dark/auto control. Stores choice in `localStorage`, applies via `dark` class on `<html>`. Pre-hydration inline script in `layout.tsx` prevents flash of wrong theme on first paint.
- Tailwind v4 dark variant updated to respond to the `dark` class via `@custom-variant dark (&:where(.dark, .dark *))` in `globals.css`, not just `prefers-color-scheme`.

Next up (Phase 2 continued):
- `StepStatusColors.tsx`: auto-generate info/success/warning/error from brand hue, allow overrides. Will need a `lib/color/status.ts` helper that derives the four status hues from a single brand hue using known hue offsets.
- `StepPaletteGenerator.tsx`: wire `pro-color-harmonies` (complementary, analogous, triadic, split-complementary, tetradic). Will need a `lib/color/harmony.ts` wrapper.
- `lib/color/states.ts`: interaction state generation (hover, pressed, focus, disabled) using OKLCH lightness shifts + `apcach` for contrast targeting.
- `StepInteractionStates.tsx`: configure states for primary (and optionally secondary) interactive colors.
- `StepFramework.tsx`: framework picker (Material 3, Radix, Tailwind, W3C DTCG, custom). RadioGroup UI component needed.
- `StepRoleMapping.tsx`: primary/secondary/tertiary/neutral assignment.
- `StepScales.tsx`: spacing, typography, radius, elevation, motion.
- StepDarkMode, StepPreview, StepExport, StepSaveAndShare to follow.
- Additional UI components as we hit them: Input, Label, RadioGroup, Select, Slider, Tabs, Tooltip, Dialog.

Not yet decided:
- Wizard state container (Zustand vs React Context vs URL-encoded). Lean toward Zustand for ergonomics, with URL serialization for "save to URL without Firestore" as a bonus.
- Whether dark-mode brand should floor the target contrast at AA (4.5:1) even when the light brand fails. Currently it preserves the light ratio faithfully — so a failing light brand produces a failing dark brand, with both flagged. Probably correct behavior, but worth a designer check.

---

## Architecture rules

These are non-negotiable. Encode them in every PR.

1. **OKLCH is the working space.** All internal color math uses OKLCH (`culori`'s `oklch()` parser, `apcach` for contrast targeting). RGB/hex is the display reference only.
2. **Every color displayed shows both formats.** OKLCH and RGB hex, always, everywhere. `ColorSwatch` is the only component that renders a color value — anything that shows a color uses it. Click either format to copy.
3. **Every foreground/background pairing is AA-checked in real time.** Use `culori`'s `wcagContrast()` on sRGB (WCAG is defined in sRGB, not OKLCH). Show the ratio, pass/fail badge, and an `apcach`-computed fix suggestion on failure.
4. **Dark mode follows the methodology in README.md.** Not simple ramp inversion. Surfaces L=0.12-0.15, luminance-based elevation, off-white text at L=0.93, brand chroma reduced 10-20%, states recalculated from scratch against the dark surface.
5. **No AI/LLM calls.** Anywhere. All generation is deterministic JavaScript.
6. **Exports must produce valid, parseable output** for each format (DTCG, Style Dictionary, Tokens Studio, CSS, Tailwind, SCSS, raw JSON). Add a round-trip test for each as we build them.
7. **The preview UI uses only generated tokens.** No hardcoded colors anywhere in `components/preview/*`. If something can't be expressed as a token, it's a token gap to fix, not a hardcode to ship.
8. **Server-render the shareable template page** (`app/[id]/page.tsx`). It's the OG-tag surface for shared URLs. The wizard itself is a client component tree.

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
| `tailwindcss` 4 | Styling | Postcss plugin setup, no `tailwind.config.js` by default in v4 |
| `culori` | Color math | OKLCH parsing, conversions, `wcagContrast()`, gamut mapping |
| `apcach` | Contrast targeting | "Give me an OKLCH color that hits ratio X against background Y" |
| `pro-color-harmonies` | Palette harmonies | OKLCH-native (complementary, triadic, etc.) |
| `@14ch/color-palette-generator` | Shade ramps | Full ramp generation with light/dark text mapping |
| `nanoid` | Short IDs | Prefixed with `dkt_` for shareable URLs |
| `firebase` | Persistence | Phase 4 only. Firestore + App Check |

**Important Next.js caveat**: Next 16 has breaking changes from older versions. See `AGENTS.md` — read `node_modules/next/dist/docs/` before writing code that touches Next-specific APIs (routing, metadata, server actions, etc.). Don't assume training-data knowledge holds.

---

## Decisions log

When a future session asks "why did we pick X?", the answer goes here.

- **Framework: Next.js (not Vite)**. We need SSR for shareable URL OG tags (`/[id]` pages need to render server-side so Slack/Twitter previews show the actual colors). Also gives us the `/browse` gallery as a server component with a single round-trip to Firestore.
- **Package manager: pnpm**. Fast, disk-efficient, plays well with Next.js.
- **Styling: Tailwind**. Fast iteration, and the tool exports a Tailwind config so we end up dogfooding our own output.
- **Hosting: Firebase App Hosting (not Vercel)**. Whole project lives on Firebase, App Hosting supports Next.js SSR properly (unlike old Firebase Hosting), and gives us auto-deploy from GitHub for free.
- **Billing: Blaze plan with $5 budget alert and budget kill-switch**. App Hosting requires Blaze, but actual cost should be $0 in our traffic range. Kill-switch (Pub/Sub → Cloud Function → disable billing) is the "she can sleep at night" safety net.
- **Scrape protection: App Check (not robots.txt)**. robots.txt is a polite request, not a lock. App Check attests requests come from the real deployed app, blocking any direct Firestore access from scripts. Phase 4 work.
- **Firebase setup deferred to Phase 4**. No reason to provision the project before we have something to persist. Drop the project ID + config into `.env.local` when we get there.
- **State management: deferred**. Decide at Phase 2 when we know what wizard state actually looks like. Zustand is the likely pick, but no need to commit early.
- **OKLCH as primary, RGB as reference**: not a 50/50 toggle. The user thinks in RGB but we calculate in OKLCH. The tool teaches OKLCH by always showing both side by side.
- **Canonical ColorValue type**: every color flowing through the system is a `ColorValue = { oklch, hex, cssOklch }`, never raw hex strings or raw OKLCH objects. All conversions go through `lib/color/value.ts`. Keeps display formats consistent and lets us round at one place.
- **apcach fix suggestions target AA-normal (4.5:1) only**: large-text and AAA targets are calculable but not surfaced as suggestions. Most failures are body-text failures, and one suggestion is clearer than four.
- **Ramp prefix stripped**: `@14ch/color-palette-generator` returns CSS variables like `--brand-500`. Internally we normalize to step keys ("50" through "950"). The "brand" label gets re-attached at export time per the naming convention.
- **`minimum-release-age=4320` (3 days) in `.npmrc`**: supply-chain safety. Newly published packages can be malicious; we never install anything younger than 3 days. This matches the user's local pnpm 11 policy and keeps the committed lockfile portable across machines. If a fresh release is genuinely needed, bump the version in `package.json` explicitly.
- **pnpm 11 build-script allowlist lives in `pnpm-workspace.yaml`**: `onlyBuiltDependencies` lists the four packages that need install scripts (`@firebase/util`, `protobufjs`, `sharp`, `unrs-resolver`). pnpm 11 stopped reading the old `package.json` `"pnpm"` field. Even with the list set, pnpm 11 requires a one-time `pnpm approve-builds` per machine to confirm user-level trust — this is by design (project declares intent, user confirms trust). Tell first-time clones: `pnpm install && pnpm approve-builds && pnpm install`.
- **Picker: react-colorful, not custom OKLCH sliders**: designers find chroma/lightness sliders abstract. We use the familiar saturation/lightness + hue strip picker, convert its hex output to OKLCH internally. The OKLCH/hex values are still always displayed in `ColorSwatch` so users learn OKLCH over time.
- **One ramp, not two**: briefly experimented with a separate dark-mode ramp seeded from the dark-adjusted brand color, but it ended up ~95% visually identical to the light ramp (the palette generator distributes across the full lightness range either way) and is also not how real design systems work. Material 3, Tailwind, and Radix all share one ramp per color and reference different steps in different modes. The dark mode preview still demonstrates the brand on dark surface — that's what the Phase 2 wizard's `StepDarkMode` will refine.
- **shadcn/ui set up manually, not via CLI**: as of the rebrand, `pnpm dlx shadcn@latest init` requires auth against `ui.shadcn.com/r/...` which we can't do from this container. shadcn's whole philosophy is "you own the source," so manual setup is on-brand. Deps installed (`@radix-ui/react-*`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`), `components.json` written, `globals.css` themed with neutral base color, and components written by hand following the new-york style patterns. If registry auth opens up in the future, `pnpm dlx shadcn add <component>` should still work for new components since the config is already in place.
- **State management: Zustand**: small, no boilerplate, plays well with Next.js. Store at `lib/wizard/store.ts`. Each step subscribes only to the slice it needs (`useWizard((s) => s.config.brandColor)`) so re-renders stay tight. URL serialization for "save without Firestore" is a future addition we can layer on top without rewriting the store.
- **Premium Bento design foundation (2026-05-23)**: combined the aesthetic from typeui.sh's `premium` (Apple-inspired) and `bento` (modular card grid) skills. Surface tokens use OKLCH with a hint of warmth (chroma=0.004, hue=70°) so our own UI dogfoods the kind of subtly-tinted neutrals the dark-mode generator outputs. Primary is Apple-style blue (`oklch(0.62 0.19 250)`). Fonts: Inter for body/display, JetBrains Mono for code. Inter feature flags `cv11`, `ss01`, `ss03` for the refined modern Inter look. Mono surfaces get `tnum` + `zero` for aligned tabular digits (matters for our color value displays). Radius scale: 6/8/12/16/20px. Shadows: soft multi-layer Apple-style depth, no harsh single shadow. Transitions: 150ms ease-out on hover/state changes. **Layout iteration (bento grids, hierarchy per screen) is the user's domain, not ours — we built the foundation, they iterate the layout.**

---

## File structure

Annotated tree. **bold** = real code, _italic_ = placeholder stub.

```
src/
├── app/
│   ├── _page.tsx_              # Wizard home
│   ├── _[id]/page.tsx_         # Shareable template page (server component)
│   ├── _browse/page.tsx_       # Gallery (server component)
│   ├── layout.tsx              # Root layout (default scaffold)
│   └── globals.css             # Tailwind imports
├── components/
│   ├── ui/                     # **shadcn primitives: button/card/separator/progress** (more added as needed)
│   ├── wizard/                 # **WizardShell + StepBrandColor**, 9 step stubs
│   ├── preview/                # All 4 preview components, stubs
│   ├── color/                  # **ColorSwatch/Picker/ContrastBadge/RampStrip**
│   └── shared/                 # **ThemeToggle**
├── lib/
│   ├── color/                  # **value/contrast/ramp/darkMode**, harmony/states stub
│   ├── tokens/                 # naming + 6 export format files, stubs
│   ├── wizard/                 # **Zustand store**
│   ├── utils.ts                # **cn() helper for shadcn class merging**
│   ├── firebase.ts             # Firestore client, stub
│   └── nanoid.ts               # ID generation, stub
└── types/
    ├── index.ts                # **Shared color types**
    ├── wizard.ts               # **WizardConfig + WIZARD_STEPS**
    └── apcach.d.ts             # **Ambient apcach declarations**
```

---

## Update protocol

When you finish a meaningful chunk of work (a new feature, a phase milestone, a non-obvious decision), update this doc **before ending the session**:

1. Move completed items from "Next up" to "Done" in **Current status**.
2. Add the next batch of work to "Next up".
3. If you made a non-obvious choice (picked one of several reasonable options), add a one-line entry to **Decisions log** with the reason.
4. Update the file-structure annotation (italic → bold) for any file that now has real code in it.

Keep this doc tight. If a section gets long, summarize the older content and link to the PR or commit.
