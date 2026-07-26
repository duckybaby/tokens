import { create, type StateCreator } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ColorValue } from "@/types";
import type { ColorMode, ModeColor, WizardConfig } from "@/types/wizard";
import type { PairingId } from "@/lib/type/fonts";
import type { LayoutConfig } from "@/lib/layout/scale";
import { colorFromHex } from "@/lib/color/value";
import { randomAccentHex } from "@/lib/color/oklch";
import { deriveVariant } from "@/lib/color/darkMode";
import {
  DEFAULT_STATUS_COLORS,
  DEFAULT_STATUS_LABELS,
  STATUS_KEYS,
  type StatusKey,
} from "@/lib/color/status";

// Caps for the optional accent colors.
const MAX_SECONDARY = 3;
const MAX_TERTIARY = 8;

// Monotonic ids for accent colors, used as stable React keys so add/remove
// can animate without sibling pickers re-running their enter animation.
let accentIdCounter = 0;
const nextAccentId = () => `accent-${accentIdCounter++}`;

// Build a ModeColor from a base hex in `base` mode, deriving the other
// mode's value. Used to seed new colors and the initial config.
function modeColorFrom(hex: string, base: ColorMode = "light"): ModeColor {
  const other: ColorMode = base === "light" ? "dark" : "light";
  return {
    [base]: colorFromHex(hex),
    [other]: colorFromHex(deriveVariant(hex, other)),
  } as ModeColor;
}

// Set one mode's value on a color. If the other mode is auto-generated
// (and we're editing the default mode), re-derive the auto mode too so it
// stays in sync. Editing the auto mode itself never re-derives.
function withSync(
  c: ModeColor,
  mode: ColorMode,
  color: ColorValue,
  auto: ColorMode | null,
): ModeColor {
  const next: ModeColor = { ...c, [mode]: color };
  if (auto && auto !== mode) {
    next[auto] = colorFromHex(deriveVariant(color.hex, auto));
  }
  return next;
}

// Re-derive every color's `mode` value from its default-mode value. Used
// when a mode becomes auto-generated (enabled, default changed, or reset
// to automatic). Overwrites any manual tweaks in `mode` on purpose.
function deriveModeColors(config: WizardConfig, mode: ColorMode): WizardConfig {
  const base = config.colorModes.default;
  if (mode === base) return config;
  const redo = (c: ModeColor): ModeColor => ({
    ...c,
    [mode]: colorFromHex(deriveVariant(c[base].hex, mode)),
  });
  const statusColors = {} as Record<StatusKey, ModeColor>;
  for (const key of STATUS_KEYS) statusColors[key] = redo(config.statusColors[key]);
  return {
    ...config,
    brandColor: redo(config.brandColor),
    statusColors,
    secondaryColors: config.secondaryColors.map((a) => ({ ...a, ...redo(a) })),
    tertiaryColors: config.tertiaryColors.map((a) => ({ ...a, ...redo(a) })),
  };
}

type WizardStore = {
  config: WizardConfig;
  setColorModeEnabled: (mode: ColorMode, enabled: boolean) => void;
  setDefaultMode: (mode: ColorMode) => void;
  // Toggle whether the non-default mode is auto-generated (true) or taken
  // over for manual editing (false).
  setModeAuto: (auto: boolean) => void;
  setBrandColor: (mode: ColorMode, color: ColorValue) => void;
  setStatusColor: (key: StatusKey, mode: ColorMode, color: ColorValue) => void;
  renameStatus: (key: StatusKey, label: string) => void;
  addSecondaryColor: () => void;
  setSecondaryColor: (id: string, mode: ColorMode, color: ColorValue) => void;
  removeSecondaryColor: (id: string) => void;
  addTertiaryColor: () => void;
  setTertiaryColor: (id: string, mode: ColorMode, color: ColorValue) => void;
  removeTertiaryColor: (id: string) => void;
  setNeutralLight: (color: ColorValue) => void;
  setNeutralDark: (color: ColorValue) => void;
  setTypePairing: (pairing: PairingId) => void;
  setTypeBaseSize: (px: number) => void;
  setTypeRatio: (ratio: number) => void;
  setLayout: (patch: Partial<LayoutConfig>) => void;
};

