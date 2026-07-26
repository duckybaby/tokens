# LLM Council — tokens.shankar.design product strategy

**Date:** 2026-07-26
**Subject:** Pressure-test the product strategy for tokens.shankar.design

---

## The framed question

Pressure-test the product strategy for tokens.shankar.design, a free browser-based design token generator (solo side project, part of a "Duck's Lab" series of small tools).

**What it is:** A 6-step wizard (Framework → Colors → Typography → Layout → Interactions → Finish) that takes a designer from a brand color to a downloadable, accessibility-checked design token set. Pure client-side, zero API calls, zero running cost. Exports W3C DTCG, Style Dictionary, Tokens Studio, CSS, Tailwind, SCSS, raw JSON. Next.js + TypeScript, culori for color math, @ant-design/colors for dark-mode derivation. Planned: Firestore-backed shareable /{id} URLs, a public browse gallery, and fork.

**Current reality after ~2 weeks:** Only step 1 (Framework, a 4-option radio list) and step 2 (Colors) are built. Steps 3-6 are placeholders. The Colors step consumed almost all the time and has been redesigned roughly eight times (OKLCH → hex-only, generated status colors → user-picked, popover pickers → inline, single-value → per-mode light/dark, charts built then dropped, wheel picker built then dropped). Colors now supports brand, 4 status colors, a neutral ramp from two lightness endpoints, 0-3 secondary and 0-8 tertiary accents, each with per-mode light/dark values where the non-default mode auto-derives and stays in sync until manually overridden. A Figma variable export (per-mode DTCG JSON, structured color values) was just verified working with a real Figma import. Only the primitive layer exists — no semantic alias layer. Persistence is localStorage only. No auth, no Firestore, no sharing. The author iterates on UX pedantically ("every screen gets iterated until vouched for", no ship-and-fix-later).

**Questions:** (1) differentiation and defensible wedge vs uicolors.app, Radix Colors, Material Theme Builder, Tokens Studio, Style Dictionary, Figma's own variable tooling; (2) collapse scope to one sharp tool vs 6 deep steps ≈ a year of nights and weekends, and what is the minimum lovable version; (3) per-mode manual color tweaking vs the tool owning contrast automatically; (4) is the export useful without a semantic alias layer, and should semantic come before typography/layout/interactions; (5) is a gallery plus shareable URLs a real growth loop or speculative scaffolding.

---

## Advisor responses

### The Contrarian (anonymized as B)

The fatal flaw isn't scope. It's that two weeks produced one step, and that step got redesigned eight times without a single user touching it. Eight redesigns with n=0 isn't craft, it's a loop with no exit condition. "Every screen gets iterated until vouched for" — vouched for by whom? You. That principle is currently indistinguishable from never shipping.

Now the harder question you're avoiding: what happens when someone uses this? A designer generates a palette. Then their brand adds a colour, their PM wants a tighter neutral ramp, engineering renames a token. They come back — and there's no account, no versioning, localStorage on one browser. Your output is a one-time artifact in a workflow that is entirely about change over time. Tokens Studio wins not because its palettes are better but because it lives inside the file where the work continues. You're building a vending machine for something people need a subscription to.

That reframes everything. The semantic layer isn't a step-4 nice-to-have; it's the only part that's hard, opinionated, and worth stealing. Primitive ramps are a solved commodity — uicolors does it in one input. Your defensible asset is your own real design system's alias structure, which is tacit knowledge nobody can copy from a screenshot.

So: cut steps 3-6 entirely. Cut the gallery, fork, Firestore, auth — that's growth machinery for a product with zero validated demand. Ship colours-plus-semantic-aliases-to-Figma this month, ugly.

Then the test you're dodging: give it to five designers who don't know you and watch them use it once. If nobody re-opens it, no amount of step-6 polish saves this.

### The First Principles Thinker (anonymized as D)

The eight redesigns of the Colors step are the actual data point here, and none of the five questions engage with it. Two weeks, one step, eight rewrites, features built and dropped. That is not a scoping problem. That is the signature of a project whose real function is craft practice, not a tool anyone is waiting for. Decide which it is before answering anything else, because the two goals want opposite decisions: craft practice says keep polishing Colors forever and don't bother with Firestore; adoption says the last two weeks were mostly waste.

