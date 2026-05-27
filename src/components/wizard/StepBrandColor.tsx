"use client";

// Colors step, left panel. Input only — every result lives in the right-
// panel ColorsPreview, per UX principle 2 (input left, output right).
//
// Four accordion sections, in order:
//   • Brand     — required, open by default. Single picker.
//   • Status    — required, collapsed by default. 4 fixed rows
//                 (success/error/warning/info), each a swatch+popover picker.
//   • Secondary — optional, collapsed. 0-3 accent pickers (next chunk).
//   • Tertiary  — optional, collapsed. 0-8 accent pickers (next chunk).

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ColorPicker } from "@/components/color/ColorPicker";
import { ColorPickerPopover } from "@/components/color/ColorPickerPopover";
import { useWizard } from "@/lib/wizard/store";
import { STATUS_KEYS, type StatusKey } from "@/lib/color/status";
import type { ColorValue } from "@/types";

export function StepBrandColor() {
  return (
    <Accordion type="multiple" defaultValue={["brand"]}>
      <AccordionItem value="brand">
        <AccordionTrigger>Brand color</AccordionTrigger>
        <AccordionContent>
          <BrandSection />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="status">
        <AccordionTrigger>Status colors</AccordionTrigger>
        <AccordionContent>
          <StatusSection />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="secondary">
        <AccordionTrigger>
          <span className="flex items-baseline gap-3">
            Secondary colors
            <OptionalTag>up to 3</OptionalTag>
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <PlaceholderRow message="Coming next: pick up to three accent colors." />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="tertiary">
        <AccordionTrigger>
          <span className="flex items-baseline gap-3">
            Tertiary colors
            <OptionalTag>up to 8</OptionalTag>
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <PlaceholderRow message="Coming next: pick up to eight tertiary colors." />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function BrandSection() {
  const brand = useWizard((s) => s.config.brandColor);
  const setBrandColor = useWizard((s) => s.setBrandColor);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        The main brand color. Buttons, links, and other interactive
        elements use it.
      </p>
      <ColorPicker value={brand} onChange={setBrandColor} />
    </div>
  );
}

function StatusSection() {
  const statusColors = useWizard((s) => s.config.statusColors);
  const statusLabels = useWizard((s) => s.config.statusLabels);
  const setStatusColor = useWizard((s) => s.setStatusColor);

  return (
    <div className="max-w-md space-y-3">
      <p className="text-sm text-muted-foreground">
        Click any swatch to pick. Defaults are Tailwind&apos;s standard set
        and a good starting point.
      </p>
      <div className="space-y-1">
        {STATUS_KEYS.map((key) => (
          <StatusRow
            key={key}
            statusKey={key}
            label={statusLabels[key]}
            color={statusColors[key]}
            onChange={(next) => setStatusColor(key, next)}
          />
        ))}
      </div>
    </div>
  );
}

function StatusRow({
  statusKey,
  label,
  color,
  onChange,
}: {
  statusKey: StatusKey;
  label: string;
  color: ColorValue;
  onChange: (next: ColorValue) => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted/40">
      <ColorPickerPopover
        value={color}
        onChange={onChange}
        trigger={
          <button
            type="button"
            aria-label={`Pick ${statusKey} color`}
            className="h-8 w-8 shrink-0 rounded-md border border-black/10 shadow-2xs ring-offset-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-white/10"
            style={{ backgroundColor: color.hex }}
          />
        }
      />
      <span className="text-sm font-medium">{label}</span>
      <span className="ml-auto font-mono text-[11px] uppercase tabular-nums text-muted-foreground">
        {color.hex}
      </span>
    </div>
  );
}

function OptionalTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-normal uppercase tracking-widest text-muted-foreground">
      optional · {children}
    </span>
  );
}

function PlaceholderRow({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground">{message}</p>;
}
