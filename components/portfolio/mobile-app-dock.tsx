"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Briefcase, Compass, FileText, Home, Sparkles } from "lucide-react";
import { smoothScrollTo } from "./section-shell";

const TABS = [
  { id: "top", label: "Home", icon: Home },
  { id: "expertise", label: "Stack", icon: Compass },
  { id: "work", label: "Work", icon: Briefcase },
] as const;

export function MobileAppDock() {
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const ids = ["top", "about", "expertise", "experience", "work", "performance", "creative-lab", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Mobile app navigation"
      className="fixed inset-x-3 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-50 md:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1 rounded-2xl border border-border/80 bg-background/90 p-1.5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isOn =
            active === tab.id ||
            (tab.id === "top" && active === "about") ||
            (tab.id === "work" && active === "experience");
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => smoothScrollTo(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                isOn
                  ? "bg-accent/15 text-accent font-semibold"
                  : "text-muted-foreground active:scale-95"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <Link
          href="/resume"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground active:scale-95"
        >
          <FileText className="h-4 w-4" />
          <span>Resume</span>
        </Link>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("jb:open-ask-resume"))}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-accent py-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-accent-foreground shadow-sm active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          <span>Ask AI</span>
        </button>
      </div>
    </nav>
  );
}
