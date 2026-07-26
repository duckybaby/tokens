// Token config shape. Extended as each section lands.
//
// There is no framework/naming choice: one canonical 50-950 scale, exported
// as DTCG (for Figma) and CSS custom properties (for code). Dropped
// 2026-07-26 — a naming-convention question up front bought nothing and
// forced four ramp shapes through every code path.

import type { ColorValue } from "./index";
import type { StatusKey } from "@/lib/color/status";
import type { LayoutConfig } from "@/lib/layout/scale";

// Light or dark. Each color carries a value per mode, because a hex that
// hits 4.5:1 on white rarely hits it on a dark surface (and vice versa) —
// the user tunes each mode independently.
export type ColorMode = "light" | "dark";

// One logical color with a value per mode. The picker edits one mode at a
// time (the active mode); the other is seeded by derivation and tweaked.
export type ModeColor = Record<ColorMode, ColorValue>;

// Which modes the token set targets, and which is the base. Default is the
// mode the user designs in and the one exported as :root; the other mode
// derives from it and exports as .dark. At least one mode is always on.
//
// `auto` is the non-default mode while it is being generated automatically
// (synced from the default mode and shown under the overlay). It is null
// when only one mode is on, or when the user has taken the non-default
// mode over to edit by hand.
export type ColorModes = {
  light: boolean;
  dark: boolean;
  default: ColorMode;
  auto: ColorMode | null;
};

export type WizardConfig = {
  // Which modes are enabled and which is the base/export root.
  colorModes: ColorModes;
  brandColor: ModeColor;
  // User-picked status colors, per mode. Initialized from
  // DEFAULT_STATUS_COLORS (light) with dark derived; the user overrides
  // each via the Status Colors accordion section.
  statusColors: Record<StatusKey, ModeColor>;
  // User-visible labels for the four status colors. Defaults to the status
  // keys ("success", "error", "warning", "info"). Rename UI isn't surfaced
  // right now but the field stays so we can wire it back later without a
  // state migration.
  statusLabels: Record<StatusKey, string>;
  // Optional accent colors (0-3). Empty by default; the user adds them in
  // the Secondary Colors section. Each starts as a random accent on add,
  // then it's tunable like any other picker. The `id` is a stable key so
  // the list can animate add/remove cleanly.
  secondaryColors: AccentColor[];
  // Optional tertiary accent colors (0-8). Same shape and behavior as
  // secondaryColors, just a larger cap.
  tertiaryColors: AccentColor[];
  // Neutral ramp, defined by its two endpoints. Only lightness is
  // editable (both endpoints are grays); the ramp interpolates between
  // them. Shared across modes (it is itself the light-dark axis), so it is
  // not per-mode like the colors above.
  neutral: NeutralConfig;
  type: TypeConfig;
  layout: LayoutConfig;
};

// One optional accent color: a stable id plus a value per mode.
export type AccentColor = { id: string } & ModeColor;

// The neutral ramp's two endpoints. `light` is the lightest step, `dark`
// the darkest; the ramp is built by interpolating between them.
export type NeutralConfig = { light: ColorValue; dark: ColorValue };

// Type settings. Everything else about the scale (per-step size, leading,
// tracking) is derived in lib/type/scale.ts rather than stored, so the
// scale can never drift out of sync with the base size and ratio.
export type TypeConfig = {
  // Google family names. Any of the ~1,600 latin families is valid; the
  // presets in lib/type/fonts.ts just seed these three.
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  /** Body size in px. Every other step is a power of `ratio` from here. */
  baseSize: number;
  ratio: number;
};

// Sections of the single scrolling page, in order. Not a stepper: these are
// anchors for scroll position and the sticky preview's context.
export const SECTIONS = [
  { id: "colors", title: "Colour", description: "Brand, status, neutral, and accents" },
  { id: "typography", title: "Type", description: "Families, scale, weights, and rhythm" },
  { id: "layout", title: "Layout", description: "Spacing, radius, elevation, and borders" },
  { id: "preview", title: "Your system", description: "Four design languages, three real screens" },
  { id: "export", title: "Export", description: "Figma variables and CSS custom properties" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
