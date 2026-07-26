"use client";

// Type section, left panel. Three inputs — pairing, base size, ratio —
// and a readout of what they derive.
//
// The derived table is deliberately visible. Leading and tracking are the
// two things a type scale usually gets wrong, and showing that they change
// per step is the argument for why this tool computes them instead of
// asking.

import { useWizard } from "@/lib/wizard/store";
import { PAIRINGS, fontStack } from "@/lib/type/fonts";
import { RATIOS, generateTypeScale } from "@/lib/type/scale";
import { FontPicker } from "@/components/type/FontPicker";
import { cn } from "@/lib/utils";

export function StepType() {
  const type = useWizard((s) => s.config.type);
  const setType = useWizard((s) => s.setType);
  const setTypeBaseSize = useWizard((s) => s.setTypeBaseSize);

  const steps = generateTypeScale(type.baseSize, type.ratio);
  const activePreset = PAIRINGS.find(
    (p) => p.heading === type.headingFont && p.body === type.bodyFont,
  );

  return (
    <div className="space-y-8">
      {/* Families */}
      <div className="space-y-3">
        <div className="grid gap-4 sm:grid-cols-2">
          <FontPicker
            label="Title font"
            value={type.headingFont}
            onChange={(headingFont) => setType({ headingFont })}
          />
          <FontPicker
            label="Body font"
            value={type.bodyFont}
            onChange={(bodyFont) => setType({ bodyFont })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FontPicker
            label="Mono font"
            value={type.monoFont}
            onChange={(monoFont) => setType({ monoFont })}
          />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Any Google family. Search is popularity-ordered, so the ones you
          have heard of come first.
        </p>
      </div>

      {/* Presets */}
      <div className="space-y-3">
        <SectionLabel>Or start from a pairing</SectionLabel>
        <div className="space-y-1">
          {PAIRINGS.map((p) => {
            const active = activePreset?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  setType({ headingFont: p.heading, bodyFont: p.body, monoFont: p.mono })
                }
                className={cn(
                  "block w-full border-l-[3px] py-2.5 pl-4 pr-3 text-left transition-all duration-300",
                  active
                    ? "border-l-primary bg-primary/5"
                    : "border-l-transparent hover:border-l-primary/40 hover:bg-primary/[0.03]",
                )}
              >
                <span
                  className="block text-lg leading-snug"
                  style={{ fontFamily: fontStack(p.heading) }}
                >
                  {p.label}
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                  {p.note}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Base size + ratio */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Base size</SectionLabel>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {type.baseSize}px
            </span>
          </div>
          <input
            type="range"
            min={12}
            max={20}
            step={1}
            value={type.baseSize}
            onChange={(e) => setTypeBaseSize(Number(e.target.value))}
            className="w-full accent-primary"
            aria-label="Base font size in pixels"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Body text. Every other step is a power of the ratio from here.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Ratio</SectionLabel>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {type.ratio}
            </span>
          </div>
          <select
            value={type.ratio}
            onChange={(e) => setType({ ratio: Number(e.target.value) })}
            className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary"
            aria-label="Type scale ratio"
          >
            {RATIOS.map((r) => (
              <option key={r.id} value={r.value}>
                {r.label} · {r.value}
              </option>
            ))}
          </select>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Wider ratios give headings more presence and run out of room
            faster on small screens.
          </p>
        </div>
      </div>

      {/* Derived scale */}
      <div className="space-y-3">
        <SectionLabel>Derived scale</SectionLabel>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Leading and tracking are computed per step, not set once. Larger
          text needs tighter leading and negative tracking; small text needs
          the opposite. A single line-height across a scale is the usual
          mistake.
        </p>
        <div className="overflow-hidden rounded-md border border-border/60">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="px-3 py-2 font-medium">Step</th>
                <th className="px-3 py-2 text-right font-medium">Size</th>
                <th className="px-3 py-2 text-right font-medium">Leading</th>
                <th className="px-3 py-2 text-right font-medium">Tracking</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {steps.map((s) => (
                <tr key={s.id} className="border-b border-border/40 last:border-b-0">
                  <td className="px-3 py-1.5 font-sans font-medium">{s.id}</td>
                  <td className="px-3 py-1.5 text-right">{s.size}px</td>
                  <td className="px-3 py-1.5 text-right">{s.lineHeight}</td>
                  <td className="px-3 py-1.5 text-right text-muted-foreground">
                    {s.tracking > 0 ? "+" : ""}
                    {s.tracking}em
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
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
