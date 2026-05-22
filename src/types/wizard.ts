// Wizard state shape. Extended as we build each step.
// Starts minimal; we add fields when their step lands.

import type { ColorValue } from "./index";

export type WizardConfig = {
  brandColor: ColorValue;
  // Other fields added as their steps are built:
  // statusColors, additionalColors, framework, roleMapping,
  // interactionStates, spacing, typography, borderRadius, elevation, motion
};

export const WIZARD_STEPS = [
  { id: "brand", title: "Brand color", description: "Pick your primary brand color" },
  { id: "status", title: "Status colors", description: "Info, success, warning, error" },
  { id: "palette", title: "More colors", description: "Optional palette harmonies" },
  { id: "framework", title: "Framework", description: "Naming convention" },
  { id: "roles", title: "Roles", description: "Primary, secondary, tertiary, neutral" },
  { id: "states", title: "Interaction states", description: "Hover, pressed, focus, disabled" },
  { id: "scales", title: "Scales", description: "Spacing, type, radius, elevation, motion" },
  { id: "dark", title: "Dark mode", description: "Generated and reviewed" },
  { id: "preview", title: "Preview", description: "Live UI with your tokens" },
  { id: "export", title: "Export", description: "Download in your format" },
  { id: "save", title: "Save and share", description: "Shareable URL" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];
