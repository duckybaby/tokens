"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { WIZARD_STEPS } from "@/types/wizard";
import { useWizard } from "@/lib/wizard/store";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepFramework } from "@/components/wizard/StepFramework";
import { FrameworkPreview } from "@/components/wizard/FrameworkPreview";
import { ColorsPreview } from "@/components/wizard/ColorsPreview";
import { PreviewModeToggle } from "@/components/wizard/PreviewModeToggle";
import { Grainient } from "@/components/shared/Grainient";

function StepPlaceholder({ title }: { title: string }) {
  return (
    <div className="rounded-lg border border-dashed p-12 text-center">
      <p className="text-sm text-muted-foreground">
        {title} coming soon.
      </p>
    </div>
  );
}

function PreviewPlaceholder() {
  return (
    <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
      Preview updates as you configure.
    </div>
  );
}

export function WizardShell() {
  const stepIndex = useWizard((s) => s.stepIndex);
  const next = useWizard((s) => s.next);
  const back = useWizard((s) => s.back);

  // Load saved selections from localStorage after mount. The store uses
  // skipHydration, so this is the one place that rehydrates, keeping the
  // server and first client render on defaults (no hydration mismatch).
  useEffect(() => {
    void useWizard.persist.rehydrate();
  }, []);

  const step = WIZARD_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === WIZARD_STEPS.length - 1;

  return (
    <div className="mx-auto w-full max-w-[3840px] flex flex-col h-dvh overflow-hidden">
      <div className="flex flex-1 min-h-0">
      {/* Left panel */}
      <div className="flex w-full shrink-0 flex-col min-h-0 lg:w-[65%]">
        <div className="flex flex-1 flex-col min-h-0 pt-8 pb-6">
          <div className="flex items-center justify-between px-8">
            <div className="space-y-1">
              <div className="flex items-baseline gap-3">
                <h1 className="text-3xl font-semibold tracking-tight">
                  {step.title}
                </h1>
                <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                  {stepIndex + 1} / {WIZARD_STEPS.length}
                </span>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {!isFirst && (
                <Button
                  variant="ghost"
                  onClick={back}
                  aria-label="Previous step"
                >
                  <ChevronLeft />
                  Back
                </Button>
              )}
              <Button onClick={next} disabled={isLast}>
                {isLast ? "Export" : "Next"}
                {!isLast && <ChevronRight />}
              </Button>
            </div>
          </div>

          <div className="mt-6 px-8">
            <Separator />
          </div>

          <div className="mt-6 flex-1 overflow-y-auto px-8 pb-12 scroll-thin">
            {renderStep(stepIndex)}
          </div>
        </div>
      </div>

      {/* Right panel — animated grainient background. The card stretches to
          fill the panel height so the Colors preview can flex up to 16
          ramps into the available space without scrolling. */}
      <div className="hidden lg:flex lg:w-[35%] shrink-0 relative overflow-hidden items-stretch justify-center p-8">
        <Grainient
          timeSpeed={1}
          grainAmount={0.08}
          contrast={1.3}
          color1="#1A0A2E"
          color2="#3B1560"
          color3="#08030F"
        />
        <div
          className="relative z-10 w-full max-w-sm flex flex-col min-h-0 rounded-xl overflow-hidden shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
            <p className="text-[11px] font-medium uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.45)" }}>
              Preview
            </p>
            {step.id === "colors" && <PreviewModeToggle />}
          </div>
          <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }} />
          <div className="min-h-0 flex-1 overflow-hidden px-5 pt-4 pb-5">
            {renderPreview(stepIndex)}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

function renderStep(stepIndex: number) {
  const step = WIZARD_STEPS[stepIndex];
  switch (step.id) {
    case "framework":
      return <StepFramework />;
    case "colors":
      return <StepBrandColor />;
    default:
      return <StepPlaceholder title={step.title} />;
  }
}

function renderPreview(stepIndex: number) {
  const step = WIZARD_STEPS[stepIndex];
  switch (step.id) {
    case "framework":
      return <FrameworkPreview />;
    case "colors":
      return <ColorsPreview />;
    default:
      return <PreviewPlaceholder />;
  }
}
