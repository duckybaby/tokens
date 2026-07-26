"use client";

// App shell: one scrolling page on the left, a sticky preview on the right.
//
// Not a stepper. The old 6-step wizard (Framework step, Back/Next, four
// dead placeholders) was removed 2026-07-26. Sections are anchors on a
// single page instead, and the preview never leaves the screen.
//
// The preview follows the page rather than having its own navigation: an
// IntersectionObserver marks whichever section is under the reader, and the
// right panel switches to match. Two navigations for one document would be
// one too many.

import { useEffect, useRef } from "react";
import { useWizard } from "@/lib/wizard/store";
import { usePreviewView, type SectionId } from "@/lib/wizard/previewView";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepType } from "@/components/wizard/StepType";
import { StepLayout } from "@/components/wizard/StepLayout";
import { StepLanguage } from "@/components/wizard/StepLanguage";
import { ColorsPreview } from "@/components/wizard/ColorsPreview";
import { TypePreview } from "@/components/wizard/TypePreview";
import { LayoutPreview } from "@/components/wizard/LayoutPreview";
import { PreviewModeToggle } from "@/components/wizard/PreviewModeToggle";
import { FontLoader } from "@/components/type/FontLoader";
import { Grainient } from "@/components/shared/Grainient";
import { cn } from "@/lib/utils";

type Section = {
  id: SectionId;
  title: string;
  blurb: string;
  Body: () => React.ReactElement;
};

const SECTIONS: Section[] = [
  {
    id: "colors",
    title: "Colour",
    blurb:
      "A colour that passes 4.5:1 on white does not pass on a dark surface. So one value per colour is broken. Every colour here carries a value per mode.",
    Body: StepBrandColor,
  },
  {
    id: "type",
    title: "Type",
    blurb:
      "Pick the families and a ratio. Leading and tracking are computed per step, because they are properties of size, not constants of the family.",
    Body: StepType,
  },
  {
    id: "layout",
    title: "Layout",
    blurb:
      "Spacing is dense where components live and sparse where pages breathe. Nested corners stay concentric. Elevation is shadow on light and lightness on dark.",
    Body: StepLayout,
  },
  {
    id: "language",
    title: "Language",
    blurb:
      "Four presets of the same tokens. Same components, same markup — only the values underneath change. If a language needed its own markup the tokens would not really be driving anything.",
    Body: StepLanguage,
  },
];

export function WizardShell() {
  const activeSection = usePreviewView((s) => s.activeSection);
  const setActiveSection = usePreviewView((s) => s.setActiveSection);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load saved selections from localStorage after mount. The store uses
  // skipHydration, so this is the one place that rehydrates, keeping the
  // server and first client render on defaults (no hydration mismatch).
  useEffect(() => {
    void useWizard.persist.rehydrate();
  }, []);

  // Scroll-spy. rootMargin pulls the trigger line to the upper third of the
  // panel so a section becomes "active" as it settles into reading
  // position, not when its last pixel leaves the bottom.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveSection(visible.target.id as SectionId);
      },
      { root, rootMargin: "-10% 0px -60% 0px", threshold: 0 },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [setActiveSection]);

  function jumpTo(id: SectionId) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[3840px] flex-col overflow-hidden">
      <FontLoader />
      <div className="flex min-h-0 flex-1">
        {/* Left: the scrolling page of choices */}
        <div className="flex min-h-0 w-full shrink-0 flex-col lg:w-[65%]">
          {/* Section rail. Doubles as progress: where am I, what is left. */}
          <nav className="flex shrink-0 items-center gap-1 border-b border-border/60 px-8 py-3">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpTo(s.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                  activeSection === s.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.title}
              </button>
            ))}
          </nav>

          <div
            ref={scrollRef}
            className="scroll-thin min-h-0 flex-1 overflow-y-auto px-8 pt-8 pb-32"
          >
            {SECTIONS.map(({ id, title, blurb, Body }) => (
              <section key={id} id={id} className="scroll-mt-8 pb-20">
                <header className="mb-6 max-w-2xl">
                  <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
                  <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                    {blurb}
                  </p>
                </header>
                <Body />
              </section>
            ))}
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
                {SECTIONS.find((s) => s.id === activeSection)?.title ?? "Preview"}
              </p>
              {activeSection === "colors" && <PreviewModeToggle />}
            </div>
            <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }} />
            <div className="min-h-0 flex-1 overflow-hidden px-5 pt-4 pb-5">
              {activeSection === "type" && <TypePreview />}
              {/* Language is type + layout, so it borrows the layout
                  specimen until the compositions land. */}
              {(activeSection === "layout" || activeSection === "language") && (
                <LayoutPreview />
              )}
              {activeSection === "colors" && <ColorsPreview />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
