"use client";

import { useWizard } from "@/lib/wizard/store";
import type { FrameworkId } from "@/types/wizard";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const FRAMEWORKS: {
  id: FrameworkId;
  name: string;
  description: string;
  url: string;
}[] = [
  {
    id: "dtcg",
    name: "W3C DTCG",
    description: "The emerging standard. Nested JSON with $value and $type.",
    url: "https://tr.designtokens.org/format/",
  },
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
];

export function StepFramework() {
  const framework = useWizard((s) => s.config.framework);
  const setFramework = useWizard((s) => s.setFramework);

  return (
    <RadioGroup
      value={framework}
      onValueChange={(v) => setFramework(v as FrameworkId)}
      className="space-y-5"
    >
      {FRAMEWORKS.map((fw) => (
        <label
          key={fw.id}
          className="group relative block cursor-pointer rounded-md border-l-[3px] border-l-transparent py-3 pl-4 transition-all duration-300 ease-out hover:border-l-primary"
          style={{
            backgroundImage: "linear-gradient(90deg, transparent, transparent)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundImage =
              "linear-gradient(90deg, rgba(76,29,149,0.06) 0%, transparent 70%)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundImage =
              "linear-gradient(90deg, transparent, transparent)";
          }}
        >
          <div className="flex items-center gap-4">
            <RadioGroupItem value={fw.id} className="shrink-0" />
            <span className="text-sm font-medium">{fw.name}</span>
          </div>
          <p className="pl-8 mt-1 text-sm text-muted-foreground leading-relaxed">
            {fw.description}{" "}
            <a
              href={fw.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-primary hover:underline"
            >
              See documentation
            </a>
          </p>
        </label>
      ))}
    </RadioGroup>
  );
}
