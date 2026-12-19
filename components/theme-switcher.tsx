"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "jb-color-mode-v3";
type Mode = "light" | "dark";

export function applyMode(mode: Mode) {
  const html = document.documentElement;
  html.classList.toggle("light", mode === "light");
  html.classList.toggle("dark", mode === "dark");
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
}

export function getSavedMode(): Mode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return "light";
}

export function ThemeSwitcher() {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    const m = getSavedMode();
    setMode(m);
    applyMode(m);
  }, []);

  const toggle = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    applyMode(next);
  };

  return (
    <div className="fixed bottom-[5.25rem] left-3 z-[55] md:bottom-4 md:left-4 md:z-[60] print:hidden">
      <button
        onClick={toggle}
        aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/85 shadow-lg backdrop-blur-md transition-transform hover:scale-105 md:h-11 md:w-11"
        style={{ boxShadow: "0 8px 24px -8px color-mix(in oklab, var(--accent) 50%, transparent)" }}
      >
        {mode === "dark" ? <Sun className="h-5 w-5 text-accent" /> : <Moon className="h-5 w-5" />}
      </button>
    </div>
  );
}
