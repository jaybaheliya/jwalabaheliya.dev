"use client";

import { useState } from "react";
import { Bot, Braces, Code2, Layers, Orbit, Sparkles, Wand2 } from "lucide-react";

type ElementCategory =
  | "Frameworks"
  | "UI Systems"
  | "Markup & JS"
  | "State & Motion"
  | "AI Workflow"
  | "Creative R&D";

type StackElement = {
  num: string;
  symbol: string;
  name: string;
  category: ElementCategory;
  badge: string;
  summary: string;
  usage: string;
};

const CATEGORY_TONE: Record<
  ElementCategory,
  { chip: string; activeTile: string; dot: string }
> = {
  Frameworks: {
    chip: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300",
    activeTile:
      "border-sky-500 bg-sky-500/15 shadow-[0_12px_32px_-12px_rgba(14,165,233,0.45)]",
    dot: "#0ea5e9",
  },
  "UI Systems": {
    chip: "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    activeTile:
      "border-indigo-500 bg-indigo-500/15 shadow-[0_12px_32px_-12px_rgba(99,102,241,0.45)]",
    dot: "#6366f1",
  },
  "Markup & JS": {
    chip: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    activeTile:
      "border-amber-500 bg-amber-500/15 shadow-[0_12px_32px_-12px_rgba(245,158,11,0.45)]",
    dot: "#f59e0b",
  },
  "State & Motion": {
    chip: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    activeTile:
      "border-emerald-500 bg-emerald-500/15 shadow-[0_12px_32px_-12px_rgba(16,185,129,0.45)]",
    dot: "#10b981",
  },
  "AI Workflow": {
    chip: "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    activeTile:
      "border-violet-500 bg-violet-500/15 shadow-[0_12px_32px_-12px_rgba(139,92,246,0.45)]",
    dot: "#8b5cf6",
  },
  "Creative R&D": {
    chip: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    activeTile:
      "border-rose-500 bg-rose-500/15 shadow-[0_12px_32px_-12px_rgba(244,63,94,0.45)]",
    dot: "#f43f5e",
  },
};

