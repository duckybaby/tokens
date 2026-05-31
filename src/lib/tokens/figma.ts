// Figma variable export.
//
// Figma imports design tokens as DTCG JSON, one file per mode column. Each
// color value is the DTCG 2025.10 structured form (colorSpace + 0-1
// components) plus Figma's `hex` convenience field — a bare hex string is
// rejected by Figma's importer. Paths must be identical across the per-mode
// files so Figma matches them into one variable with a value per mode.
//
// This emits the primitive layer: each color becomes a full ramp at the
// active framework's scale (primary, the four statuses, secondary-N,
// tertiary-N, and neutral). The semantic alias layer (bg/text/border that
// reference these) is a later addition.
//
// We reuse generateScale / generateNeutralScale so the export matches the
// preview's ramps exactly — one source of truth for the color math.

import { converter, formatHex, parse } from "culori";
import type { ColorMode, WizardConfig } from "@/types/wizard";
import { STATUS_KEYS } from "@/lib/color/status";
import {
  generateScale,
  generateNeutralScale,
  type RampStep,
} from "@/lib/color/ramp";
import { zipStore } from "./zip";

const toRgb = converter("rgb");

type FigmaColorValue = {
  colorSpace: "srgb";
  components: [number, number, number];
  alpha: number;
  hex: string;
};

type FigmaToken = { $type: "color"; $value: FigmaColorValue };
type FigmaGroup = Record<string, FigmaToken>;
type FigmaDoc = Record<string, FigmaGroup>;

// Hex -> Figma's structured color value. Components are 0-1 floats (DTCG);
// `hex` is Figma's added convenience field, uppercased.
export function figmaColorValue(hex: string): FigmaColorValue {
  const rgb = toRgb(parse(hex));
  return {
    colorSpace: "srgb",
    components: [rgb?.r ?? 0, rgb?.g ?? 0, rgb?.b ?? 0],
    alpha: 1,
    hex: (formatHex(parse(hex)) ?? hex).toUpperCase(),
  };
}

function rampToGroup(steps: RampStep[]): FigmaGroup {
  const group: FigmaGroup = {};
  for (const step of steps) {
    group[step.label] = { $type: "color", $value: figmaColorValue(step.hex) };
  }
  return group;
}

// One DTCG document for a single mode: every color as a full ramp. Neutral
// uses the shared endpoints (its hexes are the same across modes; only the
// role mapping flips, which Figma variables do not carry).
function buildModeDoc(config: WizardConfig, mode: ColorMode): FigmaDoc {
  const fw = config.framework;
  const doc: FigmaDoc = {};

  doc.primary = rampToGroup(generateScale(config.brandColor[mode].hex, fw));

  for (const key of STATUS_KEYS) {
    doc[key] = rampToGroup(generateScale(config.statusColors[key][mode].hex, fw));
  }

  config.secondaryColors.forEach((accent, i) => {
    doc[`secondary-${i + 1}`] = rampToGroup(generateScale(accent[mode].hex, fw));
  });

  config.tertiaryColors.forEach((accent, i) => {
    doc[`tertiary-${i + 1}`] = rampToGroup(generateScale(accent[mode].hex, fw));
  });

  doc.neutral = rampToGroup(
    generateNeutralScale(config.neutral.light.hex, config.neutral.dark.hex, fw, mode),
  );

  return doc;
}

// Map of filename -> DTCG document, one per enabled mode. At least one mode
// is always enabled, so this never returns empty.
export function buildFigmaDocs(config: WizardConfig): Record<string, FigmaDoc> {
  const out: Record<string, FigmaDoc> = {};
  if (config.colorModes.light) {
    out["colors.light.json"] = buildModeDoc(config, "light");
  }
  if (config.colorModes.dark) {
    out["colors.dark.json"] = buildModeDoc(config, "dark");
  }
  return out;
}

// Build the per-mode files and pack them into a single zip blob.
export function buildFigmaZip(config: WizardConfig): Blob {
  const docs = buildFigmaDocs(config);
  const enc = new TextEncoder();
  const entries = Object.entries(docs).map(([name, doc]) => ({
    name,
    data: enc.encode(JSON.stringify(doc, null, 2) + "\n"),
  }));
  const bytes = zipStore(entries);
  // Copy into a fresh ArrayBuffer so the BlobPart type is exactly
  // Uint8Array<ArrayBuffer> (not ArrayBufferLike) under strict TS.
  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);
  return new Blob([buffer], { type: "application/zip" });
}

// Trigger a browser download of the Figma zip. Client-only (uses document).
// No UI wires this yet; call it directly when the Finish step lands.
export function downloadFigmaZip(
  config: WizardConfig,
  filename = "colors-figma.zip",
): void {
  const url = URL.createObjectURL(buildFigmaZip(config));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
