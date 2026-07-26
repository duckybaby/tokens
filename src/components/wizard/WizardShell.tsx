"use client";

// App shell: one scrolling page on the left, a sticky preview on the right.
//
// Not a stepper. The old 6-step wizard (with a Framework step and Back/Next)
// was removed 2026-07-26 — a naming-convention question up front bought
// nothing, and four dead placeholder steps read as abandoned. Sections are
// anchors on a single page instead, so the preview never leaves the screen
// while you scroll through choices.
//
// Sections land one at a time: Colour is live; Type, Layout, the sample-UI
// design languages, and Export are next.

import { useEffect } from "react";
import { useWizard } from "@/lib/wizard/store";
import { usePreviewView } from "@/lib/wizard/previewView";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepType } from "@/components/wizard/StepType";
import { StepLayout } from "@/components/wizard/StepLayout";
import { ColorsPreview } from "@/components/wizard/ColorsPreview";
import { TypePreview } from "@/components/wizard/TypePreview";
import { PreviewModeToggle } from "@/components/wizard/PreviewModeToggle";
import { Grainient } from "@/components/shared/Grainient";

export function WizardShell() {
  const colorsView = usePreviewView((s) => s.colorsView);
  // Load saved selections from localStorage after mount. The store uses
  // skipHydration, so this is the one place that rehydrates, keeping the
  // server and first client render on defaults (no hydration mismatch).
  useEffect(() => {
    void useWizard.persist.rehydrate();
  }, []);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[3840px] flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1">
        {/* Left: the scrolling page of choices */}
        <div className="flex min-h-0 w-full shrink-0 flex-col lg:w-[65%]">
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-8 pt-8 pb-24">
            <header className="mb-8 max-w-2xl">
              <h1 className="text-3xl font-semibold tracking-tight">
                Colour
              </h1>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                A colour that passes 4.5:1 on white does not pass on a dark
                surface. So one value per colour is broken. Every colour here
                carries a value per mode.
              </p>
            </header>

            <StepBrandColor />

            <section className="mt-16">
              <header className="mb-6 max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-tight">Type</h2>
                <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                  Pick a pairing and a ratio. Leading and tracking are
                  computed per step, because they are properties of size, not
                  constants of the family.
                </p>
              </header>
              <StepType />
            </section>

            <section className="mt-16">
              <header className="mb-6 max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-tight">Layout</h2>
                <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                  Spacing, corners, elevation and borders. Spacing is dense
                  where components live and sparse where pages breathe, and
                  nested corners stay concentric.
                </p>
              </header>
              <StepLayout />
            </section>
          </div>
        </div>

        {/* Right: sticky preview on the animated grainient */}
        <div className="relative hidden shrink-0 items-stretch justify-center overflow-hidden p-8 lg:flex lg:w-[35%]">
          <Grainient
            timeSpeed={1}
            grainAmount={0.08}
            contrast={1.3}
            color1="#1A0A2E"
            color2="#3B1560"
            color3="#08030F"
          />
          <div
            className="relative z-10 flex min-h-0 w-full max-w-sm flex-col overflow-hidden rounded-xl shadow-lg"
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
              <p
                className="text-[11px] font-medium uppercase tracking-widest"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Preview
              </p>
              <PreviewModeToggle />
            </div>
            <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }} />
            <div className="min-h-0 flex-1 overflow-hidden px-5 pt-4 pb-5">
              {colorsView === "type" ? <TypePreview /> : <ColorsPreview />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
