// ContrastBadge: shows a WCAG ratio and pass/fail for a fg/bg pair.
// On failure, optionally shows the apcach-computed fix suggestion.

import type { ColorValue, ContrastResult } from "@/types";

type Props = {
  fg: ColorValue;
  bg: ColorValue;
  result: ContrastResult;
  showFix?: boolean;
  textSize?: "normal" | "large";
};

export function ContrastBadge({
  result,
  showFix = true,
  textSize = "normal",
}: Props) {
  const pass = textSize === "large" ? result.passes.aaLarge : result.passes.aaNormal;
  const required = textSize === "large" ? "3:1" : "4.5:1";
  const target = textSize === "large" ? 3 : 4.5;

  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="flex items-center gap-2">
        <span
          className={
            pass
              ? "rounded px-1.5 py-0.5 bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
              : "rounded px-1.5 py-0.5 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200"
          }
        >
          {pass ? "AA pass" : "AA fail"}
        </span>
        <span className="font-mono text-zinc-700 dark:text-zinc-300">
          {result.ratio}:1
        </span>
        <span className="text-zinc-500 dark:text-zinc-400">
          needs {required}
        </span>
      </div>
      {!pass && showFix && result.fixAaNormal && target === 4.5 && (
        <p className="text-zinc-600 dark:text-zinc-400">
          Try{" "}
          <span className="font-mono uppercase">
            {result.fixAaNormal.hex}
          </span>{" "}
          for {result.fixAaNormal.ratio}:1
        </p>
      )}
    </div>
  );
}
