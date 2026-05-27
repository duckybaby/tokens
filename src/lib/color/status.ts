// Status color metadata. The user picks the actual colors via the Status
// Colors accordion section (see StepBrandColor.tsx → StatusColorsAccordion).
// This file just holds the keys, ordering, default labels, and default
// hex values (used to seed initial state and to reset).
//
// History: this file used to contain a generator (HSL anchors, then
// Material Color Utilities). Both were dropped on 2026-05-27 when the user
// decided that picking statuses is a designer's job, not the wizard's.
// MCU is now an orphan dep — safe to `pnpm remove @material/material-color-utilities`.

export type StatusKey = "success" | "error" | "warning" | "info";

// Stable iteration order. Used wherever we render the four statuses in a
// row so they always appear consistently.
export const STATUS_KEYS: readonly StatusKey[] = [
  "success",
  "error",
  "warning",
  "info",
] as const;

export const DEFAULT_STATUS_LABELS: Record<StatusKey, string> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "info",
};

// Default starting values. Picked from Tailwind so the wizard ships with
// sensible, accessible colors that a designer can recognize and override
// rather than starting from blank. Tailwind step 600 for success/error/info
// (good contrast on white), step 500 for warning (yellows go too dark at
// 600 to read as warning).
export const DEFAULT_STATUS_COLORS: Record<StatusKey, string> = {
  success: "#16a34a", // Tailwind green-600
  error: "#dc2626", // Tailwind red-600
  warning: "#eab308", // Tailwind yellow-500
  info: "#2563eb", // Tailwind blue-600
};