If it's adoption, the framing is wrong at the root. Designers do not have a "I need to generate a token set" problem. Token generation happens once per system, maybe once per career. The recurring pain — the thing with actual frequency — is *maintenance*: my brand color changed, now re-derive 400 values; someone hand-edited a hex and broke dark mode; my Figma variables and my CSS have drifted. A 6-step wizard is architecturally shaped for the one-time act and structurally incapable of the recurring one. Every step added makes it worse.

Also: "accessibility-checked" and "manually tune each mode's hex" are contradictory promises. If the user picks the hexes, you cannot promise contrast; you can only report it, which uicolors already does. Pick one premise. The defensible one is the automated one, because it's the one that requires math the user can't do in their head.

Cut: steps 3-6, the gallery, fork, auth. Keep: color, modes, contrast solved not reported, Figma round-trip. Then go find five designers.

### The Expansionist (anonymized as A)

The Colors step isn't a step — it's the product, and you're treating your best asset as one-sixth of a wizard.

Look at what you actually built: per-mode light/dark values with auto-derivation that stays live until manually overridden, verified round-trip into real Figma variables. That is genuinely hard and nobody does it well. uicolors gives you a ramp. Radix gives you fixed scales you can't brand. Material Theme Builder gives you Material. Tokens Studio assumes you already have a token system. The gap is: brand color in, mode-aware Figma variables out, in ninety seconds, no plugin install, no account. Own that sentence.

So don't collapse scope — recentre it. Cut typography, layout, interactions. Those are the commodity steps; a t-shirt scale and a spacing ramp are a table of numbers anyone can type. Ship steps 1, 2, semantic aliases, export. Then go *deeper* on color than any competitor can justify: overlays, focus rings, chart palettes (bring the charts back — categorical palettes that stay distinguishable in both modes is a genuinely unsolved problem and would pull in the entire data-viz crowd), gradient stops, brand-color-from-uploaded-logo.

The semantic layer isn't the fifth priority, it's the moat. Primitives are a palette; aliases are a design system, and they're the thing that makes the export irreplaceable once someone's codebase references them. Build it next.

On per-mode manual: keep both. Solve for contrast automatically, show the result, let them nudge. "Automatic, but yours" is the pitch.

Distribution upside you're underrating: the gallery is not a growth loop, it's a corpus. Every published token set is a public artifact — SEO surface, remix target, and eventually the reference dataset. And the export format is the real land grab: publish an npm package that consumes your JSON, and every project that installs it makes you infrastructure rather than a toy. That's the version where this gets bigger than a side project.

### The Outsider (anonymized as E)

I read the pitch three times and still can't tell you what problem I have that this solves. "Design token" means nothing to me until step four of an explanation. "Semantic alias layer," "per-mode DTCG JSON," "neutral ramp from two lightness endpoints" — these are words for people who already own the problem, and those people already own a solution.

So who arrives at this URL? Someone who Googled "dark mode contrast color generator." That person has exactly one question: *will my colors break in dark mode, and what do I do about it?* That's the only sentence in the whole brief that a stranger understands and cares about. Everything else — six steps, typography, layout, interactions — is a table of contents for a product nobody asked for a table of contents to.

The tell: you spent two weeks and eight redesigns on Colors and you're calling that a problem. It's not. It's the market telling you where the actual work is. Nobody redesigns a radio list eight times because there's nothing there.

Cut steps 3–6. Not defer — cut, delete the placeholders. A wizard with four dead steps reads as abandoned; a single tool that does one thing reads as finished.

On the manual-vs-automatic bet: hiding hexes will lose you the audience. But "designers want control" is not the same as "designers want to type hex codes twice." Automate it, show the result, let them nudge. Default-good, override-possible. Anyone who genuinely wants to hand-tune every mode already has Figma open.

On the gallery: browsing strangers' color palettes is not a thing people do for fun. That's scaffolding for an audience you don't have. Cut it.

Name the tool after the pain, not the artifact.

### The Executor (anonymized as C)

Two weeks. One and a half steps. Eight redesigns of one screen. That's your answer to every question above.

Monday morning, do this: stop building steps. Cut 3, 4, 5, 6 out of the wizard entirely — not "defer," delete the placeholders and the stepper. Rename the product to what it actually is: a color-token generator with light/dark modes that exports to Figma. That's shippable this week, and the Figma export you just verified is the only thing in this project a stranger would care about.

