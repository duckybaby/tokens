"use client";

// Light / dark / auto theme toggle. Sets `data-theme` on <html> and the
// `dark` class so Tailwind's dark: variant + our CSS variables both react.
// The actual theme is applied pre-hydration by the inline script in
// layout.tsx; this component only reflects + updates that state.

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "auto";

const STORAGE_KEY = "tokens:theme";
const STORAGE_EVENT = "tokens:theme-change";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const resolved =
    theme === "auto"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  root.classList.toggle("dark", resolved === "dark");
}

function subscribe(callback: () => void) {
  window.addEventListener(STORAGE_EVENT, callback);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => {
    window.removeEventListener(STORAGE_EVENT, callback);
    media.removeEventListener("change", callback);
  };
}

function getSnapshot(): Theme {
  return (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "auto";
}

function getServerSnapshot(): Theme {
  return "auto";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function update(next: Theme) {
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="inline-flex rounded-md border border-black/10 dark:border-white/10 p-0.5 text-xs"
    >
      {(["light", "auto", "dark"] as const).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={theme === option}
          onClick={() => update(option)}
          className={`px-2.5 py-1 rounded transition-colors ${
            theme === option
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
