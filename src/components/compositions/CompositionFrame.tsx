"use client";

// The pinned panel: one composition at a time, with pagination and the
// design-language selector underneath.
//
// Pagination rather than tabs because the three are alternatives of equal
// weight, not a hierarchy — and because it matches the reference: arrows
// and dots below the stage.
//
// The language dropdown lives here rather than in the scrolling column
// because it is a *viewing* control like the pagination is. It changes how
// the system is shaped, and you want to see that change happen on the
// stage you are already looking at.

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useWizard } from "@/lib/wizard/store";
import { useEffectiveMode } from "@/lib/wizard/mode";
import { resolveSystem } from "@/lib/tokens/resolve";
import { LANGUAGES, activeLanguage, type LanguageId } from "@/lib/languages";
import { Homepage } from "./Homepage";
import { Dashboard } from "./Dashboard";
import { Elements } from "./Elements";
import { Stage } from "./Stage";
import { cn } from "@/lib/utils";

const VIEWS = [
  { id: "homepage", label: "Homepage", Body: Homepage },
  { id: "dashboard", label: "Dashboard", Body: Dashboard },
  { id: "elements", label: "Elements", Body: Elements },
] as const;

export function CompositionFrame() {
  const config = useWizard((s) => s.config);
  const setLayout = useWizard((s) => s.setLayout);
  const mode = useEffectiveMode();
  const [index, setIndex] = useState(0);

  const sys = resolveSystem(config, mode);
  const { label, Body } = VIEWS[index];
  const current = activeLanguage(config.layout);

  const go = (delta: number) =>
    setIndex((i) => (i + delta + VIEWS.length) % VIEWS.length);

  function applyLanguage(id: LanguageId) {
    const l = LANGUAGES.find((x) => x.id === id);
    if (!l) return;
    // Layout only. A language never touches the user's fonts or colours.
    setLayout(l.layout);
  }

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Stage. Padded so the composition reads as a screen sitting on a
          surface rather than bleeding to the panel edge. */}
      <div className="min-h-0 flex-1 overflow-hidden rounded-3xl bg-muted/40 p-6">
        <div className="scroll-thin h-full overflow-y-auto rounded-xl">
          <Stage>
            <Body sys={sys} />
          </Stage>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous screen"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          {VIEWS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={v.label}
              aria-current={i === index}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === index ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/40",
              )}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next screen"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Label + language */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Language</span>
          <select
            value={current ?? "custom"}
            onChange={(e) => applyLanguage(e.target.value as LanguageId)}
            className="rounded-md border border-input bg-background py-1 pl-2.5 pr-7 text-sm font-medium outline-none focus:border-primary"
          >
            {current === null && <option value="custom">Custom</option>}
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
