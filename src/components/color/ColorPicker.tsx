"use client";

// OKLCH-first color picker. Three sliders for L, C, H, plus a hex input
// as a familiar quick-entry path. OKLCH is the source of truth; the hex
// input only ever sets the color on submit/blur.

import { useState } from "react";
import type { ColorValue, OklchColor } from "@/types";
import { colorFromHex, colorFromOklch } from "@/lib/color/value";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
};

export function ColorPicker({ value, onChange }: Props) {
  // Sync hex draft to the external value when it changes from outside
  // (e.g. a slider moved). Uses the "adjust state during render" pattern
  // from React docs so we don't need an effect.
  const [hexDraft, setHexDraft] = useState(value.hex);
  const [lastSyncedHex, setLastSyncedHex] = useState(value.hex);
  if (value.hex !== lastSyncedHex) {
    setLastSyncedHex(value.hex);
    setHexDraft(value.hex);
  }

  function update(next: OklchColor) {
    onChange(colorFromOklch(next));
  }

  function commitHex(raw: string) {
    const trimmed = raw.trim();
    try {
      onChange(colorFromHex(trimmed));
    } catch {
      setHexDraft(value.hex);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="h-24 w-full rounded-md border border-black/10 dark:border-white/10"
        style={{ backgroundColor: value.hex }}
      />

      <Slider
        label="Lightness"
        min={0}
        max={1}
        step={0.001}
        value={value.oklch.l}
        format={(n) => `${(n * 100).toFixed(1)}%`}
        onChange={(l) => update({ ...value.oklch, l })}
      />
      <Slider
        label="Chroma"
        min={0}
        max={0.4}
        step={0.001}
        value={value.oklch.c}
        format={(n) => n.toFixed(3)}
        onChange={(c) => update({ ...value.oklch, c })}
      />
      <Slider
        label="Hue"
        min={0}
        max={360}
        step={0.5}
        value={value.oklch.h}
        format={(n) => `${n.toFixed(1)}°`}
        onChange={(h) => update({ ...value.oklch, h })}
      />

      <div className="flex items-center gap-2">
        <label className="text-xs text-zinc-500 dark:text-zinc-400 w-12">
          Hex
        </label>
        <input
          type="text"
          value={hexDraft}
          onChange={(e) => setHexDraft(e.target.value)}
          onBlur={(e) => commitHex(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitHex(hexDraft);
          }}
          className="flex-1 rounded border border-black/10 dark:border-white/10 bg-transparent px-2 py-1 font-mono text-sm"
          placeholder="#3b82f6"
        />
      </div>
    </div>
  );
}

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
  format: (n: number) => string;
};

function Slider({ label, min, max, step, value, onChange, format }: SliderProps) {
  return (
    <label className="flex items-center gap-3 text-xs">
      <span className="w-20 text-zinc-500 dark:text-zinc-400">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-zinc-900 dark:accent-zinc-100"
      />
      <span className="w-16 text-right font-mono text-zinc-700 dark:text-zinc-300">
        {format(value)}
      </span>
    </label>
  );
}
