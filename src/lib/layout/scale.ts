// Spacing, radius, elevation and border tokens.
//
// Three opinions are baked in here, each of them a thing systems usually
// get wrong:
//
// 1. Spacing is not a linear grid. A pure 4px ladder gives twenty
//    interchangeable steps between 4 and 80 and no useful ones above it.
//    Real usage is dense at the small end (component padding, where 2px
//    matters) and sparse at the large end (page rhythm, where you want
//    48 → 64 → 96). So the scale is linear low and geometric high.
//
// 2. Nested radii have to be concentric. A button with the same radius as
//    the card it sits inside reads as wrong, because the visual gap
//    between the two curves is not constant. The inner radius must be the
//    outer radius minus the padding between them. Systems that ship
//    sm/md/lg and leave this to the designer produce the lumpy-corner look.
//
// 3. Elevation is not shadow. Shadow is how light mode expresses it; on a
//    dark surface a shadow is nearly invisible, so elevation there is
//    lightness. The surface half lives in the semantic colour layer
//    (bg.raised); this file owns the shadow half and the two are meant to
//    be read together.

export type Density = "compact" | "default" | "roomy";

export type ElevationStyle = "soft" | "hard" | "none";

export type LayoutConfig = {
  /** Grid unit in px. 4 is the near-universal default. */
  baseUnit: number;
  density: Density;
  /** Multiplier on the whole radius scale. 0 gives square corners. */
  radiusScale: number;
  elevationStyle: ElevationStyle;
  /** Hairline weight in px. 2+ reads as deliberate rather than structural. */
  borderWidth: number;
};

export const DENSITY_MULTIPLIER: Record<Density, number> = {
  compact: 0.75,
  default: 1,
  roomy: 1.25,
};

// Step multipliers in base units. Note the shape: whole/half steps up to
// 4 units, then doubling. This is the hybrid described above.
const SPACE_STEPS: { id: string; units: number }[] = [
  { id: "3xs", units: 0.5 },
  { id: "2xs", units: 1 },
  { id: "xs", units: 1.5 },
  { id: "sm", units: 2 },
  { id: "md", units: 3 },
  { id: "lg", units: 4 },
  { id: "xl", units: 6 },
  { id: "2xl", units: 8 },
  { id: "3xl", units: 12 },
  { id: "4xl", units: 16 },
  { id: "5xl", units: 24 },
];

export type SpaceStep = { id: string; px: number };

/** Spacing scale in px, after the density multiplier. Rounded to whole px. */
export function generateSpacing(config: LayoutConfig): SpaceStep[] {
  const m = DENSITY_MULTIPLIER[config.density];
  return SPACE_STEPS.map(({ id, units }) => ({
    id,
    px: Math.max(1, Math.round(units * config.baseUnit * m)),
  }));
}

// Radius steps as multiples of the base unit, before the radius scale.
const RADIUS_STEPS: { id: string; units: number }[] = [
  { id: "none", units: 0 },
  { id: "sm", units: 0.5 },
  { id: "md", units: 1 },
  { id: "lg", units: 1.5 },
  { id: "xl", units: 2.5 },
  { id: "2xl", units: 4 },
];

export type RadiusStep = { id: string; px: number };

export function generateRadii(config: LayoutConfig): RadiusStep[] {
  const steps = RADIUS_STEPS.map(({ id, units }) => ({
    id,
    px: Math.round(units * config.baseUnit * config.radiusScale),
  }));
  // `full` is a pill, not a measurement, so it sits outside the scale.
  return [...steps, { id: "full", px: 9999 }];
}

/**
 * Radius for an element nested inside a rounded parent.
 *
 * Concentric rule: inner = outer - gap. Anything else leaves a curve that
 * visibly drifts away from its parent's. Clamped at 0 because a negative
 * radius is just a square corner.
 */
export function nestedRadius(outerPx: number, gapPx: number): number {
  return Math.max(0, outerPx - gapPx);
}

export type ElevationLevel = {
  id: string;
  /** CSS box-shadow for light mode. Empty string means no shadow. */
  shadow: string;
  /** Which semantic surface role pairs with this level in dark mode. */
  darkSurface: "bg.base" | "bg.subtle" | "bg.raised";
};

/**
 * Elevation levels. The shadow is the light-mode expression; `darkSurface`
 * names the semantic role that carries the same meaning on dark, where the
 * shadow would be invisible.
 */
export function generateElevation(config: LayoutConfig): ElevationLevel[] {
  const style = config.elevationStyle;

  if (style === "none") {
    return [
      { id: "0", shadow: "none", darkSurface: "bg.base" },
      { id: "1", shadow: "none", darkSurface: "bg.subtle" },
      { id: "2", shadow: "none", darkSurface: "bg.raised" },
      { id: "3", shadow: "none", darkSurface: "bg.raised" },
    ];
  }

  if (style === "hard") {
    // Offset with no blur. Reads as deliberate and graphic rather than
    // atmospheric; pairs with heavier borders and square corners.
    const o = config.baseUnit / 2;
    return [
      { id: "0", shadow: "none", darkSurface: "bg.base" },
      { id: "1", shadow: `${o}px ${o}px 0 0 rgb(0 0 0 / 0.9)`, darkSurface: "bg.subtle" },
      { id: "2", shadow: `${o * 2}px ${o * 2}px 0 0 rgb(0 0 0 / 0.9)`, darkSurface: "bg.raised" },
      { id: "3", shadow: `${o * 3}px ${o * 3}px 0 0 rgb(0 0 0 / 0.9)`, darkSurface: "bg.raised" },
    ];
  }

  // Soft: two layers per level — a tight contact shadow and a wider ambient
  // one. A single blurred shadow reads as a sticker; the contact layer is
  // what makes it sit on the surface.
  return [
    { id: "0", shadow: "none", darkSurface: "bg.base" },
    {
      id: "1",
      shadow: "0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)",
      darkSurface: "bg.subtle",
    },
    {
      id: "2",
      shadow: "0 2px 4px -2px rgb(0 0 0 / 0.06), 0 8px 16px -4px rgb(0 0 0 / 0.08)",
      darkSurface: "bg.raised",
    },
    {
      id: "3",
      shadow: "0 4px 8px -4px rgb(0 0 0 / 0.08), 0 16px 32px -8px rgb(0 0 0 / 0.10)",
      darkSurface: "bg.raised",
    },
  ];
}
