import { create } from "zustand";
import type { ColorValue } from "@/types";
import type { FrameworkId, WizardConfig } from "@/types/wizard";
import { WIZARD_STEPS } from "@/types/wizard";
import { colorFromHex } from "@/lib/color/value";
import {
  DEFAULT_STATUS_COLORS,
  DEFAULT_STATUS_LABELS,
  STATUS_KEYS,
  type StatusKey,
} from "@/lib/color/status";

type WizardStore = {
  stepIndex: number;
  config: WizardConfig;
  setStep: (i: number) => void;
  next: () => void;
  back: () => void;
  setFramework: (fw: FrameworkId) => void;
  setBrandColor: (color: ColorValue) => void;
  setStatusColor: (key: StatusKey, color: ColorValue) => void;
  renameStatus: (key: StatusKey, label: string) => void;
};

function initialStatusColors(): Record<StatusKey, ColorValue> {
  const out = {} as Record<StatusKey, ColorValue>;
  for (const key of STATUS_KEYS) {
    out[key] = colorFromHex(DEFAULT_STATUS_COLORS[key]);
  }
  return out;
}

const initialConfig: WizardConfig = {
  framework: "dtcg",
  brandColor: colorFromHex("#3b82f6"),
  statusColors: initialStatusColors(),
  statusLabels: { ...DEFAULT_STATUS_LABELS },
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
  setStatusColor: (key, color) =>
    set((s) => ({
      config: {
        ...s.config,
        statusColors: { ...s.config.statusColors, [key]: color },
      },
    })),
  renameStatus: (key, label) =>
    set((s) => ({
      config: {
        ...s.config,
        statusLabels: { ...s.config.statusLabels, [key]: label },
      },
    })),
}));
