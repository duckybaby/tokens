"use client";

// Right-panel preview for the Colors step. Renders inside the frosted
// glass card in WizardShell, so all content uses the white-on-glass
// palette FrameworkPreview established (uppercase 35% labels, 80% body,
// 55% subtle, 5-8% borders).
//
// Chunk 1 content: brand swatch + values, readability on light/dark,
// shade ramp. Chunks 2-4 will add: status colors row, accents row,
// role assignments summary.

import { useMemo } from "react";
import type { ColorValue } from "@/types";
import { useWizard } from "@/lib/wizard/store";
import { generateRamp } from "@/lib/color/ramp";
import { checkContrast } from "@/lib/color/contrast";
import { STATUS_KEYS, type StatusKey } from "@/lib/color/status";
import { generateDarkVariant, DARK_SURFACE_HEX } from "@/lib/color/darkMode";

// Reference surfaces for the readability audit. White matches the light
// theme background; #171717 matches the dark theme background defined in
// globals.css (the .dark { --background } token), so the audit reflects
// the actual contrast users will see rather than against a pure black.
const LIGHT_SURFACE: ColorValue = { hex: "#ffffff" };
const DARK_SURFACE: ColorValue = { hex: "#171717" };

const LABEL_STYLE = { color: "rgba(255,255,255,0.35)" };
const VALUE_STYLE = { color: "rgba(255,255,255,0.85)" };
const SUBTLE_STYLE = { color: "rgba(255,255,255,0.55)" };

export function ColorsPreview() {
  const brand = useWizard((s) => s.config.brandColor);
  const statusColors = useWizard((s) => s.config.statusColors);
  const statusLabels = useWizard((s) => s.config.statusLabels);

  const ramp = useMemo(() => generateRamp(brand), [brand]);
  const onLight = useMemo(
    () => checkContrast(brand, LIGHT_SURFACE),
    [brand],
  );
  const onDark = useMemo(
    () => checkContrast(brand, DARK_SURFACE),
    [brand],
  );
  const darkBrand = useMemo(
    () => generateDarkVariant(brand.hex),
    [brand],
  );
  // Status dark variants go through the same AD generator as the brand.
  // Previously these came back from MCU as part of generateStatusColors;
  // with the user picking status anchors themselves we derive dark per
  // status here.
  const darkStatuses = useMemo(() => {
    const out = {} as Record<StatusKey, string>;
    for (const key of STATUS_KEYS) {
      out[key] = generateDarkVariant(statusColors[key].hex);
    }
    return out;
  }, [statusColors]);

  const rampEntries = Object.entries(ramp.steps);

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={LABEL_STYLE}
        >
          Brand
        </p>
        <div className="overflow-hidden rounded-md">
          <div
            className="h-20 w-full"
            style={{ backgroundColor: brand.hex }}
            aria-label={`Brand color ${brand.hex}`}
          />
          <div
            className="px-3 py-2"
            style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
          >
            <p
              className="font-mono text-[11px] uppercase"
              style={VALUE_STYLE}
            >
              {brand.hex}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={LABEL_STYLE}
        >
          Readability
        </p>
        <div className="space-y-1.5">
          <ReadabilityCard
            surface="light"
            surfaceHex={LIGHT_SURFACE.hex}
            brandHex={brand.hex}
            ratio={onLight.ratio}
            pass={onLight.passes.aaNormal}
          />
          <ReadabilityCard
            surface="dark"
            surfaceHex={DARK_SURFACE.hex}
            brandHex={brand.hex}
            ratio={onDark.ratio}
            pass={onDark.passes.aaNormal}
          />
        </div>
      </section>

      <section className="space-y-2">
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={LABEL_STYLE}
        >
          Ramp
        </p>
        <div className="flex overflow-hidden rounded-md">
          {rampEntries.map(([step, hex]) => {
            const isSeed = step === "500";
            return (
              <div
                key={step}
                className="relative h-10 flex-1"
                style={{ backgroundColor: hex }}
                title={`${step} · ${hex}${isSeed ? " (seed)" : ""}`}
              >
                {isSeed && (
                  <div
                    className="absolute inset-x-1 bottom-1 h-0.5 rounded-full"
                    style={{ backgroundColor: "rgba(255,255,255,0.9)" }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div
          className="flex justify-between font-mono text-[9px]"
          style={SUBTLE_STYLE}
        >
          <span>50</span>
          <span>500 seeds the ramp</span>
          <span>950</span>
        </div>
      </section>

      <section className="space-y-2">
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={LABEL_STYLE}
        >
          Status
        </p>
        <div className="space-y-1">
          {STATUS_KEYS.map((key) => {
            const c = statusColors[key];
            return (
              <div
                key={key}
                className="flex items-center gap-2.5 text-[11px]"
              >
                <div
                  className="h-5 w-5 shrink-0 rounded"
                  style={{ backgroundColor: c.hex }}
                  title={`${statusLabels[key]} · ${c.hex}`}
                />
                <span style={VALUE_STYLE}>{statusLabels[key]}</span>
                <span
                  className="ml-auto font-mono uppercase tabular-nums"
                  style={SUBTLE_STYLE}
                >
                  {c.hex}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <p
          className="text-[10px] font-medium uppercase tracking-widest"
          style={LABEL_STYLE}
        >
          Dark mode
        </p>
        {/* Rendered on the actual dark surface (#171717) so the user can
            see how the AD-tuned colors look in context, not just floating
            against the frosted glass. */}
        <div
          className="space-y-1 rounded-md p-3"
          style={{ backgroundColor: DARK_SURFACE_HEX }}
        >
          <DarkRow
            label="brand"
            hex={darkBrand}
          />
          {STATUS_KEYS.map((key) => (
            <DarkRow
              key={key}
              label={statusLabels[key]}
              hex={darkStatuses[key]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function DarkRow({ label, hex }: { label: string; hex: string }) {
  return (
    <div className="flex items-center gap-2.5 text-[11px]">
      <div
        className="h-5 w-5 shrink-0 rounded"
        style={{ backgroundColor: hex }}
        title={`${label} · ${hex}`}
      />
      <span style={{ color: "rgba(255,255,255,0.85)" }}>{label}</span>
      <span
        className="ml-auto font-mono uppercase tabular-nums"
        style={{ color: "rgba(255,255,255,0.55)" }}
      >
        {hex}
      </span>
    </div>
  );
}

function ReadabilityCard({
  surface,
  surfaceHex,
  brandHex,
  ratio,
  pass,
}: {
  surface: "light" | "dark";
  surfaceHex: string;
  brandHex: string;
  ratio: number;
  pass: boolean;
}) {
  const isLight = surface === "light";
  return (
    <div className="overflow-hidden rounded-md">
      <div
        className="flex items-center justify-between px-3 py-3"
        style={{ backgroundColor: surfaceHex }}
      >
        <span
          className="text-sm font-medium"
          style={{ color: brandHex }}
        >
          Brand text sample
        </span>
        <span
          className="font-mono text-[10px]"
          style={{
            color: brandHex,
            opacity: 0.7,
          }}
        >
          {ratio}:1
        </span>
      </div>
      <div
        className="flex items-center justify-between px-3 py-1 text-[9px] font-medium uppercase tracking-wider"
        style={{
          backgroundColor: pass
            ? "rgba(16,185,129,0.18)"
            : "rgba(244,63,94,0.18)",
          color: pass
            ? "rgb(167,243,208)"
            : "rgb(254,205,211)",
        }}
      >
        <span>On {isLight ? "light" : "dark"} surface</span>
        <span>{pass ? "AA pass" : "AA fail"}</span>
      </div>
    </div>
  );
}
