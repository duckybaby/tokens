// Core shared types. Used across lib/color, lib/tokens, and component props.

export type OklchColor = {
  l: number; // 0..1
  c: number; // 0..~0.4
  h: number; // 0..360
};

export type ColorValue = {
  oklch: OklchColor;
  hex: string;
  cssOklch: string; // e.g. "oklch(65% 0.18 250)"
};

export type ContrastLevel =
  | "aaNormal"
  | "aaLarge"
  | "aaaNormal"
  | "aaaLarge";

export type ContrastPasses = Record<ContrastLevel, boolean>;

export type ContrastFix = {
  oklch: OklchColor;
  hex: string;
  ratio: number;
};

export type ContrastResult = {
  ratio: number;
  passes: ContrastPasses;
  // Nearest OKLCH lightness that hits the AA-normal target (4.5:1), keeping h/c.
  // null when the input already passes AA-normal.
  fixAaNormal: ContrastFix | null;
};

export type Ramp = {
  // Keys like "50", "100", ..., "950". Values are hex strings.
  steps: Record<string, string>;
  // The original seed color the ramp was derived from.
  seed: ColorValue;
};
