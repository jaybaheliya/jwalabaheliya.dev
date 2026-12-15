"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Award, Bot, Cpu, Gauge, GraduationCap, Sliders, Sparkles, Waves } from "lucide-react";
import {
  AI_WORKFLOW_TOOLS,
  PERFORMANCE_METRICS,
  PROFILE,
} from "@/lib/resume-data";
import type { LabMode } from "@/components/three/creative-lab-scene";
import { GsapReveal, SectionHeader } from "./section-shell";

const CreativeLabCanvas = dynamic(
  () => import("@/components/three/creative-lab-scene").then((m) => m.CreativeLabCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-3xl border border-border/70 bg-card/60 font-mono text-xs uppercase tracking-widest text-muted-foreground sm:h-[420px]">
        Booting WebGL Sandbox...
      </div>
    ),
  },
);

const VITALS_DISCIPLINE = [
  { metric: "LCP & Asset Budgets", detail: "Next.js image optimization, responsive sizing, critical CSS discipline, and deferred non-blocking scripts." },
  { metric: "CLS Zero-Shift Layouts", detail: "Explicit aspect ratios, static layout reservations, and font-display swap tuning across responsive breakpoints." },
  { metric: "INP & Smooth Motion", detail: "rAF-throttled scroll listeners, GPU-composited transforms (GSAP / CSS), and minimal main-thread hydration cost." },
  { metric: "WCAG Accessibility", detail: "Semantic HTML5 landmarks, keyboard focus traps for modals, contrast checks, and prefers-reduced-motion support." },
] as const;

