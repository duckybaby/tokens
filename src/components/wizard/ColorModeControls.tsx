"use client";

// Mode controls at the top of the Colors step content (left panel, not the
// header). Two checkboxes pick which modes the token set targets. When both
// are on, a dropdown picks the default mode (designed in, exported as
// :root); the other mode is generated from it.
//
// This does not switch which mode you edit (the Light/Dark tabs do that).
// It only sets which modes exist and which is the base.

import { useWizard } from "@/lib/wizard/store";
import { cn } from "@/lib/utils";
import type { ColorMode } from "@/types/wizard";

export function ColorModeControls() {
  const modes = useWizard((s) => s.config.colorModes);
  const setColorModeEnabled = useWizard((s) => s.setColorModeEnabled);
  const setDefaultMode = useWizard((s) => s.setDefaultMode);

  const bothOn = modes.light && modes.dark;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-5">
        <Checkbox
          label="Add light mode"
          checked={modes.light}
          disabled={modes.light && !modes.dark}
          onChange={(v) => setColorModeEnabled("light", v)}
        />
        <Checkbox
          label="Add dark mode"
          checked={modes.dark}
          disabled={modes.dark && !modes.light}
          onChange={(v) => setColorModeEnabled("dark", v)}
        />
      </div>

      {bothOn && (
        <label className="flex animate-fade-slide-in items-center gap-2 text-sm">
          <span className="text-muted-foreground">Default</span>
          <div className="relative">
            <select
              value={modes.default}
              onChange={(e) => setDefaultMode(e.target.value as ColorMode)}
              className="appearance-none rounded-md border border-input bg-background py-1 pl-2.5 pr-7 text-sm font-medium capitalize outline-none focus:border-primary"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
              ▾
            </span>
          </div>
        </label>
      )}
    </div>
  );
}

function Checkbox({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center gap-2 text-sm font-medium transition-colors",
        disabled ? "cursor-default opacity-70" : "hover:text-primary",
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded border text-[10px] transition-colors",
          checked
            ? "border-primary bg-primary text-primary-foreground"
            : "border-input bg-background",
        )}
      >
        {checked && "✓"}
      </span>
      {label}
    </button>
  );
}
