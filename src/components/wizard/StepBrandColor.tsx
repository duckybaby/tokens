"use client";

// Colors step, left panel. Input only — every result lives in the right-
// panel ColorsPreview, per UX principle 2 (input left, output right).
//
// Mode controls sit at the top of the content (not the header): two
// checkboxes pick which modes exist, a dropdown picks the default. When
// both modes are on, Light/Dark tabs switch which mode you edit — and that
// drives the preview too (left drives right). The non-default mode is
// generated automatically and shown under an overlay until the user takes
// it over with "Edit manually".
//
// Below that, accordion sections (one open at a time):
//   • Brand     — single picker.
//   • Status    — 4 stacked labeled pickers (success/error/warning/info).
//   • Neutral   — two lightness-only pickers (lightest + darkest gray).
//   • Secondary — 0-3 accent pickers (dashed add, slide-in, remove).
//   • Tertiary  — 0-8 accent pickers. Same UI as Secondary.
//
// A collapsed section shows its colors as small chips next to the title.

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { OklchPicker } from "@/components/color/OklchPicker";
import { ColorModeControls } from "@/components/wizard/ColorModeControls";
import { useWizard } from "@/lib/wizard/store";
import { usePreviewView } from "@/lib/wizard/previewView";
import { useEffectiveMode } from "@/lib/wizard/mode";
import { STATUS_KEYS } from "@/lib/color/status";
import { cn } from "@/lib/utils";
import type { ColorValue } from "@/types";
import type { AccentColor, ColorMode } from "@/types/wizard";

export function StepBrandColor() {
  const modes = useWizard((s) => s.config.colorModes);
  const mode = useEffectiveMode();
  const bothOn = modes.light && modes.dark;
  // The active tab is the auto-generated mode → lock its colors under an
  // overlay. The default tab is always editable.
  const isAutoTab = bothOn && modes.auto === mode;

  return (
    <div className="space-y-6">
      <ColorModeControls />
      {/* Tabs stay mounted and animate their height open/closed via the
          grid-rows trick, so enabling the second mode slides the content
          below down instead of jumping it. */}
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          bothOn ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <ModeTabs />
        </div>
      </div>
      <div className="relative">
        <ColorAccordions disabled={isAutoTab} />
        {isAutoTab && <AutoOverlay defaultMode={modes.default} mode={mode} />}
      </div>
    </div>
  );
}