export function PerformanceSection() {
  return (
    <section id="performance" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="05"
            eyebrow="Performance & Core Web Vitals"
            title="Measurable speed, retention, and"
            accentWord="accessibility."
            subtitle="Verified performance outcomes delivered across enterprise brand platforms and SaaS applications."
          />
        </GsapReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PERFORMANCE_METRICS.map((item, idx) => (
            <GsapReveal key={item.label} delay={idx * 0.07}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-border/70 bg-card/55 p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-accent/60">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                    <span>{item.pillar}</span>
                    <Gauge className="h-3.5 w-3.5 text-accent" />
                  </div>
                  <div className="mt-5 font-display text-4xl font-bold tracking-tight text-accent sm:text-5xl">
                    {item.metric}
                  </div>
                  <div className="mt-2 font-display text-lg font-semibold text-foreground">
                    {item.label}
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {item.context}
                </p>
              </div>
            </GsapReveal>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {VITALS_DISCIPLINE.map((v, idx) => (
            <GsapReveal key={v.metric} delay={idx * 0.05}>
              <div className="h-full rounded-2xl border border-border/60 bg-background/50 p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  {v.metric}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {v.detail}
                </p>
              </div>
            </GsapReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const LAB_MODES: { id: LabMode; label: string; desc: string }[] = [
  { id: "torus", label: "Kinetic Torus", desc: "Iridescent physical shader geometry tracking pointer velocity." },
  { id: "waves", label: "Particle Wave", desc: "Real-time trigonometric wave mesh reacting to pointer proximity." },
  { id: "prism", label: "Glass Prism", desc: "Refractive transmissive polyhedra with procedural Lightformer reflections." },
];

export function CreativeEngineeringSection() {
  const [mode, setMode] = useState<LabMode>("torus");
  const [speed, setSpeed] = useState(1);
  const [wireframe, setWireframe] = useState(false);

  return (
    <section id="creative-lab" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="06"
            eyebrow="Creative Engineering · Portfolio R&D"
            title="Interactive 3D, GSAP choreography, and"
            accentWord="kinetic UI craft."
            subtitle="Demonstrated directly in this portfolio using React Three Fiber, Three.js, Drei, and GSAP — complementing 10 years of production React, Next.js, Lottie, and SVG/CSS animation work."
          />
        </GsapReveal>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-stretch">
          <GsapReveal data-cursor="canvas">
            <CreativeLabCanvas mode={mode} speed={speed} wireframe={wireframe} />
          </GsapReveal>

          <GsapReveal delay={0.08} className="flex flex-col justify-between gap-6 rounded-3xl border border-border/70 bg-card/55 p-6 backdrop-blur-xl sm:p-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-sky-300">
                <Waves className="h-3.5 w-3.5" /> Interactive WebGL Lab
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">
                Live R3F &amp; Motion Controls
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Switch procedural scenes, toggle wireframe topology, or tune animation velocity in real time. All Three.js scenes use off-screen frameloop pausing and mobile DPR caps to stay 60fps-friendly.
              </p>

              {/* Mode Switcher */}
              <div className="mt-5 grid gap-2">
                {LAB_MODES.map((m) => {
                  const active = m.id === mode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-accent bg-accent/12 text-foreground"
                          : "border-border/60 bg-background/45 text-muted-foreground hover:border-accent/50 hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                        <span className={active ? "text-accent font-semibold" : ""}>{m.label}</span>
                        {active && <span className="text-[10px] text-accent">Active</span>}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{m.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders & Motion capabilities */}
            <div className="space-y-4 border-t border-border/60 pt-5">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="lab-speed" className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <Sliders className="h-3.5 w-3.5 text-accent" /> Velocity ({speed.toFixed(1)}x)
                </label>
                <input
                  id="lab-speed"
                  type="range"
                  min={0.2}
                  max={2.2}
                  step={0.1}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-36 accent-[var(--accent)]"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Wireframe Mesh
                </span>
                <button
                  type="button"
                  onClick={() => setWireframe((w) => !w)}
                  disabled={mode === "waves"}
                  className={`rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest transition ${
                    wireframe && mode !== "waves"
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-background/60 text-foreground disabled:opacity-40"
                  }`}
                >
                  {mode === "waves" ? "Points Mode" : wireframe ? "Wireframe On" : "Wireframe Off"}
                </button>
              </div>

              <div className="rounded-2xl border border-border/60 bg-background/50 p-3.5 text-xs text-muted-foreground">
                <span className="font-mono text-[10px] uppercase tracking-wider text-foreground">
                  Production Motion Toolkit:
                </span>{" "}
                GSAP ScrollTrigger, Lottie vector playback, SVG path choreography, and GPU-composited CSS transitions.
              </div>
            </div>
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}

export function AIWorkflowSection() {
  return (
    <section id="ai-workflow" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="07"
            eyebrow="AI-Augmented Engineering"
            title="Modern delivery velocity with"
            accentWord="AI-assisted workflows."
            subtitle="Combining 10 years of senior frontend judgment with Claude, ChatGPT, GitHub Copilot, and Figma MCP Server to move from design system to clean, verified TypeScript faster."
          />
        </GsapReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AI_WORKFLOW_TOOLS.map((tool, idx) => (
            <GsapReveal key={tool.name} delay={idx * 0.07}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-border/70 bg-card/50 p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-accent/60">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
                      {idx === 3 ? <Cpu className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                    </span>
                    <span className="rounded-full border border-border/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {tool.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">
                    {tool.name}
                  </h3>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-accent">
                    {tool.role}
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
              </div>
            </GsapReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RecognitionSection() {
  return (
    <section id="recognition" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="08"
            eyebrow="Recognition & Education"
            title="Design craft recognized by"
            accentWord="industry peers."
          />
        </GsapReveal>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <GsapReveal>
            <div className="relative overflow-hidden rounded-3xl border border-accent/45 bg-gradient-to-br from-accent/15 via-card/80 to-card/60 p-8 backdrop-blur-xl sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/15 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                  <Award className="h-4 w-4" /> Industry Recognition
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  2023 · Mumbai
                </span>
              </div>

              <h3 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {PROFILE.award.title}
              </h3>
              <div className="mt-2 font-mono text-xs uppercase tracking-[0.22em] text-accent">
                {PROFILE.award.subtitle}
              </div>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/85">
                {PROFILE.award.description}
              </p>
            </div>
          </GsapReveal>

          <GsapReveal delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border/70 bg-card/55 p-8 backdrop-blur-xl">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  <GraduationCap className="h-3.5 w-3.5 text-accent" /> Education
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">
                  {PROFILE.education.degree}
                </h3>
                <div className="mt-1.5 text-sm font-medium text-accent">
                  {PROFILE.education.institution}
                </div>
              </div>

              <div className="mt-8 border-t border-border/60 pt-5 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Graduated {PROFILE.education.year} · {PROFILE.education.details}
              </div>
            </div>
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}
