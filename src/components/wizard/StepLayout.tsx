"use client";

// Layout section, left panel. Five inputs — base unit, density, radius,
// elevation, border weight — and the scales they derive.
//
// The nesting demo at the bottom is the point of the section. Concentric
// radii are the detail that separates a system that looks considered from
// one that looks approximately right.

import { useWizard } from "@/lib/wizard/store";
import {
  generateElevation,
  generateRadii,
  generateSpacing,
  nestedRadius,
  type Density,
  type ElevationStyle,
} from "@/lib/layout/scale";
import { cn } from "@/lib/utils";

const DENSITIES: { id: Density; label: string }[] = [
  { id: "compact", label: "Compact" },
  { id: "default", label: "Default" },
  { id: "roomy", label: "Roomy" },
];

const ELEVATIONS: { id: ElevationStyle; label: string; note: string }[] = [
  { id: "soft", label: "Soft", note: "Layered contact and ambient shadow" },
  { id: "hard", label: "Hard", note: "Offset, no blur. Graphic, not atmospheric" },
  { id: "none", label: "None", note: "Borders and surface tone carry it" },
];

export function StepLayout() {
  const layout = useWizard((s) => s.config.layout);
  const setLayout = useWizard((s) => s.setLayout);

  const spacing = generateSpacing(layout);
  const radii = generateRadii(layout);
  const elevation = generateElevation(layout);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        {/* Base unit */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Base unit</SectionLabel>
            <Mono>{layout.baseUnit}px</Mono>
          </div>
          <input
            type="range"
            min={2}
            max={8}
            step={1}
            value={layout.baseUnit}
            onChange={(e) => setLayout({ baseUnit: Number(e.target.value) })}
            className="w-full accent-primary"
            aria-label="Base grid unit in pixels"
          />
          <Note>Every spacing and radius step is a multiple of this.</Note>
        </div>

        {/* Border width */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Border</SectionLabel>
            <Mono>{layout.borderWidth}px</Mono>
          </div>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={layout.borderWidth}
            onChange={(e) => setLayout({ borderWidth: Number(e.target.value) })}
            className="w-full accent-primary"
            aria-label="Border width in pixels"
          />
          <Note>
            1px reads as structure. 2px and up reads as a deliberate style
            choice.
          </Note>
        </div>
      </div>

      {/* Density */}
      <div className="space-y-3">
        <SectionLabel>Density</SectionLabel>
        <Segmented
          options={DENSITIES.map((d) => ({ value: d.id, label: d.label }))}
          value={layout.density}
          onChange={(v) => setLayout({ density: v as Density })}
        />
        <Note>Multiplies the whole spacing scale, not individual values.</Note>
      </div>

      {/* Radius */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <SectionLabel>Radius</SectionLabel>
          <Mono>×{layout.radiusScale}</Mono>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={0.25}
          value={layout.radiusScale}
          onChange={(e) => setLayout({ radiusScale: Number(e.target.value) })}
          className="w-full accent-primary"
          aria-label="Radius scale multiplier"
        />
        <div className="flex flex-wrap items-end gap-2">
          {radii
            .filter((r) => r.id !== "full")
            .map((r) => (
              <div key={r.id} className="space-y-1 text-center">
                <div
                  className="h-10 w-10 border border-border bg-muted"
                  style={{ borderRadius: r.px }}
                />
                <span className="block font-mono text-[9px] tabular-nums text-muted-foreground">
                  {r.px}
                </span>
              </div>
            ))}
        </div>
        <Note>0 gives square corners throughout.</Note>
      </div>

      {/* Elevation */}
      <div className="space-y-3">
        <SectionLabel>Elevation</SectionLabel>
        <Segmented
          options={ELEVATIONS.map((e) => ({ value: e.id, label: e.label }))}
          value={layout.elevationStyle}
          onChange={(v) => setLayout({ elevationStyle: v as ElevationStyle })}
        />
        <Note>
          {ELEVATIONS.find((e) => e.id === layout.elevationStyle)?.note}. On
          dark surfaces a shadow is nearly invisible, so each level also names
          the surface tone that carries it there.
        </Note>
        <div className="flex flex-wrap gap-4 pt-1">
          {elevation.map((e) => (
            <div key={e.id} className="space-y-1 text-center">
              <div
                className="h-12 w-16 bg-background"
                style={{
                  boxShadow: e.shadow === "none" ? undefined : e.shadow,
                  borderRadius: radii.find((r) => r.id === "md")?.px,
                  border: `${layout.borderWidth}px solid var(--color-border)`,
                }}
              />
              <span className="block font-mono text-[9px] text-muted-foreground">
                {e.id} · {e.darkSurface.replace("bg.", "")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Spacing scale */}
      <div className="space-y-3">
        <SectionLabel>Spacing</SectionLabel>
        <Note>
          Linear at the small end where component padding lives, geometric at
          the large end where page rhythm does. A flat 4px ladder gives twenty
          interchangeable steps and none of the useful big ones.
        </Note>
        <div className="space-y-1">
          {spacing.map((s) => (
            <div key={s.id} className="flex items-center gap-3">
              <span className="w-8 shrink-0 font-mono text-[10px] text-muted-foreground">
                {s.id}
              </span>
              <div className="h-2 rounded-sm bg-primary/25" style={{ width: s.px }} />
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                {s.px}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Concentric radius demo */}
      <div className="space-y-3">
        <SectionLabel>Nested corners</SectionLabel>
        <Note>
          An inner radius must be the outer radius minus the gap between
          them, or the two curves visibly drift apart. Left is computed, right
          uses the same radius for both.
        </Note>
        <div className="flex gap-4">
          <NestDemo
            label="Concentric"
            outer={radii.find((r) => r.id === "xl")?.px ?? 0}
            inner={nestedRadius(
              radii.find((r) => r.id === "xl")?.px ?? 0,
              spacing.find((s) => s.id === "sm")?.px ?? 8,
            )}
            gap={spacing.find((s) => s.id === "sm")?.px ?? 8}
            border={layout.borderWidth}
          />
          <NestDemo
            label="Same radius"
            outer={radii.find((r) => r.id === "xl")?.px ?? 0}
            inner={radii.find((r) => r.id === "xl")?.px ?? 0}
            gap={spacing.find((s) => s.id === "sm")?.px ?? 8}
            border={layout.borderWidth}
            off
          />
        </div>
      </div>
    </div>
  );
}

function NestDemo({
  label,
  outer,
  inner,
  gap,
  border,
  off,
}: {
  label: string;
  outer: number;
  inner: number;
  gap: number;
  border: number;
  off?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div
        className="bg-muted"
        style={{
          borderRadius: outer,
          padding: gap,
          border: `${border}px solid var(--color-border)`,
        }}
      >
        <div
          className="h-10 w-24 bg-primary/20"
          style={{ borderRadius: inner, border: `${border}px solid var(--color-border)` }}
        />
      </div>
      <span
        className={cn(
          "block text-center font-mono text-[9px]",
          off ? "text-muted-foreground/60" : "text-muted-foreground",
        )}
      >
        {label} · {outer}/{inner}
      </span>
    </div>
  );
}

function Segmented({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full bg-muted p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            value === o.value
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
      {children}
    </span>
  );
}

function Mono({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-xs tabular-nums text-muted-foreground">
      {children}
    </span>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>
  );
}