On per-mode manual tweaking: you already built it, it works, it's in sync-until-override. Don't rebuild it as auto-contrast. Add one thing on top — a contrast-fix button per swatch that nudges to 4.5:1 in the current mode. That's an afternoon and it delivers the accessibility promise without a solver architecture rewrite you'll redesign four times.

Semantic layer before anything else. It's a mapping file plus a reference resolver — maybe two evenings, no new UI needed if you ship sane defaults (bg/surface/text/border/accent) and let editing wait. Without it, your export is a palette and nobody wires a palette into a real system. Typography and layout steps are worth zero next to this.

Cut Firestore, cut the gallery, cut fork, cut /{id}. That's weeks of auth-and-persistence work for a growth loop you have no evidence of. URL-encode the state into a query string instead — sharing solved in one function, no backend.

Distribution: after semantic tokens ship, write one post showing the Figma import working end to end. That's the whole plan. Ship in two weeks or admit it's a hobby.

---

## Peer reviews

**Anonymization mapping:** A = Expansionist · B = Contrarian · C = Executor · D = First Principles · E = Outsider

### Review 1

**1. Strongest: D.** It's the only response that names the contradiction at the centre of the pitch — "accessibility-checked" and "hand-tune each mode's hex" cannot both be promises; one you enforce, the other you merely report, and reporting is what uicolors already does. It also reframes frequency correctly: token generation is a once-per-system act, maintenance is the recurring pain, and a 6-step wizard is architecturally shaped for the wrong one. B lands the same n=0 critique; C is the best operational plan (URL-encoded state instead of Firestore is the single sharpest concrete call in the council).

**2. Biggest blind spot: A.** It treats two weeks of unvalidated output as a moat, then *adds* scope — chart palettes, gradients, logo extraction, an npm package, a gallery-as-corpus. After one step in two weeks, prescribing five more surfaces is the exact failure mode the other four diagnosed. It never asks whether anyone wants this.

**3. All five missed:**
- **The channel.** Everyone agrees Figma export is the wedge, then proposes a blog post. Figma Community plugin search *is* the discovery surface for Figma users. A web app has no distribution; a plugin has a directory.
- **The binding constraint is the author's iteration rule, not scope.** Cutting to semantic aliases doesn't help if that screen gets eight redesigns too. Nobody proposed a stopping rule or time-box.
- **No definition of success.** Free, solo, no monetisation — is the win users, portfolio, or craft? D gestures at it but nobody makes it the first decision.
- **The obvious test case is in hand:** rebuild the author's own design system with the tool. That validates the alias layer without recruiting strangers.

### Review 2

**1. Strongest: C.** It's the only response that converts diagnosis into a costed plan: semantic layer as "a mapping file plus a reference resolver, two evenings," contrast-fix button instead of a solver rewrite, URL-encoded state replacing Firestore/auth entirely. That last one is the single best idea in the council — it kills the sharing feature's cost without killing the feature. D has the sharpest *analytic* line (the "accessibility-checked" promise and manual per-mode hex editing are contradictory), but stops at "go find five designers."

**2. Biggest blind spot: A.** It reads one verified Figma import as a moat and responds by *adding* scope — chart palettes, gradient stops, logo extraction, an npm package — to a project that produced 1.5 steps in two weeks. Throughput is the binding constraint and A never mentions it.

**3. All five missed distribution mechanics.** Every response says "cut the gallery" and then leaves acquisition blank except C's one blog post. Nobody proposed shipping where the users already are: a Figma plugin, or a Tailwind/shadcn config export. Nobody asked whether Figma's native variables/modes make this a feature Figma absorbs within a year. And nobody questioned "free, zero cost" as a strategy — no sustainability, and a solo maintainer owning an accessibility promise indefinitely.

### Review 3

**1. Strongest: D.** It's the only response that finds a logical contradiction rather than asserting a preference: "accessibility-checked" and "hand-tune each mode's hex" cannot both be promised, and if the user picks hexes you can only *report* contrast — which uicolors already does. D also correctly reframes the problem as maintenance (recurring) versus generation (one-time), and names the craft-practice-vs-adoption fork instead of assuming adoption. B is close and contributes the best falsifiable test, but undercuts itself: an alias structure "nobody can copy from a screenshot" is copyable the moment you ship the JSON. C is the most actionable and correctly cheap (query-string sharing, contrast-fix button).

