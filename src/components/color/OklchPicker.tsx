"use client";

// OKLCH color picker. Three gradient-track sliders — Hue, Chroma,
// Lightness, each tagged with its initial (H/C/L) — plus a result bar
// (swatch + editable hex + copy). The hex field is the only text input:
// no per-channel number boxes, no gamut charts, no alpha, no RGB, no P3.
//
// Works in OKLCH internally but the app model stays { hex }: the picker
// converts on the way out, gamut-mapping anything outside sRGB. Internal
// oklch state syncs from value.hex only on external change (typed hex /
// app-driven) so the picker's own edits don't round-trip-nudge the
// sliders.

import { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import type { ColorValue } from "@/types";
import { colorFromHex } from "@/lib/color/value";
import {
  CHANNEL_RANGE,
  channelGradient,
  hexToOklch,
  oklchToHex,
  type Oklch3,
  type OklchChannel,
} from "@/lib/color/oklch";
import { OklchSlider } from "./OklchSlider";
import { cn } from "@/lib/utils";

type Props = {
  value: ColorValue;
  onChange: (next: ColorValue) => void;
  /** "row" lays the three sliders side by side (inline brand picker).
   *  "stack" stacks them vertically (narrow popover picker). */
  layout?: "row" | "stack";
  /** Optional title rendered inline at the start of the result bar. The
   *  status pickers pass it so the color name shares the swatch/hex row. */
  label?: string;
  /** When set, a remove (×) button shows at the end of the result bar.
   *  Used by the optional secondary/tertiary pickers. */
  onRemove?: () => void;
  /** Which channels to expose as sliders, in H/C/L order. Defaults to all
   *  three. The neutral picker passes ["l"] for a lightness-only control. */
  channels?: OklchChannel[];
  /** Force chroma to 0 on every edit so the output is a pure gray. Used by
   *  the neutral picker, where only lightness is meaningful. */
  lockChroma?: boolean;
};

type PanelConfig = {
  /** Single-letter tag shown beside the slider (H/C/L). */
  short: string;
  /** Full channel name, used for the slider's aria-label. */
  label: string;
  channel: OklchChannel;
  step: number;
};

const PANELS: PanelConfig[] = [
  { short: "H", label: "Hue", channel: "h", step: 0.1 },
  { short: "C", label: "Chroma", channel: "c", step: 0.001 },
  { short: "L", label: "Lightness", channel: "l", step: 0.001 },
];

// Static column classes per visible-slider count, so Tailwind keeps them.
const ROW_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
};

export function OklchPicker({
  value,
  onChange,
  layout = "row",
  label,
  onRemove,
  channels,
  lockChroma = false,
}: Props) {
  const [oklch, setOklch] = useState<Oklch3>(() => hexToOklch(value.hex));
  const [lastHex, setLastHex] = useState(value.hex);

  if (value.hex !== lastHex) {
    setLastHex(value.hex);
    setOklch(hexToOklch(value.hex));
  }

  function setChannel(channel: OklchChannel, v: number) {
    const next = { ...oklch, [channel]: v };
    if (lockChroma) next.c = 0;
    setOklch(next);
    const hex = oklchToHex(next);
    setLastHex(hex); // mark our own edit so the sync guard skips it
    onChange(colorFromHex(hex));
  }

  // Panels to show. Default to all three; neutral passes ["l"]. lockChroma
  // also zeroes the gradient base so the lightness track reads as a clean
  // black-to-white gray, not a tinted sweep.
  const visiblePanels = channels
    ? PANELS.filter((p) => channels.includes(p.channel))
    : PANELS;
  const gradientBase = lockChroma ? { ...oklch, c: 0 } : oklch;

  function commitHex(raw: string) {
    const cleaned = raw.startsWith("#") ? raw.slice(1) : raw;
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return;
    onChange(colorFromHex(`#${cleaned}`));
  }

  const hex = oklchToHex(oklch);

  return (
    <div className="w-full space-y-3">
      {/* Result bar: optional label, a wide swatch, and a compact hex
          field. items-stretch sizes the swatch to the hex field's height
          instead of letting it be taller. */}
      <div className="flex items-stretch gap-2">
        {label && (
          <span className="w-24 shrink-0 self-center text-sm font-semibold">
            {label}
          </span>
        )}
        <div
          className="flex-1 rounded-md border border-black/10 shadow-2xs dark:border-white/10"
          style={{ backgroundColor: hex }}
          aria-label={`Selected color ${hex}`}
        />
        <HexField hex={hex} onCommit={commitHex} />
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove color"
            className="flex w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Sliders. Compact: a short channel letter (H/C/L) sits inline to
          the left of each gradient track. No numeric inputs — the hex
          field above is the precise control. */}
      <div
        className={cn(
          layout === "row" ? cn("grid gap-4", ROW_COLS[visiblePanels.length]) : "space-y-3",
        )}
      >
        {visiblePanels.map((p) => {
          const [min, max] = CHANNEL_RANGE[p.channel];
          return (
            <div key={p.channel} className="flex items-center gap-2.5">
              <span className="w-3 shrink-0 text-xs font-medium text-muted-foreground">
                {p.short}
              </span>
              <div className="min-w-0 flex-1">
                <OklchSlider
                  value={oklch[p.channel]}
                  min={min}
                  max={max}
                  step={p.step}
                  gradient={channelGradient(p.channel, gradientBase)}
                  onValueChange={(v) => setChannel(p.channel, v)}
                  ariaLabel={p.label}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Editable hex field with a copy button. Typing a valid 6-digit hex
// commits (drives the sliders backward via the parent). Copy writes the
// current hex to the clipboard.
function HexField({
  hex,
  onCommit,
}: {
  hex: string;
  onCommit: (raw: string) => void;
}) {
  const [draft, setDraft] = useState(hex);
  const [last, setLast] = useState(hex);
  const [copied, setCopied] = useState(false);

  if (hex !== last) {
    setLast(hex);
    setDraft(hex);
  }

  function handle(raw: string) {
    setDraft(raw);
    const cleaned = raw.startsWith("#") ? raw.slice(1) : raw;
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) onCommit(`#${cleaned}`);
  }

  function copy() {
    navigator.clipboard.writeText(hex.toUpperCase()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  }

  const displayed = draft.startsWith("#") ? draft.slice(1) : draft;

  return (
    <div className="flex shrink-0 items-center gap-1.5 rounded-md border border-input bg-background pl-2 focus-within:border-primary">
      <span className="font-mono text-sm text-muted-foreground">#</span>
      <input
        type="text"
        value={displayed}
        maxLength={6}
        spellCheck={false}
        autoCapitalize="none"
        onChange={(e) => handle(e.target.value)}
        className="w-[7ch] bg-transparent py-1.5 font-mono text-sm uppercase tracking-wider outline-none"
      />
      <button
        type="button"
        onClick={copy}
        title={copied ? "Copied" : "Copy hex"}
        aria-label="Copy hex"
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground",
          copied && "text-primary",
        )}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
