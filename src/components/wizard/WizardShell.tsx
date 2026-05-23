"use client";

// Wizard shell. Renders the stepper, the current step component, and the
// next/back navigation. Step content is supplied by individual step files
// registered in the renderStep switch.

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { WIZARD_STEPS } from "@/types/wizard";
import { useWizard } from "@/lib/wizard/store";
import { StepBrandColor } from "@/components/wizard/StepBrandColor";
import { StepFramework } from "@/components/wizard/StepFramework";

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
      <header className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Step {stepIndex + 1} of {WIZARD_STEPS.length}
        </p>
        <ThemeToggle />
      </header>

      <Progress value={progress} />

      <div className="space-y-1">
        <h2 className="text-3xl font-semibold tracking-tight">{step.title}</h2>
        <p className="text-base text-muted-foreground">{step.description}</p>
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
        <span className="text-sm text-muted-foreground">
          {step.title}
        </span>
        <Button onClick={next} disabled={isLast}>
          {isLast ? "Export" : "Next"}
          {!isLast && <ChevronRight />}
        </Button>
      </footer>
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
