// Throwaway sample generator: emits per-mode DTCG color files for a quick
// Figma import test. Reuses the SAME math as the app (HSL interpolation for
// ramps, @ant-design/colors for the dark seed) so the sample matches what
// the real exporter will produce. Not wired into the app; safe to delete.
//
// Run: node scripts/figma-sample.mjs

import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { converter, formatHex, parse } = require("culori");
const { generate } = require("@ant-design/colors");

const toHsl = converter("hsl");
const toRgb = converter("rgb");

// Figma variable color value: the DTCG 2025.10 structured form
// (colorSpace + 0-1 components) plus Figma's `hex` convenience field.
// Hex strings alone are rejected by Figma's import, which is what broke
// the first sample.
function colorValue(hex) {
  const rgb = toRgb(parse(hex));
  return {
    colorSpace: "srgb",
    components: [rgb.r, rgb.g, rgb.b],
    alpha: 1,
    hex: (formatHex(parse(hex)) ?? hex).toUpperCase(),
  };
}

// DTCG / Tailwind scale: 11 steps, seed at 500 (index 5).
const LABELS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const ANCHOR = 5;
const LIGHT_L = 0.97;
const DARK_L = 0.13;

function generateScale(seedHex) {
  const hsl = toHsl(parse(seedHex));
  const h = hsl?.h ?? 0;
  const s = hsl?.s ?? 0;
  const seedL = hsl?.l ?? 0.5;
  const norm = formatHex(parse(seedHex)) ?? seedHex;
  const lightEnd = Math.max(LIGHT_L, seedL);
  const darkEnd = Math.min(DARK_L, seedL);
  const last = LABELS.length - 1;

  const out = {};
  LABELS.forEach((label, i) => {
    let hex;
    if (i === ANCHOR) hex = norm;
    else if (i < ANCHOR) {
      const t = i / ANCHOR;
      const l = lightEnd + (seedL - lightEnd) * t;
      hex = formatHex({ mode: "hsl", h, s, l });
    } else {
      const t = (i - ANCHOR) / (last - ANCHOR);
      const l = seedL + (darkEnd - seedL) * t;
      hex = formatHex({ mode: "hsl", h, s, l });
    }
    out[label] = { $type: "color", $value: colorValue(hex ?? norm) };
  });
  return out;
}

function neutralScale(lightHex, darkHex) {
  const lightL = toHsl(parse(lightHex))?.l ?? 0.97;
  const darkL = toHsl(parse(darkHex))?.l ?? 0.13;
  const last = LABELS.length - 1;
  const out = {};
  LABELS.forEach((label, i) => {
    let hex;
    if (i === 0) hex = formatHex(parse(lightHex));
    else if (i === last) hex = formatHex(parse(darkHex));
    else {
      const l = lightL + (darkL - lightL) * (i / last);
      hex = formatHex({ mode: "hsl", h: 0, s: 0, l });
    }
    out[label] = { $type: "color", $value: colorValue(hex ?? lightHex) };
  });
  return out;
}

// AD dark seed: step 6 (index 5) of the dark ramp tuned to #171717.
function darkSeed(lightHex) {
  const ramp = generate(lightHex, { theme: "dark", backgroundColor: "#171717" });
  return ramp[5] ?? lightHex;
}

// Sample config (matches the app's defaults + one secondary accent).
const LIGHT_SEEDS = {
  primary: "#3b82f6",
  success: "#16a34a",
  error: "#dc2626",
  warning: "#eab308",
  info: "#2563eb",
  "secondary-1": "#8b5cf6",
};
const NEUTRAL = { light: "#fafafa", dark: "#0a0a0a" };

const lightDoc = {};
const darkDoc = {};
for (const [name, seed] of Object.entries(LIGHT_SEEDS)) {
  lightDoc[name] = generateScale(seed);
  darkDoc[name] = generateScale(darkSeed(seed));
}
// Neutral is shared: identical hex in both files (only its role flips).
lightDoc.neutral = neutralScale(NEUTRAL.light, NEUTRAL.dark);
darkDoc.neutral = neutralScale(NEUTRAL.light, NEUTRAL.dark);

mkdirSync("samples/figma", { recursive: true });
writeFileSync("samples/figma/colors.light.json", JSON.stringify(lightDoc, null, 2) + "\n");
writeFileSync("samples/figma/colors.dark.json", JSON.stringify(darkDoc, null, 2) + "\n");
console.log("Wrote samples/figma/colors.light.json and colors.dark.json");
