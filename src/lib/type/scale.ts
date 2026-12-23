// Type scale generation.
//
// The naive type scale is one ratio applied N times with a single
// line-height bolted on. That produces headings that look loose and
// captions that look cramped, because leading and tracking are optical
// properties of *size*, not constants of the family:
//
//   - Leading tightens as size grows. 1.5 is right for 16px body and badly
//     wrong for a 48px display line.
//   - Tracking goes negative as size grows. Large text needs pulling in;
//     small text needs a little air to stay legible.
//
// So each step derives its own line-height and letter-spacing from its
// computed size. Same argument as the colour layer: the thing people
// hardcode is the thing that has to be solved.

export type TypeStepId =
  | "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";

// Steps as exponents of the ratio, relative to base.
const STEP_EXPONENTS: Record<TypeStepId, number> = {
  xs: -2, sm: -1, base: 0, lg: 1, xl: 2,
  "2xl": 3, "3xl": 4, "4xl": 5, "5xl": 6,
};

export const TYPE_STEP_IDS = Object.keys(STEP_EXPONENTS) as TypeStepId[];

// Named ratios. The names are the musical intervals these come from, which
// is how type scales have been described since long before the web.
export const RATIOS = [
  { id: "minorSecond", label: "Minor second", value: 1.067 },
  { id: "majorSecond", label: "Major second", value: 1.125 },
  { id: "minorThird", label: "Minor third", value: 1.2 },
  { id: "majorThird", label: "Major third", value: 1.25 },
  { id: "perfectFourth", label: "Perfect fourth", value: 1.333 },
  { id: "augmentedFourth", label: "Augmented fourth", value: 1.414 },
  { id: "perfectFifth", label: "Perfect fifth", value: 1.5 },
] as const;

export type RatioId = (typeof RATIOS)[number]["id"];

export type TypeStep = {
  id: TypeStepId;
  /** Computed size in px, rounded to the nearest half pixel. */
  size: number;
  /** Unitless line-height multiplier. */
  lineHeight: number;
  /** Letter-spacing in em. Negative tightens. */
  tracking: number;
};

// Leading curve: lh = A + B/size, clamped. Hyperbolic rather than linear
// because the eye's need for leading falls off fast, then flattens — at
// 16px this lands near 1.54, at 48px near 1.15.
const LEAD_A = 0.95;
const LEAD_B = 9.5;
const LEAD_MIN = 1.05;
const LEAD_MAX = 1.65;

// Tracking curve: linear in size, clamped. Crosses zero just above body
// size, which is where tracking should stop being a correction.
const TRACK_A = 0.016;
const TRACK_B = 0.0011;
const TRACK_MIN = -0.03;
const TRACK_MAX = 0.01;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
// toFixed drops the float noise that multiplying back by the step adds, so
// 1.65 stays 1.65 and not 1.6500000000000001 on screen.
const round = (n: number, step: number) =>
  Number((Math.round(n / step) * step).toFixed(4));

export function leadingFor(size: number): number {
  return round(clamp(LEAD_A + LEAD_B / size, LEAD_MIN, LEAD_MAX), 0.01);
}

export function trackingFor(size: number): number {
  return round(clamp(TRACK_A - TRACK_B * size, TRACK_MIN, TRACK_MAX), 0.001);
}

/** Build every step of the scale from a base size and ratio. */
export function generateTypeScale(baseSize: number, ratio: number): TypeStep[] {
  return TYPE_STEP_IDS.map((id) => {
    const size = round(baseSize * Math.pow(ratio, STEP_EXPONENTS[id]), 0.5);
    return { id, size, lineHeight: leadingFor(size), tracking: trackingFor(size) };
  });
}

// ── Semantic type roles ─────────────────────────────────────────────────
//
// Mirrors the semantic colour layer: products reference roles, not steps.
// `family` picks which of the three loaded families the role uses.

export type TypeFamilySlot = "heading" | "body";

export type TypeRole = {
  id: string;
  step: TypeStepId;
  family: TypeFamilySlot;
  weight: number;
};

// Weight is part of the role, not the step: an h4 and a body paragraph can
// share a size and still be different roles.
export const TYPE_ROLES: TypeRole[] = [
  { id: "display", step: "5xl", family: "heading", weight: 700 },
  { id: "h1", step: "4xl", family: "heading", weight: 700 },
  { id: "h2", step: "3xl", family: "heading", weight: 600 },
  { id: "h3", step: "2xl", family: "heading", weight: 600 },
  { id: "h4", step: "xl", family: "heading", weight: 600 },
  { id: "bodyLarge", step: "lg", family: "body", weight: 400 },
  { id: "body", step: "base", family: "body", weight: 400 },
  { id: "bodySmall", step: "sm", family: "body", weight: 400 },
  { id: "label", step: "sm", family: "body", weight: 500 },
  { id: "caption", step: "xs", family: "body", weight: 400 },
];

export type ResolvedTypeRole = TypeRole & Omit<TypeStep, "id">;

/** Resolve every role against a generated scale. */
export function resolveTypeRoles(steps: TypeStep[]): ResolvedTypeRole[] {
  const byId = new Map(steps.map((s) => [s.id, s]));
  return TYPE_ROLES.map((role) => {
    const step = byId.get(role.step);
    if (!step) throw new Error(`type role ${role.id} references missing step ${role.step}`);
    return { ...role, size: step.size, lineHeight: step.lineHeight, tracking: step.tracking };
  });
}
