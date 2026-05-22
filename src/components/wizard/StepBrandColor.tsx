"use client";

// First step: pick the brand color. The user chooses a single primary
// color which seeds every downstream calculation (status colors from
// brand hue, neutral ramp, dark-mode adjustments).

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ColorPicker } from "@/components/color/ColorPicker";
import { ColorSwatch } from "@/components/color/ColorSwatch";
import { ContrastBadge } from "@/components/color/ContrastBadge";
import { RampStrip } from "@/components/color/RampStrip";
import { checkContrast } from "@/lib/color/contrast";
import { generateRamp } from "@/lib/color/ramp";
import { colorFromOklch } from "@/lib/color/value";
import { useWizard } from "@/lib/wizard/store";

const WHITE_SURFACE = colorFromOklch({ l: 1, c: 0, h: 0 });
const BLACK_SURFACE = colorFromOklch({ l: 0.13, c: 0, h: 0 });

export function StepBrandColor() {
  const brand = useWizard((s) => s.config.brandColor);
  const setBrandColor = useWizard((s) => s.setBrandColor);

  const ramp = useMemo(() => generateRamp(brand), [brand]);
  const contrastOnWhite = useMemo(
    () => checkContrast(brand, WHITE_SURFACE),
    [brand],
  );
  const contrastOnBlack = useMemo(
    () => checkContrast(brand, BLACK_SURFACE),
    [brand],
  );

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Pick your brand color</CardTitle>
          <CardDescription>
            One color, used as the seed for everything downstream.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ColorPicker value={brand} onChange={setBrandColor} />
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Values</CardTitle>
          </CardHeader>
          <CardContent>
            <ColorSwatch color={brand} label="brand" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contrast</CardTitle>
            <CardDescription>
              How your color reads on light and dark surfaces.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                On white surface
              </p>
              <ContrastBadge
                fg={brand}
                bg={WHITE_SURFACE}
                result={contrastOnWhite}
              />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                On dark surface
              </p>
              <ContrastBadge
                fg={brand}
                bg={BLACK_SURFACE}
                result={contrastOnBlack}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Generated ramp</CardTitle>
          <CardDescription>
            One ramp, used in both modes by referencing different steps.
            Your chosen color sits at step 500.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RampStrip ramp={ramp} seedStep="500" />
        </CardContent>
      </Card>
    </div>
  );
}
