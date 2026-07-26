"use client";

// Standalone view of the compositions, before the shell rebuild puts them
// in the pinned left panel. Keeping them reachable on their own route means
// they can be judged at real size without the surrounding chrome.
//
// ponytail: no nav, no layout. Delete this once the shell embeds the frame,
// or keep it as a full-bleed view if that turns out to be useful.

import { useEffect } from "react";
import { useWizard } from "@/lib/wizard/store";
import { CompositionFrame } from "@/components/compositions/CompositionFrame";
import { FontLoader } from "@/components/type/FontLoader";

export default function PreviewPage() {
  useEffect(() => {
    void useWizard.persist.rehydrate();
  }, []);

  return (
    <main className="h-dvh p-6">
      <FontLoader />
      <CompositionFrame />
    </main>
  );
}
