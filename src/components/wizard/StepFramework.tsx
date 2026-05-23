"use client";

import { RadioGroup } from "@/components/ui/radio-group";
import { useWizard } from "@/lib/wizard/store";
import type { FrameworkId } from "@/types/wizard";
import { Check } from "lucide-react";

const FRAMEWORKS: {
  id: FrameworkId;
  name: string;
  description: string;
  preview: string[];
}[] = [
  {
    id: "tailwind",
    name: "Tailwind",
    description: "Utility-class aligned. Works with Tailwind config theme extensions.",
    preview: [
      "--color-blue-500",
      "--color-blue-600",
      "--spacing-4",
      "--font-size-base",
    ],
  },
  {
    id: "material",
    name: "Material Design 3",
    description: "Google's design system. Semantic role-based naming.",
    preview: [
      "--md-sys-color-primary",
      "--md-sys-color-on-primary",
      "--md-sys-color-surface",
      "--md-sys-typescale-body-large",
    ],
  },
  {
    id: "radix",
    name: "Radix",
    description: "Numbered 1-12 scale. Used by Radix UI and shadcn.",
    preview: [
      "--blue-1",
      "--blue-9",
      "--blue-11",
      "--gray-1",
    ],
  },
  {
    id: "dtcg",
    name: "W3C DTCG",
    description: "The emerging standard. Nested JSON with $value and $type.",
    preview: [
      '{ "color": { "primary": { "$value": "#3b82f6" } } }',
    ],
  },
  {
    id: "custom",
    name: "Custom",
    description: "Define your own segments, order, and separator.",
    preview: [
      "your-namespace.color.primary.500",
      "your-namespace.spacing.md",
    ],
  },
];

export function StepFramework() {
  const framework = useWizard((s) => s.config.framework);
  const setFramework = useWizard((s) => s.setFramework);

  return (
    <RadioGroup
      value={framework}
      onValueChange={(v) => setFramework(v as FrameworkId)}
      className="grid gap-3"
    >
      {FRAMEWORKS.map((fw) => {
        const selected = framework === fw.id;
        return (
          <label
            key={fw.id}
            className={`relative flex cursor-pointer rounded-lg border p-5 transition-[border-color,background-color,box-shadow] duration-150 ease-out ${
              selected
                ? "border-primary bg-primary/[0.03] shadow-sm"
                : "border-border hover:border-border/80 hover:bg-accent/50"
            }`}
          >
            <input
              type="radio"
              name="framework"
              value={fw.id}
              checked={selected}
              onChange={() => setFramework(fw.id)}
              className="sr-only"
            />

            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-base font-medium">{fw.name}</span>
                {selected && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {fw.description}
              </p>
              <div className="pt-1">
                {fw.preview.map((line) => (
                  <code
                    key={line}
                    className="block text-xs font-mono text-muted-foreground/80 leading-relaxed"
                  >
                    {line}
                  </code>
                ))}
              </div>
            </div>
          </label>
        );
      })}
    </RadioGroup>
  );
}
