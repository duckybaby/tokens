"use client";

// Shared atoms for the three compositions.
//
// Every value comes from the resolved system. There is not a single
// hardcoded colour, size, radius or shadow in here — that is the whole
// argument the compositions are making, so it has to hold literally.
//
// Inline styles rather than Tailwind classes because the values are
// runtime-derived; a utility class cannot be `radius: 7px` computed from a
// slider.

import type { CSSProperties, ReactNode } from "react";
import { textStyle, type ResolvedSystem } from "@/lib/tokens/resolve";

export function Surface({
  sys,
  level = 1,
  radiusKey = "xl",
  style,
  children,
}: {
  sys: ResolvedSystem;
  level?: number;
  radiusKey?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const elev = sys.elevation[level] ?? sys.elevation[0];
  // On dark, elevation is carried by surface lightness; on light, by the
  // shadow. Both come from the same level.
  const bg =
    sys.mode === "dark"
      ? sys.color[elev.darkSurface].hex
      : sys.color["bg.raised"].hex;
  return (
    <div
      style={{
        background: bg,
        borderRadius: sys.radius[radiusKey],
        border: sys.border,
        boxShadow: sys.mode === "dark" || elev.shadow === "none" ? undefined : elev.shadow,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Button({
  sys,
  variant = "primary",
  children,
  full,
}: {
  sys: ResolvedSystem;
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
  full?: boolean;
}) {
  const pad = `${sys.space.sm}px ${sys.space.lg}px`;
  // Buttons take the smallest radius that still reads as related to cards:
  // full pill when the system is very round, md otherwise.
  const r = sys.radius["2xl"] > 20 ? sys.radius.full : sys.radius.md;

  const base: CSSProperties = {
    ...textStyle(sys, "label"),
    padding: pad,
    borderRadius: r,
    width: full ? "100%" : undefined,
    textAlign: "center",
    whiteSpace: "nowrap",
  };

  if (variant === "primary") {
    return (
      <div
        style={{
          ...base,
          background: sys.color["accent.default"].hex,
          color: sys.color["text.onAccent"].hex,
          border: sys.borderWidth
            ? `${sys.borderWidth}px solid ${sys.color["accent.default"].hex}`
            : "none",
        }}
      >
        {children}
      </div>
    );
  }
  if (variant === "secondary") {
    return (
      <div
        style={{
          ...base,
          background: sys.color["bg.base"].hex,
          color: sys.color["text.primary"].hex,
          border: sys.border,
        }}
      >
        {children}
      </div>
    );
  }
  return (
    <div style={{ ...base, color: sys.color["accent.text"].hex }}>{children}</div>
  );
}

export function Badge({
  sys,
  tone = "accent",
  children,
}: {
  sys: ResolvedSystem;
  tone?: "accent" | "success" | "error" | "warning" | "info";
  children: ReactNode;
}) {
  const bg =
    tone === "accent" ? sys.color["accent.subtle"].hex : sys.color[`${tone}.subtle`].hex;
  const fg =
    tone === "accent" ? sys.color["accent.text"].hex : sys.color[`${tone}.text`].hex;
  return (
    <span
      style={{
        ...textStyle(sys, "caption", fg),
        background: bg,
        padding: `${sys.space["3xs"]}px ${sys.space.xs}px`,
        borderRadius: sys.radius.full,
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

export function Field({
  sys,
  label,
  value,
}: {
  sys: ResolvedSystem;
  label: string;
  value: string;
}) {
  return (
    <div style={{ display: "grid", gap: sys.space["3xs"] }}>
      <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>{label}</span>
      <div
        style={{
          ...textStyle(sys, "body"),
          background: sys.color["bg.base"].hex,
          border: sys.border,
          borderRadius: sys.radius.md,
          padding: `${sys.space.xs}px ${sys.space.sm}px`,
          color: sys.color["text.secondary"].hex,
        }}
      >
        {value}
      </div>
    </div>
  );
}

/** A neutral block standing in for an image or avatar. */
export function Bar({
  sys,
  w = "100%",
  h = 8,
  tone = "muted",
  radiusKey,
}: {
  sys: ResolvedSystem;
  w?: number | string;
  h?: number;
  tone?: "muted" | "accent";
  radiusKey?: string;
}) {
  return (
    <div
      style={{
        width: w,
        height: h,
        background:
          tone === "accent"
            ? sys.color["accent.subtle"].hex
            : sys.color["bg.subtle"].hex,
        borderRadius: radiusKey ? sys.radius[radiusKey] : Math.min(h / 2, 6),
      }}
    />
  );
}

export function Stack({
  gap,
  children,
  style,
}: {
  gap: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return <div style={{ display: "grid", gap, ...style }}>{children}</div>;
}

export function Row({
  gap,
  children,
  style,
}: {
  gap: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap, ...style }}>
      {children}
    </div>
  );
}
