"use client";

// Phase 1 demo. The wizard proper lands in phase 2. For now this page
// exercises every primitive in the color engine: picker, swatch, ramp,
// contrast badge, and dark-mode generation.

import { useMemo, useState } from "react";
import { ColorPicker } from "@/components/color/ColorPicker";
import { ColorSwatch } from "@/components/color/ColorSwatch";
import { ContrastBadge } from "@/components/color/ContrastBadge";
import { RampStrip } from "@/components/color/RampStrip";
import { checkContrast } from "@/lib/color/contrast";
import { generateDarkMode } from "@/lib/color/darkMode";
import { generateRamp } from "@/lib/color/ramp";
import { colorFromHex, colorFromOklch } from "@/lib/color/value";

const LIGHT_SURFACE = colorFromOklch({ l: 1, c: 0, h: 0 });

export default function Home() {
  const [brand, setBrand] = useState(() => colorFromHex("#3b82f6"));

  const ramp = useMemo(() => generateRamp(brand), [brand]);
  const darkMode = useMemo(
    () => generateDarkMode(brand, LIGHT_SURFACE),
    [brand]
  );

  const contrastOnWhite = useMemo(
    () => checkContrast(brand, LIGHT_SURFACE),
    [brand]
  );
  const contrastOnDarkSurface = useMemo(
    () => checkContrast(darkMode.brand.color, darkMode.surfaces.base),
    [darkMode]
  );

  return (
    <main className="mx-auto max-w-5xl p-8 flex flex-col gap-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          tokens.shankar.design
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Phase 1 demo: pick a brand color, see the ramp, contrast checks,
          and the generated dark mode start.
        </p>
      </header>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Brand color
          </h2>
          <ColorPicker value={brand} onChange={setBrand} />
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Current value
          </h2>
          <ColorSwatch color={brand} size="lg" label="brand" />
          <div className="space-y-2 pt-2">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Contrast on white surface
            </p>
            <ContrastBadge
              fg={brand}
              bg={LIGHT_SURFACE}
              result={contrastOnWhite}
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Generated ramp (50 → 950)
        </h2>
        <RampStrip ramp={ramp} />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Dark mode (generated starting point)
        </h2>
        <div
          className="rounded-lg p-6 space-y-4"
          style={{ backgroundColor: darkMode.surfaces.base.hex }}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <p
                className="text-xs"
                style={{ color: darkMode.text.secondary.hex }}
              >
                Surfaces
              </p>
              <ColorSwatch color={darkMode.surfaces.base} size="sm" label="surface/base" />
              {darkMode.surfaces.elevated.map((s, i) => (
                <ColorSwatch
                  key={i}
                  color={s}
                  size="sm"
                  label={`surface/elevated-${i + 1}`}
                />
              ))}
            </div>
            <div className="space-y-3">
              <p
                className="text-xs"
                style={{ color: darkMode.text.secondary.hex }}
              >
                Text + brand
              </p>
              <ColorSwatch color={darkMode.text.primary} size="sm" label="text/primary" />
              <ColorSwatch
                color={darkMode.text.secondary}
                size="sm"
                label="text/secondary"
              />
              <ColorSwatch
                color={darkMode.text.tertiary}
                size="sm"
                label="text/tertiary"
              />
              <ColorSwatch color={darkMode.brand.color} size="sm" label="brand" />
              <div className="pt-2">
                <p
                  className="text-xs mb-1"
                  style={{ color: darkMode.text.secondary.hex }}
                >
                  Brand on dark surface
                </p>
                <ContrastBadge
                  fg={darkMode.brand.color}
                  bg={darkMode.surfaces.base}
                  result={contrastOnDarkSurface}
                />
              </div>
            </div>
          </div>
          <p
            className="text-xs pt-2 border-t"
            style={{
              color: darkMode.text.tertiary.hex,
              borderColor: darkMode.surfaces.elevated[0]?.hex,
            }}
          >
            Generated starting point. Review these pairings before shipping.
          </p>
        </div>
      </section>

      <footer className="text-xs text-zinc-500 dark:text-zinc-400 pt-4 border-t border-black/10 dark:border-white/10">
        Wizard lands in phase 2. See README.md and CLAUDE.md.
      </footer>
    </main>
  );
}
