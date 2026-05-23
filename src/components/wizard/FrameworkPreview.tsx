"use client";

import { useWizard } from "@/lib/wizard/store";
import type { FrameworkId } from "@/types/wizard";

type TokenRow = { name: string; value: string };

type PreviewData = {
  colors: TokenRow[];
  typography: TokenRow[];
  layout: TokenRow[];
};

const PREVIEWS: Record<FrameworkId, PreviewData> = {
  dtcg: {
    colors: [
      { name: "color.primary.$value", value: "#3b82f6" },
      { name: "color.on-primary.$value", value: "#ffffff" },
      { name: "color.surface.$value", value: "#ffffff" },
      { name: "color.success.$value", value: "#16a34a" },
      { name: "color.warning.$value", value: "#d97706" },
      { name: "color.error.$value", value: "#dc2626" },
    ],
    typography: [
      { name: "font.family.sans.$value", value: "Inter" },
      { name: "font.size.sm.$value", value: "14px" },
      { name: "font.size.base.$value", value: "16px" },
      { name: "font.size.lg.$value", value: "18px" },
      { name: "font.size.xl.$value", value: "24px" },
    ],
    layout: [
      { name: "spacing.sm.$value", value: "8px" },
      { name: "spacing.md.$value", value: "16px" },
      { name: "spacing.lg.$value", value: "24px" },
      { name: "radius.md.$value", value: "8px" },
      { name: "elevation.1.$value", value: "0 1px 3px rgba(0,0,0,0.1)" },
    ],
  },
  tailwind: {
    colors: [
      { name: "--color-blue-500", value: "#3b82f6" },
      { name: "--color-blue-600", value: "#2563eb" },
      { name: "--color-gray-50", value: "#f9fafb" },
      { name: "--color-green-500", value: "#16a34a" },
      { name: "--color-amber-500", value: "#d97706" },
      { name: "--color-red-500", value: "#dc2626" },
    ],
    typography: [
      { name: "--font-family-sans", value: "Inter" },
      { name: "--font-size-sm", value: "14px" },
      { name: "--font-size-base", value: "16px" },
      { name: "--font-size-lg", value: "18px" },
      { name: "--font-size-xl", value: "24px" },
    ],
    layout: [
      { name: "--spacing-2", value: "8px" },
      { name: "--spacing-4", value: "16px" },
      { name: "--spacing-6", value: "24px" },
      { name: "--radius-md", value: "8px" },
      { name: "--shadow-sm", value: "0 1px 3px rgba(0,0,0,0.1)" },
    ],
  },
  material: {
    colors: [
      { name: "--md-sys-color-primary", value: "#3b82f6" },
      { name: "--md-sys-color-on-primary", value: "#ffffff" },
      { name: "--md-sys-color-primary-container", value: "#dbeafe" },
      { name: "--md-sys-color-surface", value: "#ffffff" },
      { name: "--md-sys-color-error", value: "#dc2626" },
      { name: "--md-sys-color-on-error", value: "#ffffff" },
    ],
    typography: [
      { name: "--md-sys-typescale-body-large-font", value: "Inter" },
      { name: "--md-sys-typescale-body-large-size", value: "16px" },
      { name: "--md-sys-typescale-title-medium-size", value: "16px" },
      { name: "--md-sys-typescale-headline-small-size", value: "24px" },
      { name: "--md-sys-typescale-display-small-size", value: "36px" },
    ],
    layout: [
      { name: "--md-sys-spacing-compact", value: "8px" },
      { name: "--md-sys-spacing-medium", value: "16px" },
      { name: "--md-sys-spacing-expanded", value: "24px" },
      { name: "--md-sys-shape-corner-medium", value: "12px" },
      { name: "--md-sys-elevation-level1", value: "0 1px 3px rgba(0,0,0,0.1)" },
    ],
  },
  radix: {
    colors: [
      { name: "--blue-1", value: "#fbfdff" },
      { name: "--blue-3", value: "#e1f0ff" },
      { name: "--blue-9", value: "#3b82f6" },
      { name: "--blue-11", value: "#1d4ed8" },
      { name: "--blue-12", value: "#1e3a5f" },
      { name: "--gray-1", value: "#fcfcfc" },
    ],
    typography: [
      { name: "--font-family-sans", value: "Inter" },
      { name: "--font-size-1", value: "12px" },
      { name: "--font-size-2", value: "14px" },
      { name: "--font-size-3", value: "16px" },
      { name: "--font-size-5", value: "24px" },
    ],
    layout: [
      { name: "--space-1", value: "4px" },
      { name: "--space-3", value: "12px" },
      { name: "--space-5", value: "24px" },
      { name: "--radius-2", value: "8px" },
      { name: "--radius-4", value: "16px" },
    ],
  },
};

const SECTION_LABELS = [
  { key: "colors" as const, label: "Colors" },
  { key: "typography" as const, label: "Typography" },
  { key: "layout" as const, label: "Layout" },
];

export function FrameworkPreview() {
  const framework = useWizard((s) => s.config.framework);
  const data = PREVIEWS[framework];

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground leading-relaxed">
        How your tokens will be named and structured in the exported file.
      </p>

      {SECTION_LABELS.map(({ key, label }) => (
        <div key={key} className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {label}
          </p>
          <div className="space-y-0">
            {data[key].map((token, i) => (
              <div
                key={token.name}
                className={`flex items-baseline justify-between py-1.5 ${
                  i > 0 ? "border-t border-border/40" : ""
                }`}
              >
                <code className="text-xs font-mono text-foreground truncate mr-3">
                  {token.name}
                </code>
                <code className="text-xs font-mono text-muted-foreground shrink-0">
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
