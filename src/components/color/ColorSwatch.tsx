"use client";

// ColorSwatch: the only component that renders a color value.
// Always shows the OKLCH and hex values side by side. Click either to copy.
// Per CLAUDE.md architecture rule 2: every color displayed shows both formats.

import { useState } from "react";
import type { ColorValue } from "@/types";

type Props = {
  color: ColorValue;
  size?: "sm" | "md" | "lg";
  label?: string;
};

export function ColorSwatch({ color, size = "md", label }: Props) {
  const swatchSize =
    size === "sm" ? "h-10 w-10" : size === "lg" ? "h-24 w-24" : "h-16 w-16";

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${swatchSize} rounded-md border border-black/10 shadow-sm dark:border-white/10`}
        style={{ backgroundColor: color.hex }}
        aria-label={label ? `${label}: ${color.hex}` : color.hex}
      />
      <div className="flex flex-col gap-1 text-xs font-mono">
        {label && (
          <span className="text-zinc-500 dark:text-zinc-400 font-sans text-[11px]">
            {label}
          </span>
        )}
        <CopyValue value={color.cssOklch} />
        <CopyValue value={color.hex} />
      </div>
    </div>
  );
}

function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="text-left text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
      title={copied ? "Copied" : "Click to copy"}
    >
      {copied ? "Copied" : value}
    </button>
  );
}
