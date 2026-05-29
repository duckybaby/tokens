"use client";

// Popover-wrapped OklchPicker. Pass any element as `trigger` (typically a
// swatch button); clicking opens the picker in a floating panel. Used for
// the status color rows, and later for secondary/tertiary pickers, where
// inline pickers would explode the layout.
//
// Sliders stack vertically in the popover so the floating panel stays
// narrow. The inline brand picker uses the side-by-side row layout.

import type { ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ColorValue } from "@/types";
import { OklchPicker } from "./OklchPicker";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
  trigger: ReactNode;
};

export function ColorPickerPopover({ value, onChange, trigger }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="w-[340px] p-4">
        <OklchPicker value={value} onChange={onChange} layout="stack" />
      </PopoverContent>
    </Popover>
  );
}
