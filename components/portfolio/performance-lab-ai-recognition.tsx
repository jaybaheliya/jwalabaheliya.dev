"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Award, Bot, Cpu, Gauge, GraduationCap, Layers, Palette, Sliders, Sparkles, Waves } from "lucide-react";
import {
  AI_WORKFLOW_TOOLS,
  PERFORMANCE_METRICS,
  PROFILE,
} from "@/lib/resume-data";
import type {
  ParticleColorMode,
  ParticleInteractionMode,
  ParticleShape,
  ParticleStyle,
} from "@/components/three/particle-portrait";
import { GsapReveal, SectionHeader } from "./section-shell";

const ParticlePortraitCanvas = dynamic(
  () => import("@/components/three/particle-portrait").then((m) => m.ParticlePortraitCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-3xl border border-slate-800/80 bg-[#040710] font-mono text-xs uppercase tracking-widest text-slate-400 sm:h-[500px]">
        Sampling Portrait Particles...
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

const INTERACTION_MODES: { id: ParticleInteractionMode; label: string; desc: string }[] = [
  {
    id: "repel",
    label: "Repel & Vortex",
    desc: "Cursor parts facial particles with radial displacement and tangential curl swirl.",
  },
  {
    id: "attract",
    label: "Magnetic Depth Lift",
    desc: "Pulls nearby particles toward your cursor and extrudes them forward in 3D Z-space.",
  },
  {
    id: "ripple",
    label: "Harmonic Wave",
    desc: "Projects concentric standing ripples across the luminance-extruded portrait mesh.",
  },
];

const COLOR_MODES: { id: ParticleColorMode; label: string; dot: string }[] = [
  { id: "photo", label: "Photo", dot: "#f8fafc" },
  { id: "fire", label: "Fire", dot: "#f59e0b" },
  { id: "neon", label: "Neon", dot: "#38bdf8" },
  { id: "aurora", label: "Aurora", dot: "#34d399" },
];

const PARTICLE_SHAPES: { id: ParticleShape; label: string }[] = [
  { id: "portrait", label: "Portrait" },
  { id: "sphere", label: "Sphere" },
  { id: "torus", label: "Torus" },
  { id: "galaxy", label: "Galaxy" },
  { id: "cube", label: "Cube" },
  { id: "wave", label: "Wave" },
];

const PARTICLE_STYLES: { id: ParticleStyle; label: string; hint: string }[] = [
  { id: "stardust", label: "HD Dots", hint: "Razor-sharp" },
  { id: "matrix", label: "Matrix", hint: "LED micro-tiles" },
  { id: "rings", label: "Holo Rings", hint: "Vector rings" },
  { id: "sparks", label: "Sparks", hint: "Diamond shards" },
];

export function CreativeEngineeringSection() {
  const [targetShape, setTargetShape] = useState<ParticleShape>("portrait");
  const [interactionMode, setInteractionMode] = useState<ParticleInteractionMode>("repel");
  const [colorMode, setColorMode] = useState<ParticleColorMode>("photo");
  const [particleStyle, setParticleStyle] = useState<ParticleStyle>("stardust");
  const [force, setForce] = useState(1.0);
  const [turbulence, setTurbulence] = useState(0.5);
  const [pointSize, setPointSize] = useState(1.0);
  const [depthRelief, setDepthRelief] = useState(1.0);
  const [waveTrigger, setWaveTrigger] = useState(0);
  const [particleCount, setParticleCount] = useState<number | null>(null);

  const cycleNextShape = () => {
    const idx = PARTICLE_SHAPES.findIndex((s) => s.id === targetShape);
    setTargetShape(PARTICLE_SHAPES[(idx + 1) % PARTICLE_SHAPES.length].id);
  };

  return (
    <section id="creative-lab" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="06"
            eyebrow="Creative Engineering · GPU Particle Morph"
            title="Custom GLSL shaders, interactive portrait particles, and"
            accentWord="real-time 3D morphing."
            subtitle="Demonstrated directly in this portfolio by segmenting my portrait from its studio background into thousands of crisp 3D GPU points that swirl-morph into geometric forms via Quadratic Bézier shaders — complementing 10 years of senior frontend engineering across enterprise web applications."
          />
        </GsapReveal>

        <div className="grid gap-5 lg:grid-cols-[1.22fr_0.78fr] lg:items-stretch">
          <GsapReveal data-cursor="canvas" className="flex">
            <ParticlePortraitCanvas
              targetShape={targetShape}
              interactionMode={interactionMode}
              colorMode={colorMode}
              particleStyle={particleStyle}
              force={force}
              turbulence={turbulence}
              pointSize={pointSize}
              depthRelief={depthRelief}
              waveTrigger={waveTrigger}
              onParticleCount={setParticleCount}
            />
          </GsapReveal>

          <GsapReveal
            delay={0.08}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-800/80 bg-[#070b14] p-6 text-slate-100 shadow-[0_24px_80px_-24px_rgba(2,6,23,0.9)] sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" /> Portrait &amp; Shape Morph
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                  {particleCount ? `${Math.round(particleCount / 1000)}K Points` : "60 FPS · GLSL"}
                </span>
              </div>
              <h3 className="mt-3.5 font-display text-2xl font-bold tracking-tight text-white">
                Crisp Pixel-to-3D Morph Engine
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                Morph seamlessly between my segmented portrait and 3D formations, or switch GLSL particle geometries and palettes in real time.
              </p>

              {/* 3D Morph Target Shapes */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  <span>3D Morph Target</span>
                  <span className="text-amber-300">Bezier Swirl</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PARTICLE_SHAPES.map((shape) => {
                    const active = shape.id === targetShape;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => setTargetShape(shape.id)}
                        className={`rounded-xl border px-2.5 py-2 font-mono text-[10px] uppercase tracking-wider transition ${
                          active
                            ? "border-sky-400 bg-sky-400/18 font-semibold text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.22)]"
                            : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white"
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Particle Shape / Render Style */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  <span>Particle Geometry Style</span>
                  <span className="text-sky-300">4 GLSL Shaders</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PARTICLE_STYLES.map((s) => {
                    const active = s.id === particleStyle;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setParticleStyle(s.id)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-amber-400 bg-amber-400/15 text-white"
                            : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-amber-300">
                          {s.label}
                        </div>
                        <div className="text-[11px] text-slate-400">{s.hint}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interaction Mode Switcher */}
              <div className="mt-4 grid grid-cols-3 gap-1.5">
                {INTERACTION_MODES.map((m) => {
                  const active = m.id === interactionMode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setInteractionMode(m.id)}
                      title={m.desc}
                      className={`rounded-xl border px-2 py-2 text-center font-mono text-[10px] uppercase tracking-wider transition-all ${
                        active
                          ? "border-sky-400 bg-sky-400/15 font-semibold text-sky-200"
                          : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white"
                      }`}
                    >
                      {m.label.split(" ")[0]}
                    </button>
                  );
                })}
              </div>

              {/* Color Grading Presets */}
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  <Palette className="h-3.5 w-3.5 text-amber-400" /> Color Palette
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {COLOR_MODES.map((c) => {
                    const active = c.id === colorMode;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColorMode(c.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 font-mono text-[10px] uppercase tracking-wider transition ${
                          active
                            ? "border-amber-400 bg-amber-400/15 text-amber-200"
                            : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: c.dot }}
                        />
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sliders & Actions */}
            <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="particle-size"
                  className="font-mono text-[10.5px] uppercase tracking-wider text-slate-300"
                >
                  Point Size ({pointSize.toFixed(1)}x)
                </label>
                <input
                  id="particle-size"
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={pointSize}
                  onChange={(e) => setPointSize(Number(e.target.value))}
                  className="w-32 accent-amber-400"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="particle-depth"
                  className="font-mono text-[10.5px] uppercase tracking-wider text-slate-300"
                >
                  3D Depth Relief ({depthRelief.toFixed(1)}x)
                </label>
                <input
                  id="particle-depth"
                  type="range"
                  min={0.0}
                  max={2.4}
                  step={0.1}
                  value={depthRelief}
                  onChange={(e) => setDepthRelief(Number(e.target.value))}
                  className="w-32 accent-sky-400"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="particle-force"
                  className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-slate-300"
                >
                  <Sliders className="h-3 w-3 text-amber-400" /> Force ({force.toFixed(1)}x)
                </label>
                <input
                  id="particle-force"
                  type="range"
                  min={0.2}
                  max={1.8}
                  step={0.1}
                  value={force}
                  onChange={(e) => setForce(Number(e.target.value))}
                  className="w-32 accent-sky-400"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="particle-drift"
                  className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-slate-300"
                >
                  <Waves className="h-3 w-3 text-sky-400" /> Drift ({turbulence.toFixed(2)})
                </label>
                <input
                  id="particle-drift"
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={turbulence}
                  onChange={(e) => setTurbulence(Number(e.target.value))}
                  className="w-32 accent-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={cycleNextShape}
                  className="rounded-full border border-amber-400/60 bg-amber-400/15 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-200 transition hover:bg-amber-400 hover:text-slate-950"
                >
                  Morph Next Shape
                </button>
                <button
                  type="button"
                  onClick={() => setWaveTrigger((n) => n + 1)}
                  className="rounded-full border border-sky-400/50 bg-sky-400/15 px-3.5 py-2 font-mono text-[10px] uppercase tracking-widest text-sky-200 transition hover:bg-sky-400/25"
                >
                  Pulse Shockwave
                </button>
              </div>
            </div>
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}

const DECK_TRANSFORMS = [
  { x: 0, y: 0, rotate: 0, scale: 1, z: 40, opacity: 1 },
  { x: 24, y: 14, rotate: 2.5, scale: 0.96, z: 30, opacity: 0.95 },
  { x: 44, y: 28, rotate: 5, scale: 0.92, z: 20, opacity: 0.85 },
  { x: -14, y: 36, rotate: -2, scale: 0.88, z: 10, opacity: 0.75 },
] as const;

export function AIWorkflowSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const draggedRef = useRef(false);
  const total = AI_WORKFLOW_TOOLS.length;
  const activeTool = AI_WORKFLOW_TOOLS[activeIdx];

  const stepDeck = (dir: 1 | -1) => {
    setActiveIdx((prev) => (prev + dir + total) % total);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    startXRef.current = e.clientX;
    draggedRef.current = false;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 6) {
      draggedRef.current = true;
    }
    setDragX(Math.max(-180, Math.min(180, dx)));
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    if (Math.abs(dragX) >= 55) {
      stepDeck(dragX < 0 ? 1 : -1);
    }
    setDragX(0);
    setIsDragging(false);
  };

  return (
    <section id="ai-workflow" className="overflow-x-clip border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <GsapReveal>
            <div>
              <SectionHeader
                index="06"
                eyebrow="AI-Augmented Engineering"
                title="Modern delivery velocity with"
                accentWord="AI-assisted workflows."
                subtitle="Combining 10 years of senior frontend judgment with Claude, ChatGPT, GitHub Copilot, and Figma MCP Server to move from design system to verified TypeScript faster."
              />

              <div className="flex flex-wrap gap-2">
                {AI_WORKFLOW_TOOLS.map((tool, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-all ${
                        isActive
                          ? "border-foreground bg-foreground text-background shadow-sm"
                          : "border-border/80 bg-card/70 text-foreground/80 hover:border-accent/60 hover:text-accent"
                      }`}
                    >
                      <span>0{idx + 1}</span>
                      <span>{tool.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-3xl border border-border/70 bg-card/60 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                    Active Stack Tool · 0{activeIdx + 1} / 0{total}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDeck(1)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-accent"
                  >
                    Cycle Deck <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 font-display text-xl font-bold text-foreground">
                  {activeTool.name} — {activeTool.role}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {activeTool.description}
                </p>
              </div>
            </div>
          </GsapReveal>

          <GsapReveal delay={0.08}>
            <div className="mx-auto w-full max-w-[440px]">
              <div
                role="region"
                aria-label="Swipable AI workflow stack"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") stepDeck(1);
                  if (e.key === "ArrowLeft") stepDeck(-1);
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                className={`relative flex h-[360px] w-full touch-pan-y select-none items-center justify-center outline-none sm:h-[385px] ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                {AI_WORKFLOW_TOOLS.map((tool, idx) => {
                  const offset = (idx - activeIdx + total) % total;
                  const isFront = offset === 0;
                  const pose = DECK_TRANSFORMS[offset];
                  const Icon = idx === 3 ? Layers : idx === 2 ? Cpu : Bot;

                  const swipeProgress = Math.min(1, Math.abs(dragX) / 110);
                  const tx = isFront ? dragX : pose.x - swipeProgress * (offset === 1 ? 14 : 6);
                  const ty = isFront ? Math.abs(dragX) * 0.06 : pose.y - swipeProgress * 5;
                  const rot = isFront ? dragX * 0.05 : pose.rotate * (1 - swipeProgress * 0.35);
                  const sc = isFront ? 1 : pose.scale + swipeProgress * 0.02;

                  return (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => {
                        if (draggedRef.current) return;
                        if (isFront) {
                          stepDeck(1);
                        } else {
                          setActiveIdx(idx);
                        }
                      }}
                      aria-pressed={isFront}
                      style={{
                        zIndex: pose.z,
                        opacity: isFront ? Math.max(0.7, 1 - swipeProgress * 0.25) : pose.opacity,
                        transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${sc})`,
                      }}
                      className={`absolute left-2 right-10 top-3 flex h-[310px] flex-col justify-between rounded-3xl border p-6 text-left shadow-xl sm:left-4 sm:right-14 sm:h-[330px] sm:p-7 ${
                        isDragging && isFront
                          ? "transition-none"
                          : "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      } ${
                        isFront
                          ? "border-foreground/20 bg-foreground text-background shadow-2xl"
                          : "border-border/80 bg-card/95 text-foreground backdrop-blur-xl hover:border-accent/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${
                              isFront
                                ? "border-background/20 bg-background/10 text-background"
                                : "border-accent/35 bg-accent/10 text-accent"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span
                            className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${
                              isFront
                                ? "border-background/20 bg-background/10 text-background/85"
                                : "border-border/70 text-muted-foreground"
                            }`}
                          >
                            {tool.tag}
                          </span>
                        </div>

                        <div
                          className={`mt-6 font-mono text-[10px] uppercase tracking-[0.24em] ${
                            isFront ? "text-background/70" : "text-accent"
                          }`}
                        >
                          0{idx + 1} · {tool.role}
                        </div>
                        <h3 className="mt-1.5 font-display text-3xl font-bold tracking-tight">
                          {tool.name}
                        </h3>
                      </div>

                      <div>
                        <p
                          className={`text-sm leading-relaxed ${
                            isFront ? "text-background/85" : "text-muted-foreground"
                          }`}
                        >
                          {tool.description}
                        </p>
                        <div
                          className={`mt-4 flex items-center justify-between border-t pt-3 font-mono text-[10px] uppercase tracking-widest ${
                            isFront
                              ? "border-background/15 text-background/65"
                              : "border-border/60 text-muted-foreground"
                          }`}
                        >
                          <span>{isFront ? "Swipe or drag card" : "Click to bring front"}</span>
                          <span>Human-Reviewed TS</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between px-4">
                <div className="flex items-center gap-1.5">
                  {AI_WORKFLOW_TOOLS.map((tool, idx) => (
                    <button
                      key={tool.name}
                      type="button"
                      aria-label={`Show ${tool.name}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIdx ? "w-6 bg-accent" : "w-1.5 bg-border hover:bg-muted-foreground"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous AI tool card"
                    onClick={() => stepDeck(-1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-card/70 text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next AI tool card"
                    onClick={() => stepDeck(1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-card/70 text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </GsapReveal>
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
            index="07"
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
