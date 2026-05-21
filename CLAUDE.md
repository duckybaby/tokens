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

**Phase: 0 (scaffold complete, starting Phase 1)**

Done:
- Next.js 16 (App Router, TypeScript, Tailwind, src/ dir, pnpm)
- Folder structure per spec (`components/wizard`, `components/preview`, `components/color`, `lib/color`, `lib/tokens`, `app/[id]`, `app/browse`)
- All color libs installed (culori, apcach, pro-color-harmonies, @14ch/color-palette-generator)
- Firebase SDK installed (deferred to Phase 4)
- nanoid installed
- Placeholder pages for `/`, `/[id]`, `/browse`
- All component and lib files exist as stubs
- README.md (full spec)
- CLAUDE.md (this doc)

Next up (Phase 1, core color engine):
- `lib/color/ramp.ts`: shade ramp from a single OKLCH color
- `lib/color/contrast.ts`: WCAG 2.1 AA checking + apcach fix suggestions
- `lib/color/darkMode.ts`: dark mode generation per the methodology
- `components/color/ColorSwatch.tsx`: OKLCH + RGB display
- `components/color/ColorPicker.tsx`
- `components/color/ContrastBadge.tsx`
- `components/color/RampStrip.tsx`

Not yet decided:
- Whether to use a state management lib for wizard state (Zustand likely, but defer until Phase 2 when we have something to manage)
- Custom color picker vs. an existing one (almost certainly custom, since we need OKLCH-first display)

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
│   ├── wizard/                 # All 10 step components, stubs
│   ├── preview/                # All 4 preview components, stubs
│   ├── color/                  # ColorSwatch/Picker/ContrastBadge/RampStrip, stubs
│   └── shared/                 # (empty, layout/nav goes here)
├── lib/
│   ├── color/                  # ramp/darkMode/contrast/harmony/states, stubs
│   ├── tokens/                 # naming + 6 export format files, stubs
│   ├── firebase.ts             # Firestore client, stub
│   └── nanoid.ts               # ID generation, stub
└── types/
    └── index.ts                # Shared types, empty
```

---

## Update protocol

When you finish a meaningful chunk of work (a new feature, a phase milestone, a non-obvious decision), update this doc **before ending the session**:

1. Move completed items from "Next up" to "Done" in **Current status**.
2. Add the next batch of work to "Next up".
3. If you made a non-obvious choice (picked one of several reasonable options), add a one-line entry to **Decisions log** with the reason.
4. Update the file-structure annotation (italic → bold) for any file that now has real code in it.

Keep this doc tight. If a section gets long, summarize the older content and link to the PR or commit.
