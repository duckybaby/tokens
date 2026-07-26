"use client";

// Searchable font picker over the full Google Fonts latin catalogue.
//
// The list is fetched once from /public/google-fonts.json when a picker
// first opens, so 1,609 families cost nothing until someone wants them.
// Results are popularity-ordered (the file is pre-sorted), which matters:
// alphabetical order puts "ABeeZee" first and buries Inter.
//
// Each row renders in its own family. That needs the font loaded, so only
// the visible slice is requested — loading 1,609 families to draw a list
// would be absurd.

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  CATEGORY_LABELS,
  loadFontList,
  fontStack,
  type FontCategory,
  type FontMeta,
} from "@/lib/type/fonts";
import { cn } from "@/lib/utils";

const CATEGORIES: (FontCategory | "all")[] = ["all", "sans", "serif", "display", "mono", "hand"];
const PAGE = 40;

export function FontPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (family: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FontCategory | "all">("all");
  const [list, setList] = useState<FontMeta[]>([]);
  const [limit, setLimit] = useState(PAGE);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && list.length === 0) void loadFontList().then(setList);
  }, [open, list.length]);

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (f) =>
        (category === "all" || f.c === category) &&
        (q === "" || f.n.toLowerCase().includes(q)),
    );
  }, [list, query, category]);

  const visible = results.slice(0, limit);

  // Load previews only for what is on screen.
  useEffect(() => {
    if (!open || visible.length === 0) return;
    const id = "font-picker-previews";
    const families = visible
      .map((f) => `family=${encodeURIComponent(f.n).replace(/%20/g, "+")}`)
      .join("&");
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  }, [open, visible]);

  return (
    <div ref={rootRef} className="relative">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-left transition-colors hover:border-primary/50"
      >
        <span className="truncate text-sm" style={{ fontFamily: fontStack(value) }}>
          {value}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
          <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE);
              }}
              placeholder={`Search ${list.length || "1,600+"} families`}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex gap-1 border-b border-border/60 px-2 py-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setLimit(PAGE);
                }}
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                  category === c
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c === "all" ? "All" : CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>

          <div className="scroll-thin max-h-64 overflow-y-auto py-1">
            {list.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                Loading families…
              </p>
            )}
            {list.length > 0 && visible.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                No family matches “{query}”.
              </p>
            )}
            {visible.map((f) => (
              <button
                key={f.n}
                type="button"
                onClick={() => {
                  onChange(f.n);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left transition-colors hover:bg-muted"
              >
                <span className="truncate text-sm" style={{ fontFamily: fontStack(f.n, f.c) }}>
                  {f.n}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {CATEGORY_LABELS[f.c]}
                  </span>
                  {value === f.n && <Check className="h-3.5 w-3.5 text-primary" />}
                </span>
              </button>
            ))}
            {results.length > limit && (
              <button
                type="button"
                onClick={() => setLimit((n) => n + PAGE)}
                className="w-full px-3 py-2 text-center text-xs font-medium text-primary hover:underline"
              >
                Show more ({results.length - limit} left)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
