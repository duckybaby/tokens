"use client";

// Designer-style color picker, composed from @uiw/react-color primitives.
//
// Layout:
//
//   ┌────────────────┐   ┌───────────────────────┐
//   │                │   │  [  HEX  |  RGB  ]    │
//   │     Wheel      │   │                       │
//   │  (hue + sat)   │   │  # hex input          │
//   │                │   │  ─ or ─               │
//   │                │   │  R [─────] 255        │
//   │                │   │  G [─────] 128        │
//   ├────────────────┤   │  B [─────] 64         │
//   │  ShadeSlider   │   │                       │
//   │  (value)       │   │  ┌──────────────┐     │
//   └────────────────┘   │  │   preview    │     │
//                        │  │   swatch     │     │
//                        │  └──────────────┘     │
//                        └───────────────────────┘
//
// Picker is a fixed-size widget the way Figma/Photoshop treat it.
// Wheel sets hue (angle) + saturation (radius from center); ShadeSlider
// sets value (V in HSV). The right column holds the format toggle + hex
// or RGB inputs + a big preview swatch that anchors the bottom and
// balances the left column visually.

import { useState } from "react";
import {
  ShadeSlider,
  Wheel,
  hexToHsva,
  hsvaToHex,
  hsvaToRgba,
  rgbaToHsva,
  type HsvaColor,
} from "@uiw/react-color";
import type { ColorValue } from "@/types";
import { colorFromHex } from "@/lib/color/value";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

type Format = "hex" | "rgb";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
  /** Wheel diameter in px. The shade slider matches this width; the right
   *  column's min-height aligns to it so the preview swatch fills the
   *  remaining vertical space. Defaults to 280; popover variants use 220. */
  size?: number;
};

const RIGHT_WIDTH = 256; // px — w-64
const SHADE_HEIGHT = 18;
const GAP_BETWEEN_WHEEL_AND_SHADE = 16;

export function ColorPicker({ value, onChange, size = 280 }: Props) {
  const hsva = hexToHsva(value.hex);
  const [format, setFormat] = useState<Format>("hex");

  function commitHsva(next: HsvaColor) {
    onChange(colorFromHex(hsvaToHex(next)));
  }

  // Right column matches the wheel + slider stack height so the preview
  // swatch at the bottom can stretch via mt-auto to fill remaining space.
  const leftHeight = size + GAP_BETWEEN_WHEEL_AND_SHADE + SHADE_HEIGHT;

  return (
    <div className="inline-flex items-start gap-6">
      <div
        className="flex flex-col gap-4"
        style={{ width: size }}
      >
        <Wheel
          color={hsva}
          onChange={(c) => commitHsva(c.hsva)}
          width={size}
          height={size}
        />
        <ShadeSlider
          hsva={hsva}
          onChange={(newShade) => commitHsva({ ...hsva, ...newShade })}
          width={size}
          height={SHADE_HEIGHT}
          radius={4}
        />
      </div>

      <div
        className="flex shrink-0 flex-col gap-4"
        style={{ width: RIGHT_WIDTH, minHeight: leftHeight }}
      >
        <SegmentedToggle value={format} onChange={setFormat} />
        {format === "hex" ? (
          <HexField value={value} onCommit={onChange} />
        ) : (
          <RgbSliders hsva={hsva} onChange={commitHsva} />
        )}
        {/* Preview swatch anchors the bottom of the right column,
            balancing the wheel + slider visual mass on the left. */}
        <div
          className="mt-auto rounded-md border border-black/10 shadow-2xs dark:border-white/10"
          style={{ backgroundColor: value.hex, minHeight: 80 }}
          aria-label={`Current color ${value.hex}`}
        />
      </div>
    </div>
  );
}

function SegmentedToggle({
  value,
  onChange,
}: {
  value: Format;
  onChange: (next: Format) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-md border border-border bg-muted/30 p-0.5">
      {(["hex", "rgb"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "flex-1 rounded-sm px-2 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors",
            value === opt
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function HexField({
  value,
  onCommit,
}: {
  value: ColorValue;
  onCommit: (next: ColorValue) => void;
}) {
  const [draft, setDraft] = useState(value.hex);
  const [lastHex, setLastHex] = useState(value.hex);

  // Derived state pattern: when the parent's hex changes (wheel drag),
  // overwrite the draft. Sets state during render — React's recommended
  // approach over useEffect for derived state.
  if (value.hex !== lastHex) {
    setLastHex(value.hex);
    setDraft(value.hex);
  }

  function handleChange(raw: string) {
    setDraft(raw);
    const cleaned = raw.startsWith("#") ? raw.slice(1) : raw;
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      try {
        onCommit(colorFromHex(`#${cleaned}`));
      } catch {
        // shouldn't happen given the regex
      }
    }
  }

  const displayed = draft.startsWith("#") ? draft.slice(1) : draft;

  return (
    <label className="flex items-center gap-2">
      <span className="font-mono text-base text-muted-foreground">#</span>
      <input
        type="text"
        value={displayed}
        maxLength={6}
        spellCheck={false}
        autoCapitalize="none"
        onChange={(e) => handleChange(e.target.value)}
        className="w-full flex-1 rounded-md border border-input bg-background px-3 py-2.5 font-mono text-base uppercase tracking-wider outline-none focus:border-primary"
      />
    </label>
  );
}

function RgbSliders({
  hsva,
  onChange,
}: {
  hsva: HsvaColor;
  onChange: (next: HsvaColor) => void;
}) {
  const rgba = hsvaToRgba(hsva);

  function updateChannel(channel: "r" | "g" | "b", next: number) {
    const clamped = Math.max(0, Math.min(255, Math.round(next)));
    const updated = { ...rgba, [channel]: clamped };
    onChange(rgbaToHsva(updated));
  }

  return (
    <div className="space-y-3">
      {(["r", "g", "b"] as const).map((channel) => (
        <div key={channel} className="flex items-center gap-3">
          <span className="w-3 font-mono text-xs uppercase text-muted-foreground">
            {channel}
          </span>
          <Slider
            value={[rgba[channel]]}
            min={0}
            max={255}
            step={1}
            onValueChange={(v) => updateChannel(channel, v[0])}
            className="flex-1"
            aria-label={`${channel.toUpperCase()} channel`}
          />
          <input
            type="number"
            min={0}
            max={255}
            value={rgba[channel]}
            onChange={(e) => updateChannel(channel, Number(e.target.value))}
            className="w-14 rounded border border-input bg-background px-2 py-1 text-right font-mono text-xs tabular-nums outline-none focus:border-primary"
          />
        </div>
      ))}
    </div>
  );
}