function initialStatusColors(): Record<StatusKey, ModeColor> {
  const out = {} as Record<StatusKey, ModeColor>;
  for (const key of STATUS_KEYS) {
    out[key] = modeColorFrom(DEFAULT_STATUS_COLORS[key]);
  }
  return out;
}

const initialConfig: WizardConfig = {
  // Light only out of the box; the user opts into dark via the checkboxes.
  colorModes: { light: true, dark: false, default: "light", auto: null },
  brandColor: modeColorFrom("#3b82f6"),
  statusColors: initialStatusColors(),
  statusLabels: { ...DEFAULT_STATUS_LABELS },
  secondaryColors: [],
  tertiaryColors: [],
  neutral: {
    // Near-white and near-black grays. Not pure #fff/#000 so the lightest
    // and darkest ramp steps still read as usable surface/text colors.
    light: colorFromHex("#fafafa"),
    dark: colorFromHex("#0a0a0a"),
  },
  // 16px base, major third. A 1.25 ratio is wide enough to give headings
  // real presence without the 4xl step running off a phone screen.
  type: { pairing: "neutral", baseSize: 16, ratio: 1.25 },
  layout: {
    baseUnit: 4,
    density: "default",
    radiusScale: 1,
    elevationStyle: "soft",
    borderWidth: 1,
  },
};

const initWizard: StateCreator<
  WizardStore,
  [["zustand/persist", unknown]],
  []
