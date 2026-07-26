"use client";

// Layout specimen for the sticky preview: one card built entirely from the
// current spacing, radius, elevation and border tokens, plus the elevation
// ladder underneath it.
//
// A card is the right specimen because it exercises every layout token at
// once — outer radius, inner radius (concentric with it), padding from the
// spacing scale, border weight, and a shadow level.

import { useWizard } from "@/lib/wizard/store";
import {
  generateElevation,
  generateRadii,
  generateSpacing,
  nestedRadius,
} from "@/lib/layout/scale";

const LABEL_STYLE = { color: "rgba(255,255,255,0.35)" };
const SURFACE = "rgba(255,255,255,0.08)";
const INNER = "rgba(255,255,255,0.14)";
const HAIRLINE = "rgba(255,255,255,0.18)";

export function LayoutPreview() {
  const layout = useWizard((s) => s.config.layout);

  const spacing = generateSpacing(layout);
  const radii = generateRadii(layout);
  const elevation = generateElevation(layout);

  const pad = spacing.find((s) => s.id === "lg")?.px ?? 16;
  const gap = spacing.find((s) => s.id === "sm")?.px ?? 8;
  const outer = radii.find((r) => r.id === "xl")?.px ?? 12;
  const inner = nestedRadius(outer, pad);
  const pill = radii.find((r) => r.id === "full")?.px ?? 9999;

  return (
    <div className="scroll-thin flex h-full flex-col gap-y-5 overflow-y-auto pr-1">
      <Label>Card · every layout token at once</Label>

      <div
        style={{
          background: SURFACE,
          borderRadius: outer,
          padding: pad,
          border: `${layout.borderWidth}px solid ${HAIRLINE}`,
          boxShadow: elevation[2].shadow === "none" ? undefined : elevation[2].shadow,
          display: "flex",
          flexDirection: "column",
          gap,
        }}
      >
        <div
          style={{
            background: INNER,
            borderRadius: inner,
            height: 56,
            border: `${layout.borderWidth}px solid ${HAIRLINE}`,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: gap / 2 }}>
          <div style={{ background: INNER, height: 8, borderRadius: 4, width: "70%" }} />
          <div style={{ background: INNER, height: 8, borderRadius: 4, width: "45%" }} />
        </div>
        <div style={{ display: "flex", gap }}>
          <div
            style={{
              background: "rgba(255,255,255,0.9)",
              borderRadius: nestedRadius(inner, 0) || pill,
              height: 28,
              flex: 1,
            }}
          />
          <div
            style={{
              borderRadius: nestedRadius(inner, 0) || pill,
              height: 28,
              flex: 1,
              border: `${layout.borderWidth}px solid ${HAIRLINE}`,
            }}
          />
        </div>
      </div>

      <p className="font-mono text-[9px] leading-relaxed" style={LABEL_STYLE}>
        outer {outer} · inner {inner} · pad {pad} · gap {gap} · border{" "}
        {layout.borderWidth}
      </p>

      <Label>Elevation</Label>
      <div className="flex flex-wrap gap-3">
        {elevation.map((e) => (
          <div key={e.id} className="space-y-1">
            <div
              style={{
                width: 52,
                height: 36,
                background: SURFACE,
                borderRadius: radii.find((r) => r.id === "md")?.px,
                border: `${layout.borderWidth}px solid ${HAIRLINE}`,
                boxShadow: e.shadow === "none" ? undefined : e.shadow,
              }}
            />
            <span className="block text-center font-mono text-[9px]" style={LABEL_STYLE}>
              {e.id}
            </span>
          </div>
        ))}
      </div>

      <Label>Spacing</Label>
      <div className="space-y-1">
        {spacing.map((s) => (
          <div key={s.id} className="flex items-center gap-2">
            <span className="w-7 shrink-0 font-mono text-[9px]" style={LABEL_STYLE}>
              {s.id}
            </span>
            <div
              style={{
                width: s.px,
                height: 6,
                background: "rgba(255,255,255,0.3)",
                borderRadius: 2,
              }}
            />
            <span className="font-mono text-[9px] tabular-nums" style={LABEL_STYLE}>
              {s.px}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-[10px] font-medium uppercase tracking-widest"
      style={LABEL_STYLE}
    >
      {children}
    </p>
  );
}
