"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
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
    <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
      Preview updates as you configure.
    </div>
  );
}

export function WizardShell() {
  const stepIndex = useWizard((s) => s.stepIndex);
  const next = useWizard((s) => s.next);
  const back = useWizard((s) => s.back);

  const step = WIZARD_STEPS[stepIndex];
  const progress = ((stepIndex + 1) / WIZARD_STEPS.length) * 100;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === WIZARD_STEPS.length - 1;

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="flex w-full flex-col lg:w-[65%]">
        <div className="flex flex-1 flex-col px-8 pt-8 pb-0">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Step {stepIndex + 1} of {WIZARD_STEPS.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={back}
                disabled={isFirst}
                aria-label="Previous step"
              >
                <ChevronLeft />
                Back
              </Button>
              <Button size="sm" onClick={next} disabled={isLast}>
                {isLast ? "Export" : "Next"}
                {!isLast && <ChevronRight />}
              </Button>
              <ThemeToggle />
            </div>
          </div>

          <div className="mt-3">
            <Progress value={progress} />
          </div>

          <Separator className="mt-6" />

          <div className="mt-6 space-y-1">
            <h1 className="text-3xl font-semibold tracking-tight">
              {step.title}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              {step.description}
            </p>
          </div>

          <div className="mt-8 flex-1 overflow-y-auto pb-6">
            {renderStep(stepIndex)}
          </div>
        </div>

      </div>

      {/* Right panel */}
      <div className="hidden lg:flex lg:w-[35%] flex-col pt-8 pr-8 pb-8">
        {/* Spacer to align "Preview" with "Framework" on the left.
            Left has: step counter (~28px) + mt-3 (12px) + progress (~6px) +
            mt-6 (24px) + separator (1px) + mt-6 (24px) ≈ 95px */}
        <div className="h-[95px] shrink-0" />

        <div
          className="flex-1 flex flex-col rounded-xl bg-card overflow-hidden shadow-sm"
          style={{ border: "1px solid var(--border)" }}
        >
          <div className="px-5 pt-5 pb-3">
            <h2 className="text-lg font-semibold tracking-tight">
              Preview
            </h2>
          </div>

          <Separator />

          <div className="flex-1 px-5 pt-4 pb-5 overflow-y-auto">
            {renderPreview(stepIndex)}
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
