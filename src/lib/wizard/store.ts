import { create } from "zustand";
import type { ColorValue } from "@/types";
import type { FrameworkId, WizardConfig } from "@/types/wizard";
import { WIZARD_STEPS } from "@/types/wizard";
import { colorFromHex } from "@/lib/color/value";

type WizardStore = {
  stepIndex: number;
  config: WizardConfig;
  setStep: (i: number) => void;
  next: () => void;
  back: () => void;
  setFramework: (fw: FrameworkId) => void;
  setBrandColor: (color: ColorValue) => void;
};

const initialConfig: WizardConfig = {
  framework: "tailwind",
  brandColor: colorFromHex("#3b82f6"),
};

export const useWizard = create<WizardStore>((set) => ({
  stepIndex: 0,
  config: initialConfig,
  setStep: (i) =>
    set(() => ({
      stepIndex: Math.max(0, Math.min(i, WIZARD_STEPS.length - 1)),
    })),
  next: () =>
    set((s) => ({
      stepIndex: Math.min(s.stepIndex + 1, WIZARD_STEPS.length - 1),
    })),
  back: () =>
    set((s) => ({ stepIndex: Math.max(s.stepIndex - 1, 0) })),
  setFramework: (fw) =>
    set((s) => ({ config: { ...s.config, framework: fw } })),
  setBrandColor: (color) =>
    set((s) => ({ config: { ...s.config, brandColor: color } })),
}));
