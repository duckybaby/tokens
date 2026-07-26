"use client";

// Type specimen for the sticky preview. Renders the resolved roles with
// their real family, size, leading and tracking, so the scale is judged as
// type rather than as a table of numbers.

import { useWizard } from "@/lib/wizard/store";
import { fontStack } from "@/lib/type/fonts";
import { generateTypeScale, resolveTypeRoles } from "@/lib/type/scale";

const VALUE_STYLE = { color: "rgba(255,255,255,0.92)" };
const LABEL_STYLE = { color: "rgba(255,255,255,0.35)" };
const SUBTLE_STYLE = { color: "rgba(255,255,255,0.5)" };

// A specimen line per role. Short enough to fit the panel, long enough to
// show rhythm on the body roles.
const SPECIMEN: Record<string, string> = {
  display: "Ship the system",
  h1: "Ship the system",
  h2: "Colour, type, layout",
  h3: "Every value per mode",
  h4: "Derived, not guessed",
  bodyLarge: "A scale is not one ratio applied five times.",
  body:
    "Leading and tracking are optical properties of size. They change per step or the scale looks wrong at both ends.",
  bodySmall: "Small text needs a little air to stay legible.",
  label: "Section label",
  caption: "Caption and helper text",
  code: "--type-body: 16px;",
};

export function TypePreview() {
  const type = useWizard((s) => s.config.type);
  const roles = resolveTypeRoles(generateTypeScale(type.baseSize, type.ratio));

  const stacks = {
    heading: fontStack(type.headingFont),
    body: fontStack(type.bodyFont),
    mono: fontStack(type.monoFont, "mono"),
  };
  const pairingLabel =
    type.headingFont === type.bodyFont
      ? type.headingFont
      : `${type.headingFont} / ${type.bodyFont}`;

  return (
    <div className="scroll-thin flex h-full flex-col gap-y-4 overflow-y-auto pr-1">
      <p
        className="text-[10px] font-medium uppercase tracking-widest"
        style={LABEL_STYLE}
      >
        {pairingLabel}
      </p>

      {roles.map((role) => (
        <div key={role.id} className="space-y-1">
          <div className="flex items-baseline justify-between gap-3">
            <span
              className="font-mono text-[9px] uppercase tracking-wider"
              style={LABEL_STYLE}
            >
              {role.id}
            </span>
            <span
              className="font-mono text-[9px] tabular-nums"
              style={SUBTLE_STYLE}
            >
              {role.size}/{role.lineHeight}
              {role.tracking !== 0 && (
                <>
                  {" "}
                  {role.tracking > 0 ? "+" : ""}
                  {role.tracking}em
                </>
              )}
            </span>
          </div>
          <p
            className="truncate"
            style={{
              ...VALUE_STYLE,
              fontFamily: stacks[role.family],
              fontSize: `${role.size}px`,
              lineHeight: role.lineHeight,
              letterSpacing: `${role.tracking}em`,
              fontWeight: role.weight,
            }}
          >
            {SPECIMEN[role.id] ?? "The quick brown fox"}
          </p>
        </div>
      ))}
    </div>
  );
}
