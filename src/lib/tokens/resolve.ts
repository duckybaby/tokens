// The single door between the engines and anything that renders.
//
// Colour, type and layout each generate independently from config. A
// composition should not have to know that, or import five modules and get
// the order right. resolveSystem() returns everything already resolved, so
// a composition reads tokens and nothing else.
//
// Keeping this as one function also enforces the rule the compositions
// exist to prove: they render from tokens, never from config directly. If a
// composition ever needs `config`, something is wrong.

import type { ColorMode, WizardConfig } from "@/types/wizard";
import { STATUS_KEYS, type StatusKey } from "@/lib/color/status";
import { resolveSemantic, type SemanticSet } from "./semantic";
import {
  generateTypeScale,
  resolveTypeRoles,
  type ResolvedTypeRole,
} from "@/lib/type/scale";
import { fontStack } from "@/lib/type/fonts";
import {
  generateElevation,
  generateRadii,
  generateSpacing,
  nestedRadius,
  type ElevationLevel,
} from "@/lib/layout/scale";

export type ResolvedSystem = {
  mode: ColorMode;
  /** Semantic colour roles: bg.base, text.primary, accent.default, … */
  color: SemanticSet;
  /** Type roles keyed by id, with family stack already applied. */
  text: Record<string, ResolvedTypeRole & { fontFamily: string }>;
  /** Spacing steps keyed by id: 3xs … 5xl, in px. */
  space: Record<string, number>;
  /** Radius steps keyed by id: none … 2xl, plus full. */
  radius: Record<string, number>;
  elevation: ElevationLevel[];
  borderWidth: number;
  /** The four status roles with the user's own labels. */
  statuses: { key: StatusKey; label: string }[];
  /** Optional accents, in order, as semantic role prefixes. Empty until
   *  the user adds one. */
  accents: { name: string; label: string }[];
  /** Convenience: `1px solid <border.default>`, the most common value. */
  border: string;
  /** Concentric inner radius helper, curried with nothing — just re-exported
   *  so compositions do not reach into lib/layout for one function. */
  innerRadius: (outer: number, gap: number) => number;
};

export function resolveSystem(
  config: WizardConfig,
  mode: ColorMode,
): ResolvedSystem {
  const color = resolveSemantic(config, mode);

  const roles = resolveTypeRoles(
    generateTypeScale(config.type.baseSize, config.type.ratio),
  );
  const text: ResolvedSystem["text"] = {};
  for (const role of roles) {
    text[role.id] = {
      ...role,
      fontFamily: fontStack(
        role.family === "heading" ? config.type.headingFont : config.type.bodyFont,
      ),
    };
  }

  const space: Record<string, number> = {};
  for (const s of generateSpacing(config.layout)) space[s.id] = s.px;

  const radius: Record<string, number> = {};
  for (const r of generateRadii(config.layout)) radius[r.id] = r.px;

  const borderWidth = config.layout.borderWidth;

  const accents = [
    ...config.secondaryColors.map((_, i) => ({
      name: `secondary-${i + 1}`,
      label: `Secondary ${i + 1}`,
    })),
    ...config.tertiaryColors.map((_, i) => ({
      name: `tertiary-${i + 1}`,
      label: `Tertiary ${i + 1}`,
    })),
  ];

  return {
    mode,
    color,
    statuses: STATUS_KEYS.map((key) => ({ key, label: config.statusLabels[key] })),
    accents,
    text,
    space,
    radius,
    elevation: generateElevation(config.layout),
    borderWidth,
    border: borderWidth
      ? `${borderWidth}px solid ${color["border.default"].hex}`
      : "none",
    innerRadius: nestedRadius,
  };
}

/** Inline style for a type role. Saves repeating five properties. */
export function textStyle(
  sys: ResolvedSystem,
  roleId: string,
  color?: string,
): React.CSSProperties {
  const r = sys.text[roleId];
  if (!r) return {};
  return {
    fontFamily: r.fontFamily,
    fontSize: r.size,
    lineHeight: r.lineHeight,
    letterSpacing: `${r.tracking}em`,
    fontWeight: r.weight,
    color: color ?? sys.color["text.primary"].hex,
  };
}
