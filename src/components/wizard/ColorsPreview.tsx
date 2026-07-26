"use client";

// Right-panel preview for the Colors step. Renders inside the frosted
// glass card in WizardShell, so all content uses the white-on-glass
// palette (uppercase 35% labels, 85% values, 55% subtle).
//
// A segmented control in the card header (PreviewModeToggle) switches
// between three views:
//   • All shades  — every color as a full ramp on the 50-950 scale,
//                   with role dots (anchor big, background/text small).
//   • Readability — each color's AA contrast on light and dark surfaces.
//   • Dark mode   — each color's @ant-design dark variant on #171717.
//
// The list covers brand + status by default, and secondary/tertiary as
// the user adds them. The card fills the panel height (WizardShell), so
// "all shades" flexes up to 16 ramps into the available space.

import { Fragment, useMemo, type ReactNode } from "react";
import { useWizard } from "@/lib/wizard/store";
import { usePreviewView } from "@/lib/wizard/previewView";
import { useEffectiveMode } from "@/lib/wizard/mode";
import {
  generateScale,
  generateNeutralScale,
  dotColor,
  roleModifier,
  type RampStep,
} from "@/lib/color/ramp";
import { SwatchTooltip } from "./SwatchTooltip";
import { checkContrast } from "@/lib/color/contrast";
import { STATUS_KEYS } from "@/lib/color/status";
import type { ColorValue } from "@/types";
import type { ColorMode, NeutralConfig } from "@/types/wizard";

// Theme tokens rather than white-on-glass: this now sits inline in the
// colour section on the page background, not in a frosted panel.
const LABEL_STYLE = { color: "var(--color-muted-foreground)" };
const VALUE_STYLE = { color: "var(--color-foreground)" };
const SUBTLE_STYLE = { color: "var(--color-muted-foreground)" };

const LIGHT_SURFACE: ColorValue = { hex: "#ffffff" };
const DARK_SURFACE: ColorValue = { hex: "#171717" };

// Copy a hex value (uppercased) to the clipboard. Used by every ramp
// swatch via its tooltip's click handler.
function copyHex(hex: string) {
  void navigator.clipboard?.writeText(hex.toUpperCase());
}

type GroupName = "Brand" | "Status" | "Neutral" | "Secondary" | "Tertiary";
type PreviewColor = {
  id: string;
  group: GroupName;
  name: string;
  // Active-mode hex (for all-shades ramps + tooltips).
  hex: string;
  // Per-mode hexes (for the readability view, which checks each mode).
  light: string;
  dark: string;
  // Token prefix for tooltips, e.g. "primary", "success", "secondary-1".
  // Combined with the step label as `${token}.${label}`.
  token: string;
};

export function ColorsPreview() {
  const config = useWizard((s) => s.config);
  const colorsView = usePreviewView((s) => s.colorsView);
  const mode = useEffectiveMode();

  const colors = useMemo<PreviewColor[]>(() => {
    const list: PreviewColor[] = [
      {
        id: "brand",
        group: "Brand",
        name: "Brand",
        hex: config.brandColor[mode].hex,
        light: config.brandColor.light.hex,
        dark: config.brandColor.dark.hex,
        token: "primary",
      },
    ];
    for (const key of STATUS_KEYS) {
      const c = config.statusColors[key];
      list.push({
        id: key,
        group: "Status",
        name: config.statusLabels[key],
        hex: c[mode].hex,
        light: c.light.hex,
        dark: c.dark.hex,
        token: key,
      });
    }
    config.secondaryColors.forEach((c, i) =>
      list.push({
        id: c.id,
        group: "Secondary",
        name: `Secondary ${i + 1}`,
        hex: c[mode].hex,
        light: c.light.hex,
        dark: c.dark.hex,
        token: `secondary-${i + 1}`,
      }),
    );
    config.tertiaryColors.forEach((c, i) =>
      list.push({
        id: c.id,
        group: "Tertiary",
        name: `Tertiary ${i + 1}`,
        hex: c[mode].hex,
        light: c.light.hex,
        dark: c.dark.hex,
        token: `tertiary-${i + 1}`,
      }),
    );
    return list;
  }, [config, mode]);

  if (colorsView === "readability") {
    return (
      <ReadabilityView
        colors={withNeutralEndpoints(colors, config.neutral)}
        mode={mode}
      />
    );
  }
  return (
    <AllShadesView
      colors={colors}
      neutral={config.neutral}
      mode={mode}
    />
  );
}

// Neutral is two endpoints, not a single color. For the readability view
// (which works per color) we surface both endpoints as regular entries.
// The all-shades view renders the full neutral ramp instead, so it does
// not use this. The endpoints are mode-agnostic, so light/dark both carry
// the endpoint's own hex.
function withNeutralEndpoints(
  colors: PreviewColor[],
  neutral: NeutralConfig,
): PreviewColor[] {
  return [
    ...colors,
    { id: "neutral-light", group: "Neutral", name: "Light", hex: neutral.light.hex, light: neutral.light.hex, dark: neutral.light.hex, token: "neutral" },
    { id: "neutral-dark", group: "Neutral", name: "Dark", hex: neutral.dark.hex, light: neutral.dark.hex, dark: neutral.dark.hex, token: "neutral" },
  ];
}

