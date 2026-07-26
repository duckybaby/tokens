"use client";

// Segmented control for the Colors preview, shown inline with the
// "Preview" label in the frosted card header. Styled for the white-on-
// glass surface (translucent track, active segment lifts to white/15).
// Reads and writes the shared previewView store.

import { usePreviewView, type ColorsView } from "@/lib/wizard/previewView";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ColorsView; label: string }[] = [
  { value: "all", label: "Shades" },
  { value: "readability", label: "Contrast" },
  { value: "type", label: "Type" },
];

export function PreviewModeToggle() {
  const colorsView = usePreviewView((s) => s.colorsView);
  const setColorsView = usePreviewView((s) => s.setColorsView);

  return (
    <div
      className="flex items-center gap-0.5 rounded-full p-0.5"
      style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
    >
      {OPTIONS.map((opt) => {
        const active = colorsView === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setColorsView(opt.value)}
            className={cn(
              "rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors",
            )}
            style={
              active
                ? {
                    backgroundColor: "rgba(255,255,255,0.16)",
                    color: "rgba(255,255,255,0.95)",
                  }
                : { color: "rgba(255,255,255,0.5)" }
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
