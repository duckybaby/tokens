// Effective color mode: the mode currently being edited and previewed.
//
// When both modes are enabled, it follows the user's preference (the
// sun/moon toggle, stored in previewView.activeMode). When only one mode
// is enabled, it is forced to that one regardless of the stored
// preference, so the left panel and preview never edit a disabled mode.

import { usePreviewView } from "@/lib/wizard/previewView";
import { useWizard } from "@/lib/wizard/store";
import type { ColorMode } from "@/types/wizard";

export function useEffectiveMode(): ColorMode {
  const modes = useWizard((s) => s.config.colorModes);
  const pref = usePreviewView((s) => s.activeMode);
  if (modes.light && modes.dark) return pref;
  return modes.light ? "light" : "dark";
}
