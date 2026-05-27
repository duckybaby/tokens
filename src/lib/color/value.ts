// Hex-only color helpers. Normalize any input (hex shorthand, hex with
// alpha, css color names, rgb()/hsl()/oklch() functional forms) into our
// canonical lowercase #rrggbb form. Internal color math elsewhere uses
// culori's HSL converter where lightness/saturation manipulation is
// needed (status anchors, contrast fix suggestions).

import { formatHex, parse } from "culori";
import type { ColorValue } from "@/types";

export function colorFromHex(hex: string): ColorValue {
  const parsed = parse(hex);
  if (!parsed) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const normalized = formatHex(parsed);
  if (!normalized) {
    throw new Error(`Could not normalize color: ${hex}`);
  }
  return { hex: normalized };
}

// Parse any CSS color string (hex, rgb(), hsl(), named, etc.) into our
// ColorValue. Useful when consuming user input or library output that
// isn't already hex.
export function colorFromCss(css: string): ColorValue {
  const parsed = parse(css);
  if (!parsed) {
    throw new Error(`Invalid color: ${css}`);
  }
  const hex = formatHex(parsed);
  if (!hex) {
    throw new Error(`Could not convert to hex: ${css}`);
  }
  return { hex };
}
