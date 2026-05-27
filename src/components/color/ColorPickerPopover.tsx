"use client";

// Popover-wrapped ColorPicker. Pass any element as `trigger` (typically a
// swatch button); clicking opens the picker in a floating panel. Used for
// the status color rows, and later for secondary/tertiary pickers, where
// inline pickers would explode the layout.

import type { ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ColorValue } from "@/types";
import { ColorPicker } from "./ColorPicker";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
  trigger: ReactNode;
  /** Wheel diameter inside the popover. Defaults to 220 — smaller than
   *  the inline brand picker (280) so the floating panel stays tight. */
  size?: number;
};

export function ColorPickerPopover({
  value,
  onChange,
  trigger,
  size = 220,
}: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-4">
        <ColorPicker value={value} onChange={onChange} size={size} />
      </PopoverContent>
    </Popover>
  );
}
