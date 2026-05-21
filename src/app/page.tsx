"use client";

// Phase 1 demo. The wizard proper lands in phase 2. For now this page
// exercises every primitive in the color engine: visual picker, swatch,
// ramps (light + dark), contrast badges, and dark-mode generation.

import { useMemo, useState } from "react";
import { ColorPicker } from "@/components/color/ColorPicker";
import { ColorSwatch } from "@/components/color/ColorSwatch";
import { ContrastBadge } from "@/components/color/ContrastBadge";
import { RampStrip } from "@/components/color/RampStrip";
import { checkContrast } from "@/lib/color/contrast";
import { generateDarkMode, generateDarkRamp } from "@/lib/color/darkMode";
import { generateRamp } from "@/lib/color/ramp";
import { colorFromHex, colorFromOklch } from "@/lib/color/value";

const LIGHT_SURFACE = colorFromOklch({ l: 1, c: 0, h: 0 });

export default function Home() {
  const [brand, setBrand] = useState(() => colorFromHex("#3b82f6"));

  const lightRamp = useMemo(() => generateRamp(brand), [brand]);
  const darkMode = useMemo(
    () => generateDarkMode(brand, LIGHT_SURFACE),
    [brand]
  );
  const darkRamp = useMemo(
    () => generateDarkRamp(darkMode.brand.color),
    [darkMode.brand.color]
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
    <main className="mx-auto max-w-2xl p-6 flex flex-col gap-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          tokens.shankar.design
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Phase 1 demo. Pick a brand color, see ramps and contrast checks.
          Wizard lands in phase 2.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Brand color
        </h2>
        <ColorPicker value={brand} onChange={setBrand} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Values and contrast
        </h2>
        <ColorSwatch color={brand} size="md" label="brand" />
        <div className="pt-1">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            Contrast on white surface
          </p>
          <ContrastBadge
            fg={brand}
            bg={LIGHT_SURFACE}
            result={contrastOnWhite}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Light ramp
        </h2>
        <RampStrip ramp={lightRamp} seedStep="500" />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Dark ramp (seeded from dark-adjusted brand)
        </h2>
        <RampStrip ramp={darkRamp} seedStep="500" />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Dark mode preview (generated starting point)
        </h2>
        <div
          className="rounded-lg p-5 space-y-3"
          style={{ backgroundColor: darkMode.surfaces.base.hex }}
        >
          <p style={{ color: darkMode.text.primary.hex }} className="text-sm">
            Primary text on base surface.
          </p>
          <p style={{ color: darkMode.text.secondary.hex }} className="text-xs">
            Secondary text.
          </p>
          <div
            className="rounded-md px-3 py-1.5 inline-block text-sm font-medium"
            style={{
              backgroundColor: darkMode.brand.color.hex,
              color: darkMode.text.primary.hex,
            }}
          >
            Brand button
          </div>
          <div className="pt-2 space-y-1">
            <p
              className="text-xs"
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
          <p
            className="text-xs pt-2 border-t"
            style={{
              color: darkMode.text.tertiary.hex,
              borderColor: darkMode.surfaces.elevated[0]?.hex,
            }}
          >
            Review these pairings before shipping.
          </p>
        </div>
      </section>

      <footer className="text-xs text-zinc-500 dark:text-zinc-400 pt-4 border-t border-black/10 dark:border-white/10">
        See README.md and CLAUDE.md.
      </footer>
    </main>
  );
}
