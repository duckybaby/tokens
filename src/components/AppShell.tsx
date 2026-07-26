"use client";

// The page. Pinned stage on the left, scrolling choices on the right —
// Apple product-page layout.
//
// Replaces the old WizardShell (2026-07-27). Three things changed:
//
//   - The stage is pinned and the *choices* scroll past it, rather than a
//     narrow preview panel tracking scroll position. The stage always shows
//     a real screen, so nothing has to switch as you scroll.
//   - The stage went left. Selections read as controls when they sit on the
//     right of the thing they control.
//   - Mobile drops the stage entirely. A composition at 380px is not a
//     preview of anything, and half a layout is worse than none.
//
// The design-language selector lives inside CompositionFrame, under the
// stage, alongside the pagination — both are viewing controls.

import { useEffect } from "react";
import { useWizard } from "@/lib/wizard/store";
import { CompositionFrame } from "@/components/compositions/CompositionFrame";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepType } from "@/components/wizard/StepType";
import { StepLayout } from "@/components/wizard/StepLayout";
import { ColorsPreview } from "@/components/wizard/ColorsPreview";
import { PreviewModeToggle } from "@/components/wizard/PreviewModeToggle";
import { FontLoader } from "@/components/type/FontLoader";

export function AppShell() {
  // Load saved selections from localStorage after mount. The store uses
  // skipHydration, so this is the one place that rehydrates, keeping the
  // server and first client render on defaults (no hydration mismatch).
  useEffect(() => {
    void useWizard.persist.rehydrate();
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1800px]">
      <FontLoader />

      <div className="lg:flex lg:items-start lg:gap-10 lg:px-10">
        {/* Stage — pinned. Hidden on mobile: a composition at phone width
            is not a preview of anything. */}
        <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[62%] lg:shrink-0 lg:items-center lg:py-6">
          <div className="h-[calc(100dvh-3rem)] w-full">
            <CompositionFrame />
          </div>
        </div>

        {/* Choices — scroll. */}
        <div className="w-full px-6 py-12 sm:px-8 lg:w-[38%] lg:py-24">
          <header className="mb-16 max-w-xl">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Design tokens,
              <br />
              done properly.
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              A colour that passes 4.5:1 on white does not pass on a dark
              surface. So one value per colour is broken. Everything here
              carries a value per mode.
            </p>
          </header>

          <Section
            title="Colour."
            lead="Pick your brand."
            note="Status, neutral and accent colours follow from it. Each keeps a light and a dark value, and the dark one is generated until you take it over."
          >
            <StepBrandColor />
            <div className="mt-10 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <SubLabel>Generated ramps</SubLabel>
                <PreviewModeToggle />
              </div>
              <ColorsPreview />
            </div>
          </Section>

          <Section
            title="Type."
            lead="Choose two families."
            note="Leading and tracking are computed per step. They are properties of size, not constants of the family, and one line-height across a scale is wrong at both ends."
          >
            <StepType />
          </Section>

          <Section
            title="Layout."
            lead="Set the rhythm."
            note="Spacing is dense where components live and sparse where pages breathe. Nested corners stay concentric. Elevation is shadow on light and lightness on dark."
          >
            <StepLayout />
          </Section>
        </div>
      </div>
    </div>
  );
}

// Apple's two-tone section heading: the noun in full contrast, the
// instruction in grey. Reads as a label plus a prompt rather than a
// sentence competing with the body copy.
function Section({
  title,
  lead,
  note,
  children,
}: {
  title: string;
  lead: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-24 scroll-mt-8">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title} <span className="text-muted-foreground">{lead}</span>
      </h2>
      <p className="mt-3 mb-8 max-w-xl text-base leading-relaxed text-muted-foreground">
        {note}
      </p>
      {children}
    </section>
  );
}

function SubLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
      {children}
    </span>
  );
}