**2. Biggest blind spot: A.** It's the most forceful and least grounded — "semantic layer is the moat," "publish an npm package," "gallery is a corpus," plus new scope (chart palettes, logo extraction) while claiming to cut scope. It asserts "nobody does per-mode well" with no evidence; Material Theme Builder and Tokens Studio both handle modes. A flatters the sunk cost. E's positioning critique is sharp but its central move — eight redesigns as "the market telling you where the work is" — is a non sequitur; solo fixation is not demand.

**3. All five missed:** the Figma-export wedge sits directly in Figma's own roadmap and is absorbable overnight; code-side output (Tailwind/CSS/DTCG interop) is where repeat usage actually lives and nobody costed it; "find five designers" is prescribed by three responses with zero distribution plan for reaching them; and none questioned whether a free solo tool needs a moat at all — the whole council imported a venture frame into a side project.

### Review 4

**1. Strongest: D.** It's the only response that refuses to answer the five questions until the goal is settled, and it names the real fork correctly — craft practice vs adoption want opposite decisions. It also lands the sharpest technical catch nobody else makes cleanly: "accessibility-checked" and "hand-tune each mode's hex" are contradictory promises; you can only report contrast, not guarantee it. C is the best *operational* answer (URL-encode state instead of Firestore, contrast-fix button instead of a solver rewrite, two evenings for aliases) and is the one worth executing.

**2. Biggest blind spot: B.** Most confident, most misread. "Vending machine for something people need a subscription to" is a SaaS retention critique aimed at a free, zero-cost tool with no monetization intent. Eight redesigns at n=0 isn't a failure mode when craft is the point — it's the deliverable. B then cuts everything *and* demands five stranger user tests, which is more work than shipping. A's blind spot is opposite: it adds chart palettes, gradients, logo extraction and an npm package to a project that managed 1.5 steps in a fortnight.

**3. All five missed:** the Duck's Lab series context. The color engine — per-mode derivation that stays in sync until overridden — is a reusable module across recipy/trip/tokens. That's compounding value independent of any user, and it reframes "wasted two weeks" as infrastructure. Also unexamined: one successful Figma import is not a verified export, and step 1 being "Framework" means the wizard is really a target selector — the fix may be tabs, not amputation.

### Review 5

**1. Strongest: B.** It's the only one that names the real substitution risk — Tokens Studio wins on *location*, not palette quality — and reframes the output as a one-time artifact serving a workflow about change over time. It's also the only one that proposes a falsifiable test (five strangers, does anyone re-open it). D reaches the same insight and adds the sharpest single catch in the council: "accessibility-checked" and "hand-tune each mode's hex" are contradictory promises. C is the most executable but its "two evenings" alias estimate is fantasy for someone who redesigned one screen eight times.

**2. Biggest blind spot: A.** It treats verified Figma export plus per-mode sync as a moat. That's a weekend of Variables API work, and Figma keeps absorbing this category natively. Then it prescribes chart palettes, gradients, logo extraction, *and* an npm package — more surface for a solo dev who hasn't finished step 2.

**3. All five missed:** the consensus that semantic aliases are the moat is wrong. DTCG alias resolution is trivial; Radix, Tailwind and shadcn already ship opinionated alias sets for free. Also unaddressed: distribution, not scope, is the bottleneck — none said where the five designers come from. And nobody asked WCAG 2 vs APCA, which decides whether "accessibility-checked" is a real claim.

**Peer review tally:** Strongest — D (First Principles) ×3, C (Executor) ×1, B (Contrarian) ×1. Biggest blind spot — A (Expansionist) ×4, B (Contrarian) ×1.

---

## Chairman's verdict

### Where the council agrees

**Cut steps 3-6. Unanimous, 5/5.** Not defer — delete the placeholders. Typography, Layout, and Interactions are commodity tables of numbers. A wizard with four dead steps reads as abandoned; one tool that does one thing reads as finished.

**Cut Firestore, the gallery, fork, and /{id}. Unanimous, 5/5.** That is weeks of auth-and-persistence work to build a growth loop with zero evidence behind it. Nobody browses strangers' palettes for fun.

**Build the semantic alias layer next. 4/5.** Without it the export is a palette, and nobody wires a palette into a real system. It comes before any remaining wizard step.

**Resolve manual-vs-automatic as "default-good, override-possible." 4/5.** Solve contrast automatically, show the result, let the user nudge. Do not hide the hexes (that loses the audience) and do not ask them to type hexes twice.

