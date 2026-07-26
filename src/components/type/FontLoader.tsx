"use client";

// Loads the generated system's fonts at runtime.
//
// next/font can't help here: it resolves families at build time, and the
// user can pick any of ~1,600. So this injects a single Google Fonts
// stylesheet for whichever families are currently selected, replacing it
// when the selection changes.
//
// One <link> for all three families rather than one each, so trying
// pairings doesn't create a waterfall. The previous link is removed only
// after the new one loads, which avoids a flash of fallback text between
// selections.

import { useEffect } from "react";
import { useWizard } from "@/lib/wizard/store";
import { loadFontList, googleFontsHref, type FontMeta } from "@/lib/type/fonts";

const LINK_ID = "generated-system-fonts";

export function FontLoader() {
  const type = useWizard((s) => s.config.type);
  const { headingFont, bodyFont, monoFont } = type;

  useEffect(() => {
    let cancelled = false;

    loadFontList().then((list: FontMeta[]) => {
      if (cancelled) return;
      const byName = new Map(list.map((f) => [f.n, f]));
      const wanted = [headingFont, bodyFont, monoFont]
        .filter(Boolean)
        .map((family) => ({
          family,
          // Families missing from the list still get a request with the
          // standard weights; Google resolves what it has.
          weights: byName.get(family)?.w ?? [400, 700],
        }));

      const href = googleFontsHref(wanted);
      if (!href) return;

      const existing = document.getElementById(LINK_ID) as HTMLLinkElement | null;
      if (existing?.href === href) return;

      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      // Swap only once the replacement is live, so text never falls back
      // mid-edit.
      link.onload = () => {
        existing?.remove();
        link.id = LINK_ID;
      };
      document.head.appendChild(link);
    });

    return () => {
      cancelled = true;
    };
  }, [headingFont, bodyFont, monoFont]);

  return null;
}