export const PERIODIC_STACK: StackElement[] = [
  {
    num: "01",
    symbol: "Re",
    name: "React.js",
    category: "Frameworks",
    badge: "Core Production",
    summary:
      "Component-driven UI engineering, custom hooks, accessible state patterns, and reusable design-system modules.",
    usage: "Enterprise brand platforms, interactive dashboards & modular UI libraries.",
  },
  {
    num: "02",
    symbol: "Nx",
    name: "Next.js",
    category: "Frameworks",
    badge: "Core Production",
    summary:
      "App Router architecture, SSR/SSG rendering, image optimization, and Core Web Vitals tuning for fast real-world page loads.",
    usage: "High-traffic corporate platforms, SEO-focused brand sites & portfolio apps.",
  },
  {
    num: "03",
    symbol: "Ts",
    name: "TypeScript",
    category: "Markup & JS",
    badge: "Core Production",
    summary:
      "Strict type contracts for component props, API responses, and shared UI primitives that eliminate runtime regressions.",
    usage: "Type-safe React & Next.js application architecture.",
  },
  {
    num: "04",
    symbol: "Js",
    name: "JavaScript ES6+",
    category: "Markup & JS",
    badge: "10 Yrs Mastery",
    summary:
      "Deep mastery of asynchronous patterns, DOM manipulation, modular architecture, and cross-browser stability.",
    usage: "10 years across enterprise marketing sites, SaaS workflows & web apps.",
  },
  {
    num: "05",
    symbol: "H5",
    name: "HTML5",
    category: "Markup & JS",
    badge: "10 Yrs Mastery",
    summary:
      "Semantic document landmarks, WCAG keyboard accessibility, SEO metadata, and bulletproof cross-client HTML emailers.",
    usage: "Kotak 100K+ email campaigns, corporate websites & accessible forms.",
  },
  {
    num: "06",
    symbol: "C3",
    name: "CSS3",
    category: "Markup & JS",
    badge: "10 Yrs Mastery",
    summary:
      "Modern CSS Grid, Flexbox, fluid clamping, custom properties, and zero-CLS responsive layouts across viewports.",
    usage: "Pixel-accurate Figma & Adobe XD implementation on every device.",
  },
  {
    num: "07",
    symbol: "Sc",
    name: "SCSS / Sass",
    category: "Markup & JS",
    badge: "10 Yrs Mastery",
    summary:
      "Scalable BEM stylesheets, theme mixins, and maintainable multi-brand design-token architecture.",
    usage: "Rustomjee, Godrej, Kotak Investment Banking & Shapoorji Pallonji.",
  },
  {
    num: "08",
    symbol: "Tw",
    name: "Tailwind CSS",
    category: "UI Systems",
    badge: "Core Production",
    summary:
      "Utility-first design systems, responsive tokens, and rapid production styling with minimal CSS payload.",
    usage: "Modern React & Next.js interfaces and custom component kits.",
  },
  {
    num: "09",
    symbol: "Mu",
    name: "Material UI",
    category: "UI Systems",
    badge: "Enterprise UI",
    summary:
      "Theme customization, accessible data tables, form controls, and consistent enterprise UI patterns.",
    usage: "Data-dense application workflows and enterprise component systems.",
  },
  {
    num: "10",
    symbol: "Sh",
    name: "shadcn/ui",
    category: "UI Systems",
    badge: "Composable UI",
    summary:
      "Radix UI accessibility primitives paired with full Tailwind styling ownership for clean, inspectable components.",
    usage: "Accessible dialogs, command palettes, drawers & design systems.",
  },
  {
    num: "11",
    symbol: "Zs",
    name: "Zustand",
    category: "State & Motion",
    badge: "Client State",
    summary:
      "Lightweight, predictable store patterns for UI state without boilerplate or unnecessary re-renders.",
    usage: "Interactive flows, filters & multi-step client state.",
  },
  {
    num: "12",
    symbol: "Gs",
    name: "GSAP",
    category: "State & Motion",
    badge: "Motion",
    summary:
      "ScrollTrigger choreography, staggered timelines, and GPU-composited motion that stays smooth on real hardware.",
    usage: "Scroll storytelling, editorial reveals & interactive brand moments.",
  },
  {
    num: "13",
    symbol: "Lt",
    name: "Lottie",
    category: "State & Motion",
    badge: "Vector Motion",
    summary:
      "Lightweight vector animation playback exported from After Effects for crisp micro-interactions and brand illustrations.",
    usage: "Onboarding cues, UI state feedback & lightweight storytelling.",
  },
  {
    num: "14",
    symbol: "Sv",
    name: "SVG & CSS",
    category: "State & Motion",
    badge: "10 Yrs Craft",
    summary:
      "Custom vector path animations, CSS keyframes, and subtle micro-interactions with prefers-reduced-motion respect.",
    usage: "Brand icons, interactive UI feedback & 60 FPS transitions.",
  },
  {
    num: "15",
    symbol: "Cl",
    name: "Claude",
    category: "AI Workflow",
    badge: "AI Engineering",
    summary:
      "Architecture reasoning, TypeScript type narrowing, refactoring, and accessibility verification during production delivery.",
    usage: "Accelerated code review & component design.",
  },
  {
    num: "16",
    symbol: "Cp",
    name: "GitHub Copilot",
    category: "AI Workflow",
    badge: "AI Engineering",
    summary:
      "In-editor scaffolding for React components, Tailwind layouts, and clean TypeScript helpers.",
    usage: "Daily IDE velocity and clean boilerplate generation.",
  },
  {
    num: "17",
    symbol: "Cg",
    name: "ChatGPT",
    category: "AI Workflow",
    badge: "AI Engineering",
    summary:
      "Fast edge-case verification, cross-browser CSS fallback checks, and technical problem-solving.",
    usage: "Rapid prototyping & sprint troubleshooting.",
  },
  {
    num: "18",
    symbol: "Mc",
    name: "Figma MCP",
    category: "AI Workflow",
    badge: "Design-to-Code",
    summary:
      "Bridges Figma design specs directly into structured tokens, spacing rules, and React/Tailwind components.",
    usage: "Faithful design-to-code handoff from Figma systems.",
  },
  {
    num: "19",
    symbol: "3D",
    name: "Three.js / R3F",
    category: "Creative R&D",
    badge: "Portfolio Demo",
    summary:
      "Interactive WebGL scenes, physics-driven 3D cards, and React Three Fiber / Drei engineering demonstrated directly in this portfolio.",
    usage: "Creative engineering capability showcased in this portfolio (not client production).",
  },
];

