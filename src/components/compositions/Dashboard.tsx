"use client";

// Product dashboard: sidebar, stat cards, a table with status pills.
//
// The densest surface of the three, and the one that exercises the most
// tokens at once — every status role, the small end of the type scale, the
// tight end of the spacing scale, borders doing real work separating rows.
// If a language is going to fall apart, it falls apart here.

import { textStyle, type ResolvedSystem } from "@/lib/tokens/resolve";
import { Badge, Bar, Button, Row, Stack, Surface } from "./atoms";

const ROWS: { name: string; plan: string; tone: "success" | "warning" | "error" | "info"; state: string }[] = [
  { name: "Aurora Labs", plan: "Scale", tone: "success", state: "Active" },
  { name: "Bright Foundry", plan: "Team", tone: "warning", state: "Past due" },
  { name: "Cobalt Works", plan: "Team", tone: "error", state: "Failed" },
  { name: "Dune Systems", plan: "Starter", tone: "info", state: "Trialling" },
];

export function Dashboard({ sys }: { sys: ResolvedSystem }) {
  const s = sys.space;
  return (
    <div
      style={{
        background: sys.color["bg.base"].hex,
        minHeight: "100%",
        display: "grid",
        gridTemplateColumns: "180px 1fr",
        fontFamily: sys.text.body.fontFamily,
      }}
    >
      {/* Sidebar */}
      <Stack
        gap={s.xs}
        style={{
          padding: s.md,
          borderRight: sys.border,
          background: sys.color["bg.subtle"].hex,
          alignContent: "start",
        }}
      >
        <span style={{ ...textStyle(sys, "label"), padding: `${s.xs}px ${s.sm}px` }}>
          Northwind
        </span>
        {["Overview", "Customers", "Billing", "Settings"].map((item, i) => (
          <div
            key={item}
            style={{
              ...textStyle(
                sys,
                "bodySmall",
                i === 0 ? sys.color["accent.text"].hex : sys.color["text.secondary"].hex,
              ),
              padding: `${s.xs}px ${s.sm}px`,
              borderRadius: sys.radius.md,
              background: i === 0 ? sys.color["accent.subtle"].hex : undefined,
            }}
          >
            {item}
          </div>
        ))}
      </Stack>

      {/* Main */}
      <Stack gap={s.lg} style={{ padding: s.lg, alignContent: "start" }}>
        <Row gap={s.md}>
          <Stack gap={s["3xs"]}>
            <span style={textStyle(sys, "h3")}>Overview</span>
            <span style={textStyle(sys, "bodySmall", sys.color["text.muted"].hex)}>
              Last 30 days
            </span>
          </Stack>
          <div style={{ marginLeft: "auto" }}>
            <Button sys={sys}>Invite</Button>
          </div>
        </Row>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: s.md }}>
          {[
            ["Revenue", "£48,120", "success", "+12%"],
            ["Active", "1,284", "info", "+3%"],
            ["Churn", "2.1%", "warning", "+0.4%"],
          ].map(([label, value, tone, delta]) => (
            <Surface key={label} sys={sys} level={1} radiusKey="lg" style={{ padding: s.md }}>
              <Stack gap={s["2xs"]}>
                <span style={textStyle(sys, "caption", sys.color["text.muted"].hex)}>
                  {label}
                </span>
                <span style={textStyle(sys, "h3")}>{value}</span>
                <Badge sys={sys} tone={tone as "success"}>
                  {delta}
                </Badge>
              </Stack>
            </Surface>
          ))}
        </div>

        {/* Table */}
        <Surface sys={sys} level={1} radiusKey="lg" style={{ overflow: "hidden" }}>
          <Row
            gap={s.md}
            style={{
              padding: `${s.sm}px ${s.md}px`,
              borderBottom: sys.border,
              background: sys.color["bg.subtle"].hex,
            }}
          >
            {["Account", "Plan", "Status"].map((h, i) => (
              <span
                key={h}
                style={{
                  ...textStyle(sys, "caption", sys.color["text.muted"].hex),
                  flex: i === 0 ? 2 : 1,
                }}
              >
                {h}
              </span>
            ))}
          </Row>
          {ROWS.map((r, i) => (
            <Row
              key={r.name}
              gap={s.md}
              style={{
                padding: `${s.sm}px ${s.md}px`,
                borderBottom: i === ROWS.length - 1 ? undefined : sys.border,
              }}
            >
              <Row gap={s.sm} style={{ flex: 2 }}>
                <Bar sys={sys} w={s.lg} h={s.lg} tone="accent" radiusKey="full" />
                <span style={textStyle(sys, "bodySmall")}>{r.name}</span>
              </Row>
              <span
                style={{
                  ...textStyle(sys, "bodySmall", sys.color["text.secondary"].hex),
                  flex: 1,
                }}
              >
                {r.plan}
              </span>
              <span style={{ flex: 1 }}>
                <Badge sys={sys} tone={r.tone}>
                  {r.state}
                </Badge>
              </span>
            </Row>
          ))}
        </Surface>
      </Stack>
    </div>
  );
}
