// View state for the Colors preview, kept separate from the wizard config
// store. It is ephemeral UI state (which preview tab shows, which mode is
// being edited/previewed), not part of the token config, so it is not
// persisted and not exported.
//
// Shared between WizardShell (renders the controls in the Preview header
// and near the title) and ColorsPreview (renders the matching content).

import { create } from "zustand";
import type { ColorMode } from "@/types/wizard";

// The "Dark mode" tab is gone: dark is now a mode toggle (sun/moon), not a
// separate view. Every colour tab re-renders for whichever mode is active.
export type ColorsView = "all" | "readability";

// Which section the reader is currently in. Set by the shell's scroll-spy,
// and it decides what the sticky preview shows — the preview follows the
// page rather than needing its own navigation.
export type SectionId = "colors" | "type" | "layout" | "language";

type PreviewViewStore = {
  activeSection: SectionId;
  setActiveSection: (id: SectionId) => void;
  colorsView: ColorsView;
  setColorsView: (view: ColorsView) => void;
  // Preferred mode to edit/preview when both modes are enabled. The
  // effective mode (this clamped to what's enabled) is computed by
  // useEffectiveMode; components should use that, not this raw value.
  activeMode: ColorMode;
  setActiveMode: (mode: ColorMode) => void;
};

export const usePreviewView = create<PreviewViewStore>((set) => ({
  activeSection: "colors",
  setActiveSection: (id) => set({ activeSection: id }),
  colorsView: "all",
  setColorsView: (view) => set({ colorsView: view }),
  activeMode: "light",
  setActiveMode: (mode) => set({ activeMode: mode }),
}));