// The Light / Dark tabs. Switching tabs sets the active mode, which drives
// both the left-panel pickers and the right-panel preview (left drives
// right). Shown only when both modes are enabled.
function ModeTabs() {
  const mode = useEffectiveMode();
  const setActiveMode = usePreviewView((s) => s.setActiveMode);
  const modes = useWizard((s) => s.config.colorModes);

  return (
    <div className="flex items-center gap-1 border-b border-border/60">
      {(["light", "dark"] as ColorMode[]).map((m) => {
        const active = mode === m;
        const isAuto = modes.auto === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => setActiveMode(m)}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm font-medium capitalize transition-colors",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {m}
            {isAuto && (
              <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">
                auto
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Overlay shown over the auto-generated mode's tab. The colors underneath
// are collapsed and non-interactive; this explains why and offers the
// escape hatch to edit them by hand.
function AutoOverlay({
  defaultMode,
  mode,
}: {
  defaultMode: ColorMode;
  mode: ColorMode;
}) {
  const setModeAuto = useWizard((s) => s.setModeAuto);
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/70 backdrop-blur-[2px]">
      <div className="max-w-xs space-y-3 px-6 text-center">
        <p className="text-sm font-medium capitalize">{mode} mode</p>
        <p className="text-sm text-muted-foreground">
          Generated automatically from {defaultMode} mode. It stays in sync
          as you edit {defaultMode} mode.
        </p>
        <button
          type="button"
          onClick={() => setModeAuto(false)}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          Edit manually
        </button>
      </div>
    </div>
  );
}

// The accordion stack. When disabled (auto tab), it is force-collapsed and
// non-interactive so the overlay reads cleanly over closed sections.
function ColorAccordions({ disabled }: { disabled: boolean }) {
  const modes = useWizard((s) => s.config.colorModes);
  const setModeAuto = useWizard((s) => s.setModeAuto);
  const mode = useEffectiveMode();
  const [open, setOpen] = useState("brand");

  // Manual banner: the non-default mode is being edited by hand. Offer a
  // way back to automatic generation.
  const isManualTab =
    modes.light && modes.dark && modes.auto === null && mode !== modes.default;

  return (
    <>
      {isManualTab && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/40 px-3 py-2">
          <span className="text-xs text-muted-foreground">
            Editing {mode} mode by hand.
          </span>
          <button
            type="button"
            onClick={() => setModeAuto(true)}
            className="shrink-0 text-xs font-medium text-primary hover:underline"
          >
            Reset to automatic
          </button>
        </div>
      )}
      <Accordion
        type="single"
        collapsible
        value={disabled ? "" : open}
        onValueChange={setOpen}
        className={cn(disabled && "pointer-events-none select-none opacity-50")}
      >
        <AccordionItem value="brand">
          <AccordionTrigger>
            <span className="flex items-center gap-3">
              Brand color
              <BrandChips />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <BrandSection />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="status">
          <AccordionTrigger>
            <span className="flex items-center gap-3">
              Status colors
              <StatusChips />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <StatusSection />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="neutral">
          <AccordionTrigger>
            <span className="flex items-center gap-3">
              Neutral
              <NeutralChips />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <NeutralSection />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="secondary">
          <AccordionTrigger>
            <span className="flex items-center gap-3">
              Secondary colors
              <OptionalTag>up to 3</OptionalTag>
              <SecondaryChips />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <SecondarySection />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="tertiary">
          <AccordionTrigger>
            <span className="flex items-center gap-3">
              Tertiary colors
              <OptionalTag>up to 8</OptionalTag>
              <TertiaryChips />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <TertiarySection />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}

function BrandSection() {
  const brand = useWizard((s) => s.config.brandColor);
  const setBrandColor = useWizard((s) => s.setBrandColor);
  const mode = useEffectiveMode();

  return (
    <OklchPicker
      value={brand[mode]}
      onChange={(next) => setBrandColor(mode, next)}
    />
  );
}

function StatusSection() {
  const statusColors = useWizard((s) => s.config.statusColors);
  const statusLabels = useWizard((s) => s.config.statusLabels);
  const setStatusColor = useWizard((s) => s.setStatusColor);
  const mode = useEffectiveMode();

  return (
    <div className="space-y-[80px]">
      {STATUS_KEYS.map((key) => (
        <OklchPicker
          key={key}
          label={statusLabels[key]}
          value={statusColors[key][mode]}
          onChange={(next) => setStatusColor(key, mode, next)}
          layout="row"
        />
      ))}
    </div>
  );
}

// Neutral is two endpoints, not an anchor: the user sets the lightest and
// darkest grays and the ramp fills in between (built in ColorsPreview).
// Both pickers are lightness-only with chroma locked to 0, so they stay
// pure gray. The L sliders read as clean black-to-white tracks. Neutral is
// shared across modes, so it is not per-mode like the colors above.
function NeutralSection() {
  const neutral = useWizard((s) => s.config.neutral);
  const setNeutralLight = useWizard((s) => s.setNeutralLight);
  const setNeutralDark = useWizard((s) => s.setNeutralDark);

  return (
    <div className="space-y-[80px]">
      <OklchPicker
        label="Lightest"
        value={neutral.light}
        onChange={setNeutralLight}
        channels={["l"]}
        lockChroma
        layout="row"
      />
      <OklchPicker
        label="Darkest"
        value={neutral.dark}
        onChange={setNeutralDark}
        channels={["l"]}
        lockChroma
        layout="row"
      />
    </div>
  );
}

// Caps for the optional accent colors. Mirror the store guards.
const MAX_SECONDARY = 3;
const MAX_TERTIARY = 8;

// Shared UI for an optional accent list (Secondary and Tertiary). Each
// color is a full inline picker with a remove button; a dashed "add"
// button (sized to a picker) appends a random accent below the list.
// Adding animates the new picker open and slides the dashed button down;
// removing collapses the picker first. Capped at `max`.
function AccentSection({
  colors,
  max,
  onAdd,
  onChange,
  onRemove,
}: {
  colors: AccentColor[];
  max: number;
  onAdd: () => void;
  onChange: (id: string, mode: ColorMode, color: ColorValue) => void;
  onRemove: (id: string) => void;
}) {
  // Id of the accent mid-collapse, so we can play the reverse animation
  // before the store drops it. Only one removal animates at a time.
  const [removingId, setRemovingId] = useState<string | null>(null);
  const mode = useEffectiveMode();

  return (
    <div>
      {colors.map((accent) => {
        const isRemoving = removingId === accent.id;
        return (
          <div
            key={accent.id}
            className={cn(
              "grid grid-rows-[1fr]",
              isRemoving ? "animate-reveal-up" : "animate-reveal-down",
            )}
            onAnimationEnd={() => {
              if (removingId === accent.id) {
                onRemove(accent.id);
                setRemovingId(null);
              }
            }}
          >
            <div className="overflow-hidden">
              <div className="pb-8">
                <OklchPicker
                  value={accent[mode]}
                  onChange={(next) => onChange(accent.id, mode, next)}
                  onRemove={() =>
                    setRemovingId((cur) => (cur === null ? accent.id : cur))
                  }
                  layout="row"
                />
              </div>
            </div>
          </div>
        );
      })}

      {colors.length < max && (
        <button
          type="button"
          onClick={onAdd}
          className="flex h-[82px] w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/25 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
          Click to add a colour
        </button>
      )}
    </div>
  );
}

function SecondarySection() {
  const colors = useWizard((s) => s.config.secondaryColors);
  const addSecondaryColor = useWizard((s) => s.addSecondaryColor);
  const setSecondaryColor = useWizard((s) => s.setSecondaryColor);
  const removeSecondaryColor = useWizard((s) => s.removeSecondaryColor);
  return (
    <AccentSection
      colors={colors}
      max={MAX_SECONDARY}
      onAdd={addSecondaryColor}
      onChange={setSecondaryColor}
      onRemove={removeSecondaryColor}
    />
  );
}

function TertiarySection() {
  const colors = useWizard((s) => s.config.tertiaryColors);
  const addTertiaryColor = useWizard((s) => s.addTertiaryColor);
  const setTertiaryColor = useWizard((s) => s.setTertiaryColor);
  const removeTertiaryColor = useWizard((s) => s.removeTertiaryColor);
  return (
    <AccentSection
      colors={colors}
      max={MAX_TERTIARY}
      onAdd={addTertiaryColor}
      onChange={setTertiaryColor}
      onRemove={removeTertiaryColor}
    />
  );
}

// Small color chips shown next to a section title while the section is
// collapsed. They slide + fade out when the accordion opens (the picker
// below makes them redundant) and back in on close. The transition keys
// off the trigger's data-state via the `group` class on AccordionTrigger.
function HeaderChips({ items }: { items: { key: string; hex: string }[] }) {
  return (
    <span className="flex items-center gap-1.5 transition-all duration-300 group-data-[state=open]:translate-x-2 group-data-[state=open]:opacity-0">
      {items.map((item) => (
        <span
          key={item.key}
          className="h-4 w-4 rounded-[5px] border border-black/10 shadow-2xs dark:border-white/10"
          style={{ backgroundColor: item.hex }}
        />
      ))}
    </span>
  );
}

function BrandChips() {
  const brand = useWizard((s) => s.config.brandColor);
  const mode = useEffectiveMode();
  return <HeaderChips items={[{ key: "brand", hex: brand[mode].hex }]} />;
}

function StatusChips() {
  const statusColors = useWizard((s) => s.config.statusColors);
  const mode = useEffectiveMode();
  return (
    <HeaderChips
      items={STATUS_KEYS.map((key) => ({ key, hex: statusColors[key][mode].hex }))}
    />
  );
}

function NeutralChips() {
  const neutral = useWizard((s) => s.config.neutral);
  return (
    <HeaderChips
      items={[
        { key: "light", hex: neutral.light.hex },
        { key: "dark", hex: neutral.dark.hex },
      ]}
    />
  );
}

function AccentChips({ colors }: { colors: AccentColor[] }) {
  const mode = useEffectiveMode();
  if (colors.length === 0) return null;
  return (
    <HeaderChips
      items={colors.map((accent) => ({ key: accent.id, hex: accent[mode].hex }))}
    />
  );
}

function SecondaryChips() {
  const colors = useWizard((s) => s.config.secondaryColors);
  return <AccentChips colors={colors} />;
}

function TertiaryChips() {
  const colors = useWizard((s) => s.config.tertiaryColors);
  return <AccentChips colors={colors} />;
}

function OptionalTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-normal uppercase tracking-widest text-muted-foreground">
      optional · {children}
    </span>
  );
}
