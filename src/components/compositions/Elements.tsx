"use client";

// Component sheet: buttons, fields, badges, an alert per status, surfaces.
//
// The other two compositions show tokens in context. This one shows the
// inventory — every status role side by side, every button variant, the
// elevation ladder. It is the surface where a bad value is obvious rather
// than merely off.

import { textStyle, type ResolvedSystem } from "@/lib/tokens/resolve";
import { Badge, Button, Field, Row, Stack, Surface } from "./atoms";

const STATUS_COPY: Record<string, string> = {
  success: "Payment received.",
  warning: "Card expires this month.",
  error: "Could not reach the server.",
  info: "A new version is available.",
};

export function Elements({ sys }: { sys: ResolvedSystem }) {
  const s = sys.space;
  return (
    <Stack
      gap={s.xl}
      style={{
        background: sys.color["bg.base"].hex,
        minHeight: "100%",
        padding: s.xl,
        fontFamily: sys.text.body.fontFamily,
        alignContent: "start",
      }}
    >
      <Section sys={sys} title="Buttons">
        <Row gap={s.sm} style={{ flexWrap: "wrap" }}>
          <Button sys={sys}>Primary</Button>
          <Button sys={sys} variant="secondary">
            Secondary
          </Button>
          <Button sys={sys} variant="ghost">
            Ghost
          </Button>
        </Row>
      </Section>

      <Section sys={sys} title="Fields">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: s.md }}>
          <Field sys={sys} label="Workspace" value="northwind" />
          <Field sys={sys} label="Billing email" value="finance@northwind.co" />
        </div>
      </Section>

      <Section sys={sys} title="Status">
        <Stack gap={s.sm}>
          {sys.statuses.map(({ key: tone, label }) => (
            <Row
              key={tone}
              gap={s.sm}
              style={{
                background: sys.color[`${tone}.subtle`].hex,
                borderRadius: sys.radius.lg,
                padding: `${s.sm}px ${s.md}px`,
                border: sys.borderWidth
                  ? `${sys.borderWidth}px solid ${sys.color[`${tone}.default`].hex}`
                  : "none",
              }}
            >
              <span
                style={{
                  width: s.sm,
                  height: s.sm,
                  borderRadius: sys.radius.full,
                  background: sys.color[`${tone}.default`].hex,
                  flexShrink: 0,
                }}
              />
              <span style={textStyle(sys, "bodySmall", sys.color[`${tone}.text`].hex)}>
                {STATUS_COPY[tone]}
              </span>
              <span style={{ marginLeft: "auto" }}>
                <Badge sys={sys} tone={tone}>
                  {label}
                </Badge>
              </span>
            </Row>
          ))}
        </Stack>
      </Section>

      {sys.accents.length > 0 && (
        <Section sys={sys} title="Accents">
          <Row gap={s.sm} style={{ flexWrap: "wrap" }}>
            {sys.accents.map((a) => (
              <Row
                key={a.name}
                gap={s.xs}
                style={{
                  background: sys.color[`${a.name}.subtle`].hex,
                  borderRadius: sys.radius.full,
                  padding: `${s["3xs"]}px ${s.sm}px ${s["3xs"]}px ${s["3xs"]}px`,
                }}
              >
                <span
                  style={{
                    width: s.lg,
                    height: s.lg,
                    borderRadius: sys.radius.full,
                    background: sys.color[`${a.name}.default`].hex,
                  }}
                />
                <span style={textStyle(sys, "caption", sys.color[`${a.name}.text`].hex)}>
                  {a.label}
                </span>
              </Row>
            ))}
          </Row>
        </Section>
      )}

      <Section sys={sys} title="Elevation">
        <Row gap={s.md} style={{ flexWrap: "wrap" }}>
          {sys.elevation.map((e, i) => (
            <Surface
              key={e.id}
              sys={sys}
              level={i}
              radiusKey="lg"
              style={{
                width: 96,
                height: 64,
                display: "grid",
                placeItems: "center",
              }}
            >
              <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>
                {e.id}
              </span>
            </Surface>
          ))}
        </Row>
      </Section>

      <Section sys={sys} title="Text">
        <Stack gap={s["2xs"]}>
          <span style={textStyle(sys, "h3")}>Heading three</span>
          <span style={textStyle(sys, "body", sys.color["text.secondary"].hex)}>
            Body copy sits at the base step, with leading derived from its size
            rather than set once across the scale.
          </span>
          <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>
            Caption and helper text
          </span>
        </Stack>
      </Section>
    </Stack>
  );
}

function Section({
  sys,
  title,
  children,
}: {
  sys: ResolvedSystem;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Stack gap={sys.space.sm}>
      <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>
        {title}
      </span>
      {children}
    </Stack>
  );
}