const FILTERS: ("All" | ElementCategory)[] = [
  "All",
  "Frameworks",
  "UI Systems",
  "Markup & JS",
  "State & Motion",
  "AI Workflow",
  "Creative R&D",
];

const CATEGORY_ICON: Record<ElementCategory, typeof Code2> = {
  Frameworks: Layers,
  "UI Systems": Code2,
  "Markup & JS": Braces,
  "State & Motion": Wand2,
  "AI Workflow": Bot,
  "Creative R&D": Orbit,
};

export function PeriodicStack() {
  const [filter, setFilter] = useState<"All" | ElementCategory>("All");
  const [activeSymbol, setActiveSymbol] = useState<string>("Re");

  const activeEl =
    PERIODIC_STACK.find((el) => el.symbol === activeSymbol) ?? PERIODIC_STACK[0];
  const activeTone = CATEGORY_TONE[activeEl.category];
  const ActiveCategoryIcon = CATEGORY_ICON[activeEl.category];

  return (
    <div className="space-y-6">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((cat) => {
          const isOn = filter === cat;
          const dotColor = cat === "All" ? undefined : CATEGORY_TONE[cat].dot;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setFilter(cat);
                if (cat !== "All") {
                  const first = PERIODIC_STACK.find((e) => e.category === cat);
                  if (first) setActiveSymbol(first.symbol);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-wider transition-all ${
                isOn
                  ? "border-accent bg-accent text-accent-foreground font-semibold shadow-sm"
                  : "border-border/70 bg-card/60 text-muted-foreground hover:border-accent/50 hover:text-foreground"
              }`}
            >
              {dotColor && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isOn ? "currentColor" : dotColor }}
                />
              )}
              {cat}
            </button>
          );
        })}
      </div>

      {/* Periodic Grid + Live Element Inspector */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-stretch">
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6">
          {PERIODIC_STACK.map((el) => {
            const isSelected = el.symbol === activeEl.symbol;
            const matchesFilter = filter === "All" || el.category === filter;
            const tone = CATEGORY_TONE[el.category];

            return (
              <button
                key={el.symbol}
                type="button"
                onMouseEnter={() => setActiveSymbol(el.symbol)}
                onFocus={() => setActiveSymbol(el.symbol)}
                onClick={() => setActiveSymbol(el.symbol)}
                className={`group relative flex aspect-square flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-200 ${
                  isSelected
                    ? `${tone.activeTile} -translate-y-0.5`
                    : "border-border/70 bg-card/65 hover:-translate-y-0.5 hover:border-accent/60"
                } ${matchesFilter ? "opacity-100" : "opacity-30 hover:opacity-80"}`}
              >
                <div className="flex items-center justify-between font-mono text-[9.5px] text-muted-foreground">
                  <span>{el.num}</span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: tone.dot }}
                  />
                </div>

                <div>
                  <div className="font-display text-2xl font-bold leading-none tracking-tight text-foreground sm:text-[1.65rem]">
                    {el.symbol}
                  </div>
                  <div className="mt-1.5 truncate font-mono text-[10px] text-muted-foreground group-hover:text-foreground">
                    {el.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Element Detail Inspector */}
        <aside className="flex flex-col justify-between gap-6 rounded-3xl border border-border/75 bg-card/80 p-6 backdrop-blur-xl sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${activeTone.chip}`}
              >
                Element {activeEl.num} · {activeEl.category}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {activeEl.badge}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div
                className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl border font-display text-2xl font-bold"
                style={{
                  borderColor: `${activeTone.dot}55`,
                  backgroundColor: `${activeTone.dot}14`,
                  color: activeTone.dot,
                }}
              >
                <span>{activeEl.symbol}</span>
                <ActiveCategoryIcon className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full border border-border bg-card p-0.5 text-foreground" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {activeEl.name}
                </h3>
                <div className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">
                  {activeEl.category}
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
              {activeEl.summary}
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-border/60 bg-background/60 p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                Where It&apos;s Applied
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {activeEl.usage}
              </p>
            </div>

            <div className="border-t border-border/60 pt-3.5 font-mono text-[10px] leading-relaxed text-muted-foreground">
              <Sparkles className="mr-1.5 inline h-3 w-3 text-accent" />
              Hover or tap any element tile to inspect how it fits into my 10-year frontend engineering workflow.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
