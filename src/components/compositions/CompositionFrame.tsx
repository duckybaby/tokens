"use client";

// The stage: a composition rendered inside a Studio Display bezel, with the
// controls that govern it sitting underneath in the same container.
//
// The bezel is doing real work, not decoration. A composition floating on a
// panel reads as a screenshot; inside a display it reads as a product, and
// it sets an honest expectation about the width the layout was designed
// for.
//
// Controls are split: style on the left, pagination centred. Both are
// viewing controls, so they belong with the thing they view rather than in
// the column of choices.

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useWizard } from "@/lib/wizard/store";
import { useEffectiveMode } from "@/lib/wizard/mode";
import { resolveSystem } from "@/lib/tokens/resolve";
import { LANGUAGES, type LanguageId } from "@/lib/languages";
import { Homepage } from "./Homepage";
import { Dashboard } from "./Dashboard";
import { Elements } from "./Elements";
import { Stage } from "./Stage";
import { cn } from "@/lib/utils";

const VIEWS = [
  { id: "homepage", label: "Homepage", Body: Homepage },
  { id: "dashboard", label: "Dashboard", Body: Dashboard },
  { id: "elements", label: "Elements", Body: Elements },
] as const;

// The bezel asset's intrinsic size, used to hold the frame's aspect ratio.
const IMG_W = 5400;
const IMG_H = 4160;

// Where the glass sits inside the bezel PNG. Measured off the asset's alpha
// channel rather than by eye: the transparent region is exactly 5120x2880
// (true 16:9) at 140px in from the top and sides. Swap the asset and these
// have to be re-measured.
const SCREEN = {
  top: "3.365%",
  left: "2.593%",
  right: "2.593%",
  bottom: "27.404%",
};

export function CompositionFrame() {
  const config = useWizard((s) => s.config);
  const setLanguage = useWizard((s) => s.setLanguage);
  const mode = useEffectiveMode();
  const [index, setIndex] = useState(0);

  const sys = resolveSystem(config, mode);
  const { Body } = VIEWS[index];

  const go = (delta: number) =>
    setIndex((i) => (i + delta + VIEWS.length) % VIEWS.length);

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-3xl p-[4%]"
      style={{ backgroundColor: "#f4f4f4" }}
    >
      {/* Display.
          Sizing this is fiddlier than it looks. `max-height: 100%` on the
          image resolves against its wrapper, and a shrink-wrapped wrapper
          has `height: auto` — so it constrains nothing and the bezel
          overflows. The fix is a box with a *definite* height (absolute
          inset-0 inside a flex-sized parent) holding an aspect-ratio frame:
          the frame takes the height, derives its width from the image's
          real ratio, and max-width pulls it back if that would be too wide.
          The overlay is positioned against that frame, so it tracks the
          glass at any size. */}
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative"
            style={{
              aspectRatio: `${IMG_W} / ${IMG_H}`,
              height: "100%",
              maxWidth: "100%",
              maxHeight: "100%",
            }}
          >
            {/* Composition first, bezel painted over it. The PNG's screen
                area is transparent, so stacking the frame on top lets its
                black surround crop the composition — which also means a
                sub-pixel rounding error at the edges is hidden rather than
                showing as a sliver of overhang. */}
            <div
              className="absolute select-none overflow-hidden bg-white"
              style={{
                top: SCREEN.top,
                left: SCREEN.left,
                right: SCREEN.right,
                bottom: SCREEN.bottom,
              }}
            >
              <Stage>
                <Body sys={sys} />
              </Stage>

              {/* Copy guard. Sits over the composition and swallows
                  selection, drag and right-click, so the screen behaves
                  like an image of a product rather than a page you can
                  lift markup off.
                  ponytail: deterrent, not protection — devtools defeats it
                  and always will. Render server-side to a raster if it ever
                  needs to be more than a speed bump. */}
              <div
                aria-hidden
                className="absolute inset-0"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/studio-display.png"
              alt=""
              className="pointer-events-none absolute inset-0 block h-full w-full select-none"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Controls: style left, pagination centred. The three-column grid
          keeps the dots centred on the container whatever the dropdown's
          width. */}
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 pt-[3%]">
        {/* appearance-none so the padding is ours: the native control
            reserves its own space for a chevron, which on top of our
            right padding left a visible gap on one side only. */}
        <label className="flex items-center gap-2 text-sm">
          <span className="text-black/50">Style</span>
          <span className="relative inline-flex">
            <select
              value={config.language}
              onChange={(e) => setLanguage(e.target.value as LanguageId)}
              className="appearance-none rounded-full bg-white py-1.5 pl-3.5 pr-8 text-sm font-medium text-black outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/40" />
          </span>
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous screen"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black/50 transition-colors hover:text-black"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            {VIEWS.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={v.label}
                aria-current={i === index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-black/70" : "w-1.5 bg-black/20",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next screen"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black/50 transition-colors hover:text-black"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Balances the grid so the dots stay centred. */}
        <span />
      </div>
    </div>
  );
}
