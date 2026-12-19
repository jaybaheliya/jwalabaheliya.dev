"use client";
import { useState } from "react";
import { Rocket, Building2, Palette } from "lucide-react";

type Mode = "startup" | "enterprise" | "agency";

const PITCHES: Record<Mode, { icon: React.ReactNode; label: string; headline: string; bullets: string[]; cta: string }> = {
  startup: {
    icon: <Rocket className="h-4 w-4" />,
    label: "Startup",
    headline: "Ship fast without breaking the design system.",
    bullets: [
      "End-to-end frontend delivery across 15+ enterprise brands and 20+ web applications",
      "Comfortable with 0→1: design handoff, MVP, iterate on user feedback",
      "React, Next.js, TypeScript, Tailwind — production-ready and Core Web Vitals tuned",
      "Communicates directly with founders and designers",
    ],
    cta: "Let's build v1",
  },
  enterprise: {
    icon: <Building2 className="h-4 w-4" />,
    label: "Enterprise",
    headline: "Pixel-precise builds with process, accessibility, and Core Web Vitals.",
    bullets: [
      "10 years of frontend engineering across enterprise platforms (Kotak, Yes Bank, AU Bank, Tata Chemicals, Godrej)",
      "Specializing in React.js, Next.js, TypeScript, Material UI, shadcn/ui, Tailwind CSS & Zustand",
      "20% faster load times, 90+ Lighthouse scores, 15% retention lift, WCAG accessibility",
      "Works cleanly across product, design, backend, and QA teams",
    ],
    cta: "See enterprise work",
  },
  agency: {
    icon: <Palette className="h-4 w-4" />,
    label: "Agency",
    headline: "Design-led delivery from Figma to production.",
    bullets: [
      "At Bombay Design Centre since April 2021 — Kyoorius Design Award 2023 (Team Contribution)",
      "Enterprise sites for Rustomjee, RMZ, Shapoorji Pallonji, VIP Bags, Godrej",
      "GSAP, Lottie, SVG & CSS animations, plus interactive Three.js R&D in this portfolio",
      "AI-accelerated Figma-to-code via Claude, ChatGPT, Copilot & Figma MCP Server",
    ],
    cta: "See agency work",
  },
};

export function ResumeToggle() {
  const [mode, setMode] = useState<Mode>("agency");
  const p = PITCHES[mode];

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <div className="text-[11px] font-mono tracking-widest uppercase text-muted-foreground">Tailored pitch</div>
          <div className="font-display text-2xl font-bold">Which best fits your team?</div>
        </div>
        <div className="inline-flex gap-1 rounded-full border border-border p-1 text-[11px] font-mono">
          {(Object.keys(PITCHES) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={"px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 transition " + (mode === m ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {PITCHES[m].icon}{PITCHES[m].label}
            </button>
          ))}
        </div>
      </div>

      <div key={mode} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        <h4 className="font-display text-2xl md:text-3xl font-bold leading-tight mb-4">{p.headline}</h4>
        <ul className="space-y-2.5 text-sm mb-6">
          {p.bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span className="text-accent mt-1">▸</span><span>{b}</span>
            </li>
          ))}
        </ul>
        <a
          href="mailto:jaybaheliya@gmail.com"
          className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 font-mono text-xs uppercase tracking-widest hover:opacity-90 transition"
        >
          {p.cta} →
        </a>
      </div>
    </div>
  );
}