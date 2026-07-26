"use client";

// The page. Pinned stage on the left, scrolling choices on the right —
// Apple product-page layout.
//
//   80% stage · 5vw gutter · 20% choices, inside 5vh of padding.
//
// The stage is pinned and the choices scroll past it, so the screen is
// always visible while you change what is on it. Selections sit to the
// right of the thing they control, which is what makes them read as
// controls rather than content.
//
// Mobile drops the stage entirely. A composition at 380px is not a preview
// of anything, and half a layout is worse than none.
//
// The style selector and pagination live inside the stage container, not
// here: they are viewing controls, so they belong with what they view.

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
    <div className="min-h-dvh p-[5vh]">
      <FontLoader />

      <div className="lg:flex lg:items-start lg:gap-[5vw]">
        {/* Stage — pinned, 80%. Hidden on mobile. */}
        <div
          className="hidden lg:sticky lg:block lg:shrink-0"
          style={{ flex: "8 1 0", top: "5vh", height: "90vh" }}
        >
          <CompositionFrame />
        </div>

        {/* Choices — scroll, 20%. */}
        <div style={{ flex: "2 1 0" }} className="w-full min-w-0">
          <header className="mb-16">
            <h1 className="text-3xl font-semibold tracking-tight">
              Design tokens, done properly.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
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
    <section className="mb-20">
      <h2 className="text-2xl font-semibold tracking-tight">
        {title} <span className="text-muted-foreground">{lead}</span>
      </h2>
      <p className="mt-2 mb-8 text-sm leading-relaxed text-muted-foreground">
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