> = (set) => ({
  config: initialConfig,
  setColorModeEnabled: (mode, enabled) =>
    set((s) => {
      const cm = { ...s.config.colorModes, [mode]: enabled };
      // Never let both modes turn off.
      if (!cm.light && !cm.dark) return s;
      // If the default mode just got disabled, move default to the other.
      if (!cm[cm.default]) cm.default = cm.light ? "light" : "dark";
      const bothOn = cm.light && cm.dark;
      if (!bothOn) {
        cm.auto = null;
        return { config: { ...s.config, colorModes: cm } };
      }
      // Both on: the non-default mode becomes auto-generated and is derived.
      const nonDefault: ColorMode = cm.default === "light" ? "dark" : "light";
      cm.auto = nonDefault;
      return { config: deriveModeColors({ ...s.config, colorModes: cm }, nonDefault) };
    }),
  setDefaultMode: (mode) =>
    set((s) => {
      if (!s.config.colorModes[mode]) return s;
      const cm = { ...s.config.colorModes, default: mode };
      const bothOn = cm.light && cm.dark;
      if (!bothOn) {
        cm.auto = null;
        return { config: { ...s.config, colorModes: cm } };
      }
      // The new non-default mode becomes the auto-generated one.
      const nonDefault: ColorMode = mode === "light" ? "dark" : "light";
      cm.auto = nonDefault;
      return { config: deriveModeColors({ ...s.config, colorModes: cm }, nonDefault) };
    }),
  setModeAuto: (auto) =>
    set((s) => {
      const cm = s.config.colorModes;
      if (!(cm.light && cm.dark)) return s;
      const nonDefault: ColorMode = cm.default === "light" ? "dark" : "light";
      const nextCm = { ...cm, auto: auto ? nonDefault : null };
      if (auto) {
        // Re-derive the non-default mode and lock it under the overlay.
        return { config: deriveModeColors({ ...s.config, colorModes: nextCm }, nonDefault) };
      }
      // Hand the non-default mode to the user as-is for manual editing.
      return { config: { ...s.config, colorModes: nextCm } };
    }),
  setBrandColor: (mode, color) =>
    set((s) => ({
      config: {
        ...s.config,
        brandColor: withSync(s.config.brandColor, mode, color, s.config.colorModes.auto),
      },
    })),
  setStatusColor: (key, mode, color) =>
    set((s) => ({
      config: {
        ...s.config,
        statusColors: {
          ...s.config.statusColors,
          [key]: withSync(s.config.statusColors[key], mode, color, s.config.colorModes.auto),
        },
      },
    })),
  renameStatus: (key, label) =>
    set((s) => ({
      config: {
        ...s.config,
        statusLabels: { ...s.config.statusLabels, [key]: label },
      },
    })),
  addSecondaryColor: () =>
    set((s) =>
      s.config.secondaryColors.length >= MAX_SECONDARY
        ? s
        : {
            config: {
              ...s.config,
              secondaryColors: [
                ...s.config.secondaryColors,
                { id: nextAccentId(), ...modeColorFrom(randomAccentHex(), s.config.colorModes.default) },
              ],
            },
          },
    ),
  setSecondaryColor: (id, mode, color) =>
    set((s) => ({
      config: {
        ...s.config,
        secondaryColors: s.config.secondaryColors.map((a) =>
          a.id === id
            ? { ...a, ...withSync(a, mode, color, s.config.colorModes.auto) }
            : a,
        ),
      },
    })),
  removeSecondaryColor: (id) =>
    set((s) => ({
      config: {
        ...s.config,
        secondaryColors: s.config.secondaryColors.filter((a) => a.id !== id),
      },
    })),
  addTertiaryColor: () =>
    set((s) =>
      s.config.tertiaryColors.length >= MAX_TERTIARY
        ? s
        : {
            config: {
              ...s.config,
              tertiaryColors: [
                ...s.config.tertiaryColors,
                { id: nextAccentId(), ...modeColorFrom(randomAccentHex(), s.config.colorModes.default) },
              ],
            },
          },
    ),
  setTertiaryColor: (id, mode, color) =>
    set((s) => ({
      config: {
        ...s.config,
        tertiaryColors: s.config.tertiaryColors.map((a) =>
          a.id === id
            ? { ...a, ...withSync(a, mode, color, s.config.colorModes.auto) }
            : a,
        ),
      },
    })),
  removeTertiaryColor: (id) =>
    set((s) => ({
      config: {
        ...s.config,
        tertiaryColors: s.config.tertiaryColors.filter((a) => a.id !== id),
      },
    })),
  setNeutralLight: (color) =>
    set((s) => ({
      config: { ...s.config, neutral: { ...s.config.neutral, light: color } },
    })),
  setNeutralDark: (color) =>
    set((s) => ({
      config: { ...s.config, neutral: { ...s.config.neutral, dark: color } },
    })),
  setTypePairing: (pairing) =>
    set((s) => ({ config: { ...s.config, type: { ...s.config.type, pairing } } })),
  setTypeBaseSize: (px) =>
    set((s) => ({
      config: {
        ...s.config,
        // Clamped: below 12 the derived xs step stops being legible, above
        // 20 the top of the scale gets absurd.
        type: { ...s.config.type, baseSize: Math.min(20, Math.max(12, px)) },
      },
    })),
  setTypeRatio: (ratio) =>
    set((s) => ({ config: { ...s.config, type: { ...s.config.type, ratio } } })),
  // One patch action rather than five setters: the layout fields are always
  // edited from the same section, and language presets set several at once.
  setLayout: (patch) =>
    set((s) => ({ config: { ...s.config, layout: { ...s.config.layout, ...patch } } })),
});

// Persisted to localStorage so a refresh keeps the user's selections.
// SSR-safe: the store boots from initialConfig (so the server HTML and the
// first client render match), then WizardShell rehydrates from localStorage
// after mount. `merge` deep-merges the saved config over the defaults, so
// adding new config fields later won't break older saves. Durable saving to
// Firestore happens on Finish (to be wired up later, Phase 4).
export const useWizard = create<WizardStore>()(
  persist(initWizard, {
    name: "dkt-wizard",
    // v4: dropped the framework field and the stepper's stepIndex.
    version: 4,
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,
    partialize: (s) => ({ config: s.config }),
    // Older saves predate the per-mode color model, colorModes.auto, and the
    // framework removal. Reshaping them isn't worth it for local state, so
    // drop them and let fresh defaults take over.
    migrate: (persisted, version) => (version < 4 ? {} : persisted),
    merge: (persisted, current) => {
      const saved = (persisted ?? {}) as { config?: Partial<WizardConfig> };
      return {
        ...current,
        config: { ...current.config, ...(saved.config ?? {}) },
      };
    },
  }),
);
