"use client";

// Wizard shell. Renders the stepper, the current step component, and the
// next/back navigation. Step content is supplied by individual step files
// (StepBrandColor, StepStatusColors, etc.) registered in the steps array.

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { WIZARD_STEPS } from "@/types/wizard";
import { useWizard } from "@/lib/wizard/store";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";

// Placeholder for unimplemented steps. Replaced as each step lands.
function StepPlaceholder({ title }: { title: string }) {
  return (
    <div className="rounded-lg border border-dashed p-12 text-center">
      <p className="text-sm text-muted-foreground">
        {title} coming soon. This step lands in a future commit.
      </p>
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
    <div className="mx-auto max-w-3xl p-6 flex flex-col gap-8 min-h-screen">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">
            tokens.shankar.design
          </h1>
          <p className="text-xs text-muted-foreground">
            Step {stepIndex + 1} of {WIZARD_STEPS.length}
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="space-y-2">
        <Progress value={progress} />
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">{step.title}</h2>
          <span className="text-xs text-muted-foreground">
            {step.description}
          </span>
        </div>
      </div>

      <div className="flex-1">{renderStep(stepIndex)}</div>

      <footer className="flex items-center justify-between border-t pt-6">
        <Button
          variant="ghost"
          onClick={back}
          disabled={isFirst}
          aria-label="Previous step"
        >
          <ChevronLeft />
          Back
        </Button>
        <span className="text-xs text-muted-foreground">
          {step.title}
        </span>
        <Button onClick={next} disabled={isLast}>
          Next
          <ChevronRight />
        </Button>
      </footer>
    </div>
  );
}

function renderStep(stepIndex: number) {
  const step = WIZARD_STEPS[stepIndex];
  switch (step.id) {
    case "brand":
      return <StepBrandColor />;
    default:
      return <StepPlaceholder title={step.title} />;
  }
}
