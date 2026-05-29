"use client";

// Colors step, left panel. Input only — every result lives in the right-
// panel ColorsPreview, per UX principle 2 (input left, output right).
//
// Four accordion sections (only one open at a time), in order:
//   • Brand     — required, open by default. Single picker.
//   • Status    — required, collapsed by default. 4 stacked rows
//                 (success/error/warning/info): each row is a labeled inline
//                 OklchPicker (row layout), like the brand picker.
//   • Secondary — optional, collapsed. 0-3 accent pickers. A dashed "add"
//                 button (picker height) appends a random accent that
//                 slides in; each picker carries a remove button.
//   • Tertiary  — optional, collapsed. 0-8 accent pickers. Same UI as
//                 Secondary, capped at 8.
//
// A collapsed section shows its colors as small chips next to the title.
// The chips fade out as the section opens and fade back in when it closes.

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { OklchPicker } from "@/components/color/OklchPicker";
import { useWizard } from "@/lib/wizard/store";
import { STATUS_KEYS } from "@/lib/color/status";
import { cn } from "@/lib/utils";
import type { ColorValue } from "@/types";
import type { AccentColor } from "@/types/wizard";

export function StepBrandColor() {
  return (
    <Accordion type="single" collapsible defaultValue="brand">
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
  );
}

function BrandSection() {
  const brand = useWizard((s) => s.config.brandColor);
  const setBrandColor = useWizard((s) => s.setBrandColor);

  return <OklchPicker value={brand} onChange={setBrandColor} />;
}

function StatusSection() {
  const statusColors = useWizard((s) => s.config.statusColors);
  const statusLabels = useWizard((s) => s.config.statusLabels);
  const setStatusColor = useWizard((s) => s.setStatusColor);

  return (
    <div className="space-y-[80px]">
      {STATUS_KEYS.map((key) => (
        <OklchPicker
          key={key}
          label={statusLabels[key]}
          value={statusColors[key]}
          onChange={(next) => setStatusColor(key, next)}
          layout="row"
        />
      ))}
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
  onChange: (id: string, color: ColorValue) => void;
  onRemove: (id: string) => void;
}) {
  // Id of the accent mid-collapse, so we can play the reverse animation
  // before the store drops it. Only one removal animates at a time.
  const [removingId, setRemovingId] = useState<string | null>(null);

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
                  value={{ hex: accent.hex }}
                  onChange={(next) => onChange(accent.id, next)}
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
// collapsed. They fade out when the accordion opens (the picker below
// makes them redundant) and fade back in on close. The fade keys off the
// trigger's data-state via the `group` class on AccordionTrigger.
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
  return <HeaderChips items={[{ key: "brand", hex: brand.hex }]} />;
}

function StatusChips() {
  const statusColors = useWizard((s) => s.config.statusColors);
  return (
    <HeaderChips
      items={STATUS_KEYS.map((key) => ({ key, hex: statusColors[key].hex }))}
    />
  );
}

function AccentChips({ colors }: { colors: AccentColor[] }) {
  if (colors.length === 0) return null;
  return (
    <HeaderChips
      items={colors.map((accent) => ({ key: accent.id, hex: accent.hex }))}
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
