// Core shared types. Used across lib/color, lib/tokens, and component props.
//
// Hex-only model (2026-05-26): the earlier OKLCH-based ColorValue (which
// carried both an OklchColor object and a cssOklch string alongside hex)
// was retired. All internal color math now runs on hex strings, with HSL
// used where lightness/saturation manipulation is needed (via culori).

export type ColorValue = {
  /** Normalized hex string, lowercase, e.g. "#3b82f6". */
  hex: string;
};

export type ContrastLevel =
  | "aaNormal"
  | "aaLarge"
  | "aaaNormal"
  | "aaaLarge";

export type ContrastPasses = Record<ContrastLevel, boolean>;

export type ContrastFix = {
  hex: string;
  ratio: number;
};

export type ContrastResult = {
  ratio: number;
  passes: ContrastPasses;
  // Nearest hex that hits the AA-normal target (4.5:1), keeping hue and
  // saturation constant via HSL binary search on lightness. null when the
  // input already passes AA-normal, or when no L can hit the target.
  fixAaNormal: ContrastFix | null;
};

export type Ramp = {
  // Keys like "50", "100", ..., "950". Values are hex strings.
  steps: Record<string, string>;
  // The original seed color the ramp was derived from.
  seed: ColorValue;
};
