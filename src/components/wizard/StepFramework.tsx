"use client";

import { useWizard } from "@/lib/wizard/store";
import type { FrameworkId } from "@/types/wizard";
import { Check, ExternalLink } from "lucide-react";

const FRAMEWORKS: {
  id: FrameworkId;
  name: string;
  description: string;
  url: string;
}[] = [
  {
    id: "tailwind",
    name: "Tailwind",
    description: "Utility-class aligned. Works with Tailwind config theme extensions.",
    url: "https://tailwindcss.com/docs/theme",
  },
  {
    id: "material",
    name: "Material Design 3",
    description: "Google's design system. Semantic role-based naming.",
    url: "https://m3.material.io/styles/color/system",
  },
  {
    id: "radix",
    name: "Radix",
    description: "Numbered 1-12 scale. Used by Radix UI and shadcn.",
    url: "https://www.radix-ui.com/colors",
  },
  {
    id: "dtcg",
    name: "W3C DTCG",
    description: "The emerging standard. Nested JSON with $value and $type.",
    url: "https://tr.designtokens.org/format/",
  },
  {
    id: "custom",
    name: "Custom",
    description: "Define your own segments, order, and separator.",
    url: "",
  },
];

export function StepFramework() {
  const framework = useWizard((s) => s.config.framework);
  const setFramework = useWizard((s) => s.setFramework);

  return (
    <div className="grid gap-3">
      {FRAMEWORKS.map((fw) => {
        const selected = framework === fw.id;
        return (
          <button
            key={fw.id}
            type="button"
            onClick={() => setFramework(fw.id)}
            className={`relative flex items-start gap-4 rounded-lg border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 ease-out ${
              selected
                ? "border-primary bg-primary/[0.03] shadow-sm"
                : "border-border hover:border-primary/30 hover:bg-accent/50"
            }`}
          >
            <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
              selected
                ? "border-primary bg-primary"
                : "border-muted-foreground/30"
            }`}>
              {selected && <Check className="h-3 w-3 text-primary-foreground" />}
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{fw.name}</span>
                {fw.url && (
                  <a
                    href={fw.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`${fw.name} documentation`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {fw.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
