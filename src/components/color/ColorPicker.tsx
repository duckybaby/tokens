"use client";

// Visual color picker. Uses react-colorful's HexColorPicker for the familiar
// saturation/lightness gradient + hue strip pattern designers expect.
// Output is hex; we convert to OKLCH internally via colorFromHex.

import { HexColorInput, HexColorPicker } from "react-colorful";
import type { ColorValue } from "@/types";
import { colorFromHex } from "@/lib/color/value";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
};

export function ColorPicker({ value, onChange }: Props) {
  function update(hex: string) {
    try {
      onChange(colorFromHex(hex));
    } catch {
      // ignore invalid mid-typing values
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <HexColorPicker
        color={value.hex}
        onChange={update}
        style={{ width: "100%", height: 220 }}
      />
      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-500 dark:text-zinc-400 w-10">
          Hex
        </span>
        <HexColorInput
          color={value.hex}
          onChange={update}
          prefixed
          className="flex-1 rounded border border-black/10 dark:border-white/10 bg-transparent px-2 py-1 font-mono text-sm"
        />
      </div>
    </div>
  );
}