**Two weeks producing one step, redesigned eight times at n=0, is the central fact.** Every advisor led with it. It is not a scoping problem; it is a throughput and stopping-rule problem.

### Where the council clashes

**Is the per-mode color engine a moat, or a weekend of work?** The Expansionist calls it genuinely hard and says nobody does it well. Four of five reviewers called this the council's biggest blind spot: Material Theme Builder and Tokens Studio both handle modes, and Figma keeps absorbing this category natively. Reasonable advisors disagree because "hard to build well" and "hard to copy" are different things, and only the second one is a moat. The engine is good work; it is not defensible.

**Are semantic aliases the moat?** Four advisors say yes. Review 5 dissents hard: DTCG alias resolution is trivial, and Radix, Tailwind, and shadcn already ship opinionated alias sets for free. The dissent is right about defensibility and wrong about priority. Build the alias layer because it makes the output *usable*, not because it protects you.

**Is the eight-redesign loop a failure or the deliverable?** The Contrarian and Executor treat it as pathology. Review 4 pushes back: for a free side project with no monetization, craft *is* the point, and "vending machine for something people need a subscription to" is a SaaS retention critique aimed at a tool that never intended retention. This is the real unresolved tension, and it cannot be settled by the council — only by the author naming the goal.

### Blind spots the council caught

**The channel, not the scope, is the bottleneck.** Every advisor agreed the Figma export is the wedge, then proposed a blog post as distribution. Figma Community plugin search *is* the discovery surface for Figma users. A web app has no directory; a plugin does.

**Nobody proposed a stopping rule.** Cutting to two features does not help if the alias screen also gets redesigned eight times. The iteration habit is the binding constraint, and no advisor addressed it.

**Nobody defined success.** Free, solo, no monetization — is the win users, portfolio, reusable infrastructure, or craft practice? Every recommendation in this council silently assumes adoption.

**The test case is already in hand.** Rebuild the author's own design system with the tool. It needs no strangers, and it will immediately expose whether the primitive-only export is useful and exactly what the alias layer must do.

**The Duck's Lab series changes the math.** The color engine is a reusable module across recipy, trip, and tokens. That is compounding value independent of any user, which reframes "two wasted weeks" as infrastructure.

**One successful import is not a verified export.** And WCAG 2 vs APCA was never asked, which decides whether "accessibility-checked" is a real claim or a number next to a swatch.

### The recommendation

**Name the goal first, in one sentence, before writing another line of code.** The council split cleanly on this and everything downstream depends on it. Two honest options:

*If this is craft practice and a portfolio piece* — which the evidence supports, given eight redesigns of one screen and a documented no-ship-and-fix-later principle — then most of this council's advice does not apply. Keep polishing Colors. But be honest that adoption is not the goal, delete the gallery and Firestore from the README so they stop generating phantom work, and stop measuring yourself against uicolors.

*If adoption is the goal*, then execute the Executor's plan, with the First Principles Thinker's correction:

1. Delete steps 3-6, the stepper, Firestore, the gallery, and fork from both the code and the README.
2. Build the semantic alias layer with sane defaults (bg / surface / text / border / accent). This is what makes the export usable.
3. Resolve the accessibility contradiction: auto-solve each color's per-mode value to hit its contrast target, show the result, allow a nudge. "Accessibility-checked" and "you pick every hex" cannot both be true.
4. Replace sharing with URL-encoded state in a query string. One function, no backend.
5. Ship as a Figma plugin, not only a web app. That is the only channel with a directory.

The chairman sides with the First Principles Thinker over the majority on sequencing: do not answer the five questions until the goal is named. But the chairman departs from the majority on one point — the semantic layer is not a moat and should not be sold as one. Build it because a palette is not a design system, and accept that this tool's advantage is taste and speed, not defensibility. For a free side project, that is a perfectly good answer.

### The one thing to do first

**Rebuild your own real design system — the one whose Figma variables you exported — using the tool, end to end.** Not a demo palette. The actual thing, with its actual alias structure.

You will learn more in that one sitting than from any further redesign: whether the primitive export is genuinely usable, exactly which semantic tokens are non-negotiable, and whether the per-mode model survives contact with a system that already exists. It requires no strangers, no auth, no gallery, and it converts the "is this useful?" question from opinion into evidence.
