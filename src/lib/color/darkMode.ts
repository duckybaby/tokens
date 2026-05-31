// Dark mode color generation via @ant-design/colors.
//
// AD's generate() returns a 10-step ramp tuned for the requested theme
// against the requested background. For dark mode, theme="dark" rotates
// hue and adjusts saturation/value to look right on a dark surface — the
// thing the OKLCH-based methodology was supposed to do but kept producing
// surprises (gamut clipping, contrast targeting that looked off).
//
// We use step 6 (index 5) as the "primary" position — that's AD's
// convention for the seed-equivalent slot in their ramps. Step 1 is the
// lightest, step 10 is the darkest; step 6 reads as "your color, tinted
// for this theme."
//
// The dark surface (#171717) matches the .dark { --background } token in
// globals.css. Keeping these aligned means the generated dark variants
// are tuned against the actual surface they'll render on.

import { generate } from "@ant-design/colors";

export const DARK_SURFACE_HEX = "#171717";

// AD's convention: step 6 is the seed-equivalent for the theme.
const PRIMARY_INDEX = 5;

/**
 * Dark-mode variant of a light color. Returns a single hex tuned to read
 * well against the dark surface. Use for the "what does this color look
 * like in dark mode" preview and for the dark-mode export tokens.
 */
export function generateDarkVariant(lightHex: string): string {
  const ramp = generate(lightHex, {
    theme: "dark",
    backgroundColor: DARK_SURFACE_HEX,
  });
  return ramp[PRIMARY_INDEX] ?? lightHex;
}

/**
 * Full 10-step dark ramp for a light color. Useful later for generating
 * dark hover / border / focus states off the same seed.
 */
export function generateDarkRamp(lightHex: string): string[] {
  return generate(lightHex, {
    theme: "dark",
    backgroundColor: DARK_SURFACE_HEX,
  });
}

/**
 * Light-mode variant of a color. AD's default theme returns a 10-step
 * light ramp; step 6 is the seed-equivalent. Used when deriving a light
 * value from a dark one (the reverse of generateDarkVariant).
 */
export function generateLightVariant(darkHex: string): string {
  const ramp = generate(darkHex);
  return ramp[PRIMARY_INDEX] ?? darkHex;
}

/**
 * Derive a color's value for `target` mode from a source hex (the value in
 * the other mode). This is the "starting point" for the non-default mode,
 * which the user then tweaks. Light->dark adds the surface-tuned punch
 * dark mode needs; dark->light recovers a light-surface value.
 */
export function deriveVariant(
  sourceHex: string,
  target: "light" | "dark",
): string {
  return target === "dark"
    ? generateDarkVariant(sourceHex)
    : generateLightVariant(sourceHex);
}
