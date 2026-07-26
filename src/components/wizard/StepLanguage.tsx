"use client";

// Design language picker. Applying one patches type and layout tokens —
// nothing else. Colour is untouched, because a language changes the shape
// of a system, not its brand.
//
// ponytail: no preview of its own yet. The compositions are the preview,
// and they land next.

import { useWizard } from "@/lib/wizard/store";
import { LANGUAGES, activeLanguage } from "@/lib/languages";
import { fontStack } from "@/lib/type/fonts";
import { cn } from "@/lib/utils";

export function StepLanguage() {
  const type = useWizard((s) => s.config.type);
  const layout = useWizard((s) => s.config.layout);
  const setType = useWizard((s) => s.setType);
  const setLayout = useWizard((s) => s.setLayout);

  const active = activeLanguage(type, layout);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {LANGUAGES.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => {
            setType(l.type);
            setLayout(l.layout);
          }}
          className={cn(
            "rounded-lg border p-4 text-left transition-colors",
            active === l.id
              ? "border-primary bg-primary/5"
              : "border-border/60 hover:border-primary/40",
          )}
        >
          <span
            className="block text-xl leading-snug"
            style={{ fontFamily: fontStack(l.type.headingFont) }}
          >
            {l.label}
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
            {l.note}
          </span>
        </button>
      ))}
    </div>
  );
}
