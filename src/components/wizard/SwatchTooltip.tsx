"use client";

// Lightweight hover tooltip for ramp swatches. The preview card is
// overflow-hidden, so the tooltip renders into a portal on document.body
// and is positioned from the hovered element's bounding rect. No deps: a
// full Radix tooltip would sit behind the supply-chain release-age gate
// for days, and this only needs hover-show plus fixed positioning.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  lines: string[];
  hint?: string;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
};

export function SwatchTooltip({
  lines,
  hint,
  children,
  onClick,
  className,
  style,
  title,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  function show() {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ x: r.left + r.width / 2, y: r.top });
  }

  function hide() {
    setPos(null);
  }

  // Hide on scroll/resize so the tooltip never strands mid-air when the
  // ramp list scrolls under the pointer.
  useEffect(() => {
    if (!pos) return;
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [pos]);

  return (
    <button
      ref={ref}
      type="button"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onClick={onClick}
      className={className}
      style={style}
      title={title}
    >
      {children}
      {pos && <TooltipCard x={pos.x} y={pos.y} lines={lines} hint={hint} />}
    </button>
  );
}

function TooltipCard({
  x,
  y,
  lines,
  hint,
}: {
  x: number;
  y: number;
  lines: string[];
  hint?: string;
}) {
  return createPortal(
    <div
      className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-full rounded-md px-2.5 py-1.5 text-[11px] leading-snug shadow-lg"
      style={{
        left: x,
        top: y - 8,
        background: "rgba(20,20,22,0.96)",
        border: "1px solid rgba(255,255,255,0.12)",
        color: "rgba(255,255,255,0.92)",
        maxWidth: 240,
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          className={i === 0 ? "font-medium" : "font-mono"}
          style={i > 0 ? { color: "rgba(255,255,255,0.6)" } : undefined}
        >
          {line}
        </div>
      ))}
      {hint && (
        <div
          className="mt-1 border-t pt-1 text-[10px]"
          style={{
            borderColor: "rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.45)",
          }}
        >
          {hint}
        </div>
      )}
    </div>,
    document.body,
  );
}
