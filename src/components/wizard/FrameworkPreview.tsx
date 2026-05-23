"use client";

import { useWizard } from "@/lib/wizard/store";
import type { FrameworkId } from "@/types/wizard";

type TokenPreview = {
  category: string;
  tokens: { name: string; value: string }[];
};

const PREVIEWS: Record<FrameworkId, TokenPreview[]> = {
  tailwind: [
    {
      category: "Colors",
      tokens: [
        { name: "--color-blue-50", value: "#eff6ff" },
        { name: "--color-blue-500", value: "#3b82f6" },
        { name: "--color-blue-900", value: "#1e3a8a" },
      ],
    },
    {
      category: "Spacing",
      tokens: [
        { name: "--spacing-1", value: "4px" },
        { name: "--spacing-4", value: "16px" },
        { name: "--spacing-8", value: "32px" },
      ],
    },
    {
      category: "Typography",
      tokens: [
        { name: "--font-size-sm", value: "14px" },
        { name: "--font-size-base", value: "16px" },
        { name: "--font-size-xl", value: "24px" },
      ],
    },
  ],
  material: [
    {
      category: "Colors",
      tokens: [
        { name: "--md-sys-color-primary", value: "#3b82f6" },
        { name: "--md-sys-color-on-primary", value: "#ffffff" },
        { name: "--md-sys-color-primary-container", value: "#dbeafe" },
        { name: "--md-sys-color-surface", value: "#ffffff" },
      ],
    },
    {
      category: "Typography",
      tokens: [
        { name: "--md-sys-typescale-body-large-size", value: "16px" },
        { name: "--md-sys-typescale-title-medium-size", value: "16px" },
        { name: "--md-sys-typescale-headline-small-size", value: "24px" },
      ],
    },
  ],
  radix: [
    {
      category: "Colors",
      tokens: [
        { name: "--blue-1", value: "#fbfdff" },
        { name: "--blue-3", value: "#e1f0ff" },
        { name: "--blue-9", value: "#3b82f6" },
        { name: "--blue-11", value: "#1d4ed8" },
        { name: "--blue-12", value: "#1e3a5f" },
      ],
    },
    {
      category: "Neutral",
      tokens: [
        { name: "--gray-1", value: "#fcfcfc" },
        { name: "--gray-6", value: "#e8e8e8" },
        { name: "--gray-12", value: "#171717" },
      ],
    },
  ],
  dtcg: [
    {
      category: "Format",
      tokens: [
        { name: "color.primary.$value", value: "#3b82f6" },
        { name: "color.primary.$type", value: "color" },
        { name: "spacing.md.$value", value: "16px" },
        { name: "spacing.md.$type", value: "dimension" },
        { name: "font.size.base.$value", value: "16px" },
        { name: "font.size.base.$type", value: "dimension" },
      ],
    },
  ],
  custom: [
    {
      category: "Example",
      tokens: [
        { name: "brand.color.primary.500", value: "#3b82f6" },
        { name: "brand.color.primary.600", value: "#2563eb" },
        { name: "brand.spacing.md", value: "16px" },
        { name: "brand.font.size.base", value: "16px" },
        { name: "brand.radius.md", value: "8px" },
      ],
    },
  ],
};

export function FrameworkPreview() {
  const framework = useWizard((s) => s.config.framework);
  const sections = PREVIEWS[framework] ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium">Token preview</h3>
        <p className="text-xs text-muted-foreground mt-1">
          How your tokens will be named and structured.
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.category} className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {section.category}
          </p>
          <div className="rounded-lg border bg-card p-4 space-y-0">
            {section.tokens.map((token, i) => (
              <div
                key={token.name}
                className={`flex items-center justify-between py-2 ${
                  i > 0 ? "border-t border-border/50" : ""
                }`}
              >
                <code className="text-xs font-mono text-foreground">
                  {token.name}
                </code>
                <code className="text-xs font-mono text-muted-foreground">
                  {token.value}
                </code>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
