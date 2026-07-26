// Self-check for the semantic token layer.
//
// This is a server component, so the assertions run during `next build`
// (and on every dev request). If the semantic mapping breaks, the build
// fails — no separate test runner, no new dependency, and the alias
// resolution that a standalone node script cannot do comes for free.
//
// Visit /check to see the current numbers.

import { parse, wcagContrast } from "culori";
import { resolveSemantic, semanticRoleIds } from "@/lib/tokens/semantic";
import type { ColorMode, WizardConfig } from "@/types/wizard";

// The shipped defaults. Checking these means the tool is accessible out of
// the box, before the user touches anything.
const DEFAULTS = {
  colorModes: { light: true, dark: true, default: "light", auto: "dark" },
  brandColor: { light: { hex: "#3b82f6" }, dark: { hex: "#3672d5" } },
  statusColors: {
    success: { light: { hex: "#16a34a" }, dark: { hex: "#16a34a" } },
    error: { light: { hex: "#dc2626" }, dark: { hex: "#dc2626" } },
    warning: { light: { hex: "#eab308" }, dark: { hex: "#eab308" } },
    info: { light: { hex: "#2563eb" }, dark: { hex: "#2563eb" } },
  },
  statusLabels: { success: "Success", error: "Error", warning: "Warning", info: "Info" },
  secondaryColors: [],
  tertiaryColors: [],
  neutral: { light: { hex: "#fafafa" }, dark: { hex: "#0a0a0a" } },
} as unknown as WizardConfig;

const MODES: ColorMode[] = ["light", "dark"];

function ratio(a: string, b: string): number {
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return 0;
  return wcagContrast(pa, pb);
}

// Relative luminance proxy: contrast against black rises with lightness.
function lightness(hex: string): number {
  return ratio(hex, "#000000");
}

type Check = { name: string; detail: string; pass: boolean };

function runChecks(): Check[] {
  const checks: Check[] = [];
  const sets = Object.fromEntries(
    MODES.map((m) => [m, resolveSemantic(DEFAULTS, m)]),
  ) as Record<ColorMode, ReturnType<typeof resolveSemantic>>;

  // 1. Every declared role resolves in every mode.
  const ids = semanticRoleIds();
  const missing = MODES.flatMap((m) =>
    ids.filter((id) => !/^#[0-9a-f]{6}$/i.test(sets[m][id]?.hex ?? "")).map((id) => `${m}:${id}`),
  );
  checks.push({
    name: "All roles resolve",
    detail: missing.length ? `missing ${missing.join(", ")}` : `${ids.length} roles × ${MODES.length} modes`,
    pass: missing.length === 0,
  });

  // 2. The asymmetry claim. Light: a raised card matches the page and is
  //    separated by a border. Dark: raised is lighter than the page.
  checks.push({
    name: "Light — raised surface equals base",
    detail: `${sets.light["bg.raised"].hex} vs ${sets.light["bg.base"].hex}`,
    pass: sets.light["bg.raised"].hex === sets.light["bg.base"].hex,
  });
  checks.push({
    name: "Dark — raised surface is lighter than base",
    detail: `${sets.dark["bg.raised"].hex} over ${sets.dark["bg.base"].hex}`,
    pass: lightness(sets.dark["bg.raised"].hex) > lightness(sets.dark["bg.base"].hex),
  });

  // 3. Body text clears AA on its own surface, in both modes.
  for (const m of MODES) {
    const r = ratio(sets[m]["text.primary"].hex, sets[m]["bg.base"].hex);
    checks.push({
      name: `${m} — body text on page AA`,
      detail: `${r.toFixed(2)}:1`,
      pass: r >= 4.5,
    });
  }

  // 4. Text on the solid accent is solved from contrast, not chosen.
  for (const m of MODES) {
    const r = ratio(sets[m]["text.onAccent"].hex, sets[m]["accent.default"].hex);
    checks.push({
      name: `${m} — text on accent AA`,
      detail: `${sets[m]["text.onAccent"].hex} at ${r.toFixed(2)}:1`,
      pass: r >= 4.5,
    });
  }

  // 5. Status text on its own tinted background, both modes. This is the
  //    pairing that breaks most often when dark mode is an afterthought.
  for (const m of MODES) {
    const worst = (["success", "error", "warning", "info"] as const)
      .map((k) => ({ k, r: ratio(sets[m][`${k}.text`].hex, sets[m][`${k}.subtle`].hex) }))
      .sort((a, b) => a.r - b.r)[0];
    checks.push({
      name: `${m} — status text on tint AA`,
      detail: `worst is ${worst.k} at ${worst.r.toFixed(2)}:1`,
      pass: worst.r >= 4.5,
    });
  }

  // 6. Refs point at real primitive paths, so DTCG aliases will resolve.
  const badRefs = ids.filter(
    (id) => !/^(neutral|primary|success|error|warning|info)\.\d+$|^(white|black)$/.test(sets.light[id].ref),
  );
  checks.push({
    name: "Refs are valid primitive paths",
    detail: badRefs.length ? badRefs.join(", ") : "all alias targets well-formed",
    pass: badRefs.length === 0,
  });

  return checks;
}

export default function CheckPage() {
  const checks = runChecks();
  const failed = checks.filter((c) => !c.pass);

  // Fail the build rather than shipping a broken mapping.
  if (failed.length > 0) {
    throw new Error(
      `Semantic layer self-check failed:\n${failed.map((f) => `  ${f.name} — ${f.detail}`).join("\n")}`,
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-8 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Semantic layer self-check</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Runs at build time against the shipped defaults. A failure here fails
        the build.
      </p>
      <ul className="mt-8 space-y-2">
        {checks.map((c) => (
          <li
            key={c.name}
            className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2 text-sm"
          >
            <span className="font-medium">{c.name}</span>
            <span className="font-mono text-xs text-muted-foreground">{c.detail}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
