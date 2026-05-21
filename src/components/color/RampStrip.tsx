"use client";

// RampStrip: visualizes a shade ramp as a horizontal strip of swatches.
// Click any step to copy its hex. Pass `seedStep` to mark where the user's
// chosen color lands in the ramp (typically "500").

import { useState } from "react";
import type { Ramp } from "@/types";

type Props = {
  ramp: Ramp;
  label?: string;
  seedStep?: string;
};

export function RampStrip({ ramp, label, seedStep }: Props) {
  const [copied, setCopied] = useState<string | null>(null);

  const entries = Object.entries(ramp.steps);
  if (entries.length === 0) return null;

  function copy(step: string, hex: string) {
    navigator.clipboard.writeText(hex).then(() => {
      setCopied(step);
      setTimeout(() => setCopied(null), 1200);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
      )}
      <div className="flex overflow-hidden rounded-md border border-black/10 dark:border-white/10">
        {entries.map(([step, hex]) => {
          const isSeed = step === seedStep;
          return (
            <button
              key={step}
              type="button"
              onClick={() => copy(step, hex)}
              className={`flex h-20 flex-1 flex-col items-center justify-end pb-1 text-[10px] font-mono transition-opacity hover:opacity-90 ${
                isSeed
                  ? "ring-2 ring-offset-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-white dark:ring-offset-zinc-950 relative z-10"
                  : ""
              }`}
              style={{
                backgroundColor: hex,
                color: parseInt(step) >= 500 ? "#fff" : "#000",
              }}
              title={`${step} · ${hex}${isSeed ? " (your color)" : ""}`}
            >
              {isSeed && (
                <span className="text-[9px] mb-1 opacity-80">you</span>
              )}
              {copied === step ? "Copied" : step}
            </button>
          );
        })}
      </div>
    </div>
  );
}
