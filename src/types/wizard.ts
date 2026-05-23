// Wizard state shape. Extended as we build each step.
// Starts minimal; we add fields when their step lands.

import type { ColorValue } from "./index";

export type FrameworkId = "material" | "radix" | "tailwind" | "dtcg" | "custom";

export type WizardConfig = {
  framework: FrameworkId;
  brandColor: ColorValue;
};

export const WIZARD_STEPS = [
  { id: "framework", title: "Framework", description: "Choose how your tokens are named" },
  { id: "colors", title: "Colors", description: "Brand, status, and accent colors" },
  { id: "typography", title: "Typography", description: "Font family, sizes, spacing, and heights" },
  { id: "layout", title: "Layout", description: "Spacing, radius, elevation, and motion" },
  { id: "interactions", title: "Interactions", description: "Hover, pressed, focus, and disabled states" },
  { id: "finish", title: "Finish", description: "Export and share your tokens" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];