// Insert a small group label before the first color of each group.
function withGroups(
  colors: PreviewColor[],
  renderRow: (c: PreviewColor) => ReactNode,
) {
  let last: GroupName | null = null;
  return colors.map((c) => {
    const showLabel = c.group !== last;
    last = c.group;
    return (
      <Fragment key={c.id}>
        {showLabel && (
          <p
            className="pt-1 text-[9px] font-medium uppercase tracking-widest first:pt-0"
            style={LABEL_STYLE}
          >
            {c.group}
          </p>
        )}
        {renderRow(c)}
      </Fragment>
    );
  });
}

// ── All shades ──────────────────────────────────────────────────────────

function AllShadesView({
  colors,
  neutral,
  mode,
}: {
  colors: PreviewColor[];
  neutral: NeutralConfig;
  mode: ColorMode;
}) {
  const ramps = useMemo(() => {
    const out: Record<string, RampStep[]> = {};
    for (const c of colors) out[c.id] = generateScale(c.hex);
    return out;
  }, [colors]);

  const neutralRamp = useMemo(
    () => generateNeutralScale(neutral.light.hex, neutral.dark.hex, mode),
    [neutral, mode],
  );

  // Neutral renders as one more ramp, in its own group, after the rest.
  const neutralColor: PreviewColor = {
    id: "neutral",
    group: "Neutral",
    name: "Neutral",
    hex: neutral.dark.hex,
    light: neutral.light.hex,
    dark: neutral.dark.hex,
    token: "neutral",
  };

  return (
    <div className="flex h-full flex-col gap-y-0.5 overflow-hidden">
      {withGroups(colors, (c) => (
        <RampRow color={c} steps={ramps[c.id]} />
      ))}
      <p
        className="pt-0.5 text-[9px] font-medium uppercase tracking-widest"
        style={LABEL_STYLE}
      >
        Neutral
      </p>
      <RampRow color={neutralColor} steps={neutralRamp} />
    </div>
  );
}

function RampRow({ color, steps }: { color: PreviewColor; steps: RampStep[] }) {
  const anchor = steps.find((s) => s.role === "anchor");
  return (
    // grid-rows 0fr->1fr reveal: a newly added color grows its row in, which
    // slides the rows below it down instead of letting them jump. The CSS
    // animation runs only on mount, so existing rows stay put.
    <div className="grid min-h-0 max-h-7 flex-1 grid-rows-[1fr] animate-reveal-down">
      <div className="flex min-h-0 items-stretch gap-2.5 overflow-hidden">
        <div className="flex w-16 shrink-0 flex-col justify-center overflow-hidden">
          <span className="truncate text-[10px] leading-tight" style={VALUE_STYLE}>
            {color.name}
          </span>
          <span
            className="font-mono text-[9px] uppercase leading-tight"
            style={SUBTLE_STYLE}
          >
            {(anchor?.hex ?? color.hex).replace("#", "")}
          </span>
        </div>
        <div className="flex min-h-0 flex-1 overflow-hidden rounded">
          {steps.map((step) => {
            const name = `${color.token}.${step.label}`;
            const modifier = roleModifier(step.role, color.name);
            const lines = [name, step.hex.toUpperCase()];
            if (modifier) lines.push(modifier);
            return (
              <SwatchTooltip
                key={step.label}
                className="relative flex-1 cursor-pointer"
                style={{ backgroundColor: step.hex }}
                lines={lines}
                hint="Click to copy hex value"
                onClick={() => copyHex(step.hex)}
              >
                {step.role && (
                  <span
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      width: step.role === "anchor" ? 6 : 4,
                      height: step.role === "anchor" ? 6 : 4,
                      backgroundColor: dotColor(step.hex),
                    }}
                  />
                )}
              </SwatchTooltip>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Readability ─────────────────────────────────────────────────────────

function ReadabilityView({
  colors,
  mode,
}: {
  colors: PreviewColor[];
  mode: ColorMode;
}) {
  return (
    <div className="flex flex-col gap-y-1 overflow-hidden">
      {withGroups(colors, (c) => (
        <ReadabilityRow color={c} mode={mode} />
      ))}
    </div>
  );
}

// Only the active mode is shown (left drives right): the active value
// checked against the active mode's surface (light on white, dark on
// #171717). Switch tabs to see the other mode.
function ReadabilityRow({
  color,
  mode,
}: {
  color: PreviewColor;
  mode: ColorMode;
}) {
  const surface = mode === "light" ? LIGHT_SURFACE : DARK_SURFACE;
  const res = checkContrast({ hex: color.hex }, surface);
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <span
        className="h-4 w-4 shrink-0 rounded"
        style={{ backgroundColor: color.hex }}
      />
      <span className="w-14 shrink-0 truncate" style={VALUE_STYLE}>
        {color.name}
      </span>
      <ContrastPill
        surface={mode === "light" ? "Light" : "Dark"}
        ratio={res.ratio}
        pass={res.passes.aaNormal}
      />
    </div>
  );
}

function ContrastPill({
  surface,
  ratio,
  pass,
}: {
  surface: string;
  ratio: number;
  pass: boolean;
}) {
  return (
    <span
      className="flex flex-1 items-center justify-between gap-1 rounded px-1.5 py-0.5 font-mono tabular-nums"
      style={{
        backgroundColor: pass ? "rgba(16,185,129,0.18)" : "rgba(244,63,94,0.18)",
        color: pass ? "rgb(167,243,208)" : "rgb(254,205,211)",
      }}
    >
      <span>{surface}</span>
      <span>
        {ratio} {pass ? "AA" : "✕"}
      </span>
    </span>
  );
}

