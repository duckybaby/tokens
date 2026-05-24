"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { WIZARD_STEPS } from "@/types/wizard";
import { useWizard } from "@/lib/wizard/store";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepFramework } from "@/components/wizard/StepFramework";
import { FrameworkPreview } from "@/components/wizard/FrameworkPreview";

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

  const step = WIZARD_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === WIZARD_STEPS.length - 1;

  return (
    <div className="mx-auto w-full max-w-[3840px] flex flex-col min-h-screen">
      {/* Top stepper bar */}
      <div className="w-full h-3" style={{ backgroundColor: "#222222" }}>
        <div
          className="h-full transition-all duration-500 ease-out bg-primary"
          style={{ width: `${((stepIndex + 1) / WIZARD_STEPS.length) * 100}%` }}
        />
      </div>

      <div className="flex flex-1">
      {/* Left panel */}
      <div className="flex w-full shrink-0 flex-col lg:w-[65%]">
        <div className="flex flex-1 flex-col px-8 pt-8 pb-6">
          <div className="flex items-center justify-between">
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

          <Separator className="mt-6" />

          <div className="mt-6 flex-1 overflow-y-auto">
            {renderStep(stepIndex)}
          </div>
        </div>
      </div>

      {/* Right panel — grainient background */}
      <div className="hidden lg:flex lg:w-[35%] shrink-0 relative overflow-hidden items-center justify-center p-8">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(145deg, #0D0517 0%, #1A0A2E 25%, #2D1548 55%, #1F0F35 80%, #0D0517 100%)",
          }}
        />
        <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" style={{ mixBlendMode: "overlay" }}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
        <div
          className="relative z-10 w-full max-w-sm flex flex-col rounded-xl overflow-hidden shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div className="px-5 pt-4 pb-3">
            <p className="text-[11px] font-medium uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.45)" }}>
              Preview
            </p>
          </div>
          <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }} />
          <div className="px-5 pt-4 pb-5">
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
    default:
      return <PreviewPlaceholder />;
  }
}
