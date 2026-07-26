"use client";

// Marketing homepage: nav, hero, three feature cards, a stat strip.
//
// Exercises the display end of the type scale and the largest spacing
// steps — the parts a dashboard never touches. If the ratio is too wide or
// the top of the scale is wrong, it shows here first.

import { textStyle, type ResolvedSystem } from "@/lib/tokens/resolve";
import { Badge, Bar, Button, Row, Stack, Surface } from "./atoms";

export function Homepage({ sys }: { sys: ResolvedSystem }) {
  const s = sys.space;
  return (
    <div
      style={{
        background: sys.color["bg.base"].hex,
        minHeight: "100%",
        fontFamily: sys.text.body.fontFamily,
      }}
    >
      {/* Nav */}
      <Row
        gap={s.lg}
        style={{
          padding: `${s.md}px ${s.xl}px`,
          borderBottom: sys.border,
        }}
      >
        <span style={textStyle(sys, "h4")}>Northwind</span>
        <Row gap={s.md} style={{ marginLeft: "auto" }}>
          <span style={textStyle(sys, "bodySmall", sys.color["text.secondary"].hex)}>
            Product
          </span>
          <span style={textStyle(sys, "bodySmall", sys.color["text.secondary"].hex)}>
            Pricing
          </span>
          <Button sys={sys}>Get started</Button>
        </Row>
      </Row>

      {/* Hero */}
      <Stack
        gap={s.lg}
        style={{ padding: `${s["4xl"]}px ${s.xl}px ${s["3xl"]}px`, maxWidth: 620 }}
      >
        <Badge sys={sys}>New · Version 3</Badge>
        <h1 style={textStyle(sys, "h1")}>
          Ship a design system, not a colour palette.
        </h1>
        <p style={textStyle(sys, "bodyLarge", sys.color["text.secondary"].hex)}>
          Every value carries a light and a dark variant, checked against the
          surface it actually sits on.
        </p>
        <Row gap={s.sm}>
          <Button sys={sys}>Start building</Button>
          <Button sys={sys} variant="secondary">
            Read the thinking
          </Button>
        </Row>
      </Stack>

      {/* Features */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: s.lg,
          padding: `0 ${s.xl}px ${s["3xl"]}px`,
        }}
      >
        {[
          ["Per-mode values", "A hex that passes on white rarely passes on near-black."],
          ["Solved contrast", "Text steps are walked until they clear AA, not guessed."],
          ["Concentric corners", "Inner radius follows the outer one, minus the gap."],
        ].map(([title, body]) => (
          <Surface key={title} sys={sys} level={1} style={{ padding: s.lg }}>
            <Stack gap={s.sm}>
              <Bar sys={sys} w={s["2xl"]} h={s["2xl"]} tone="accent" radiusKey="md" />
              <span style={textStyle(sys, "h4")}>{title}</span>
              <span style={textStyle(sys, "bodySmall", sys.color["text.secondary"].hex)}>
                {body}
              </span>
            </Stack>
          </Surface>
        ))}
      </div>

      {/* Stat strip */}
      <Row
        gap={s["3xl"]}
        style={{
          padding: `${s.xl}px`,
          background: sys.color["bg.subtle"].hex,
          borderTop: sys.border,
        }}
      >
        {[
          ["29", "semantic roles"],
          ["2", "modes, always"],
          ["4.5:1", "minimum, enforced"],
        ].map(([n, label]) => (
          <Stack key={label} gap={s["3xs"]}>
            <span style={textStyle(sys, "h2", sys.color["accent.text"].hex)}>{n}</span>
            <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>
              {label}
            </span>
          </Stack>
        ))}
      </Row>
    </div>
  );
}
