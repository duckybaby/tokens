// Wizard state shape. Extended as we build each step.
// Starts minimal; we add fields when their step lands.

import type { ColorValue } from "./index";
import type { StatusKey } from "@/lib/color/status";

export type FrameworkId = "material" | "radix" | "tailwind" | "dtcg";

export type WizardConfig = {
  framework: FrameworkId;
  brandColor: ColorValue;
  // User-picked status colors. Initialized from DEFAULT_STATUS_COLORS so
  // the wizard ships with sensible Tailwind defaults; the user overrides
  // each via the Status Colors accordion section.
  statusColors: Record<StatusKey, ColorValue>;
  // User-visible labels for the four status colors. Defaults to the status
  // keys ("success", "error", "warning", "info"). Rename UI isn't surfaced
  // right now but the field stays so we can wire it back later without a
  // state migration.
  statusLabels: Record<StatusKey, string>;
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
