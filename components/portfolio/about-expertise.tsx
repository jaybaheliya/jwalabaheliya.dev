"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { CheckCircle2, GraduationCap, Grid3x3, Layers, Orbit, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CORE_TECHNOLOGIES, PROFILE } from "@/lib/resume-data";
import { GithubStats } from "@/components/github-stats";
import { PeriodicStack } from "./periodic-stack";
import { GsapReveal, SectionHeader } from "./section-shell";

import { ORBIT_DEFS, PLANET_META } from "@/components/three/tech-constellation";

const TechConstellation = dynamic(
  () => import("@/components/three/tech-constellation").then((m) => m.TechConstellation),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[430px] w-full items-center justify-center rounded-3xl border border-slate-800/80 bg-[#03060f] font-mono text-xs uppercase tracking-widest text-slate-400 sm:h-[490px]">
        Initializing NASA Stack Orrery...
      </div>
    ),
  },
);

const STRENGTHS = [
  {
    icon: Layers,
    title: "Design-to-Code Precision",
    desc: "Translating complex Figma & Adobe XD systems into pixel-accurate, reusable React, Next.js, and TypeScript components.",
  },
  {
    icon: Zap,
    title: "Performance Engineering",
    desc: "Relentless focus on Core Web Vitals, bundle budgets, and lazy media loading — delivering 20% faster load times and 15% higher retention.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Accessibility & QA",
    desc: "WCAG-conscious semantic HTML, keyboard navigation, and cross-browser fidelity for high-compliance BFSI & corporate brands.",
  },
] as const;

export function AboutSection() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <section id="about" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="01"
            eyebrow="About"
            title="Ten years turning complex design systems into"
            accentWord="fast production UI."
          />
        </GsapReveal>

        <div className="grid items-start gap-10 lg:grid-cols-[290px_1fr] lg:gap-14">
          {/* Portrait with subtle 3D pointer tilt */}
          <GsapReveal>
            <div
              onMouseMove={(e) => {
                if (window.matchMedia("(pointer: coarse)").matches) return;
                const r = e.currentTarget.getBoundingClientRect();
                const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
                const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
                setTilt({ x: rx, y: ry });
              }}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              className="group relative mx-auto w-full max-w-[280px] transition-transform duration-200 ease-out"
              style={{
                transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              <div
                aria-hidden
                className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-accent/35 via-sky-500/15 to-transparent opacity-65 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />
              <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/60 shadow-2xl backdrop-blur-md">
                <Image
                  src="/jwala-baheliya.jpg"
                  alt="Jwala Baheliya — Senior Frontend Developer"
                  width={560}
                  height={560}
                  className="aspect-square w-full object-cover grayscale transition-all duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background/95 via-background/40 to-transparent"
                />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-foreground">{PROFILE.name}</span>
                  <span className="text-accent">● Mumbai, IN</span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-border/60 bg-card/50 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                  <GraduationCap className="h-3.5 w-3.5" /> Education
                </div>
                <div className="mt-1.5 font-display text-sm font-semibold text-foreground">
                  {PROFILE.education.degree}
                </div>
                <div className="text-xs text-muted-foreground">
                  {PROFILE.education.institution} · {PROFILE.education.year} ({PROFILE.education.details})
                </div>
              </div>
            </div>
          </GsapReveal>

          {/* Editorial narrative + Quick Facts + 3 core engineering pillars */}
          <div className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <GsapReveal className="flex flex-col justify-between gap-5 rounded-3xl border border-border/65 bg-card/55 p-6 text-base leading-relaxed text-foreground/90 backdrop-blur-md sm:p-7">
                <div className="space-y-4">
                  <p>
                    Over the past <strong className="text-foreground">10 years</strong> (since July 2016), I have built deep mastery across <strong className="text-foreground">HTML5, CSS3, SCSS, and JavaScript ES6+</strong>—starting at Technofra, leading enterprise SaaS UI workflows at HRMantra (250K+ active employees), and shipping flagship brand platforms at <strong className="text-foreground">Bombay Design Centre</strong>.
                  </p>
                  <p>
                    Specializing in <strong className="text-foreground">React.js, Next.js, TypeScript, Material UI, shadcn/ui, Tailwind CSS, and Zustand</strong>, I translate Figma and Adobe XD design systems into accessible, maintainable interfaces engineered for Core Web Vitals and fast real-device loads.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <span className="font-mono text-[11px] italic text-muted-foreground">
                    &ldquo;From the first pixel to the last.&rdquo;
                  </span>
                  <span className="font-display text-lg font-bold tracking-tight text-accent">
                    — {PROFILE.name}
                  </span>
                </div>
              </GsapReveal>

              {/* Quick Facts & What I Am Recruiter Card */}
              <GsapReveal delay={0.06} className="rounded-3xl border border-border/65 bg-card/65 p-6 backdrop-blur-md sm:p-7">
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  Quick Facts
                </div>
                <dl className="mt-4 divide-y divide-border/50 text-xs sm:text-sm">
                  {[
                    ["Experience", "10 Years (Jul 2016 – Present)"],
                    ["Current Role", "Bombay Design Centre"],
                    ["Specialization", "React.js · Next.js · TypeScript"],
                    ["Location", "Mumbai, India · Remote"],
                    ["Recognition", "Kyoorius Design Award 2023"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {k}
                      </dt>
                      <dd className="text-right font-medium text-foreground">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-border/50 pt-4">
                  {["Senior Frontend Dev", "UI Engineer", "Design Systems", "Web Vitals"].map((roleTag) => (
                    <span
                      key={roleTag}
                      className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/70 px-2.5 py-1 font-mono text-[10px] text-foreground/90"
                    >
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      {roleTag}
                    </span>
                  ))}
                </div>
              </GsapReveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {STRENGTHS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <GsapReveal key={item.title} delay={idx * 0.08}>
                    <div className="h-full rounded-2xl border border-border/60 bg-card/45 p-5 backdrop-blur-md transition-colors hover:border-accent/55">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </GsapReveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExpertiseSection() {
  const [viewMode, setViewMode] = useState<"periodic" | "orrery">("periodic");
  const [selectedTech, setSelectedTech] = useState<string>(CORE_TECHNOLOGIES[0].name);
  const activeTech =
    CORE_TECHNOLOGIES.find((t) => t.name === selectedTech) ?? CORE_TECHNOLOGIES[0];
  const activePlanetMeta = PLANET_META[activeTech.name];
  const activeOrbit = ORBIT_DEFS[activePlanetMeta?.orbitIdx ?? 0];

  return (
    <section id="expertise" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeader
              index="02"
              eyebrow="Expertise & Stack"
              title="The periodic table of"
              accentWord="my stack."
              subtitle="Hover or click any technology element to inspect how I apply it across enterprise React, Next.js, TypeScript, UI systems, and AI workflows — or switch to the 3D Orrery."
            />

            <div className="mb-8 inline-flex shrink-0 self-start rounded-full border border-border/75 bg-card/70 p-1 backdrop-blur-md lg:mb-16">
              <button
                type="button"
                onClick={() => setViewMode("periodic")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider transition ${
                  viewMode === "periodic"
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Grid3x3 className="h-3.5 w-3.5" /> Periodic Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("orrery")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider transition ${
                  viewMode === "orrery"
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Orbit className="h-3.5 w-3.5" /> 3D Orrery
              </button>
            </div>
          </div>
        </GsapReveal>

        {viewMode === "periodic" ? (
          <GsapReveal>
            <PeriodicStack />
          </GsapReveal>
        ) : (
          /* Unified Mission Control Console: NASA 3D Orrery + Telemetry Inspector */
          <div className="grid gap-5 lg:grid-cols-[1.22fr_0.78fr] lg:items-stretch">
            <GsapReveal data-cursor="canvas">
              <TechConstellation selectedName={selectedTech} onSelect={setSelectedTech} />
            </GsapReveal>

            <GsapReveal
              delay={0.08}
              className="flex flex-col justify-between gap-5 rounded-3xl border border-blue-900/60 bg-[#0b1938] p-6 text-slate-100 shadow-[0_24px_80px_-24px_rgba(11,25,56,0.9)] sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: activePlanetMeta?.color ?? "#38bdf8",
                        boxShadow: `0 0 10px ${activePlanetMeta?.color ?? "#38bdf8"}`,
                      }}
                    />
                    Telemetry // Orbit 0{(activePlanetMeta?.orbitIdx ?? 0) + 1}
                  </span>
                  <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                    {activeTech.level}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {activeTech.name}
                </h3>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400">
                  {activeTech.category} · {activeOrbit?.label ?? "Core Stack"} ·{" "}
                  {activeOrbit?.r.toFixed(2) ?? "1.50"} AU
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {activeTech.detail}
                </p>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  <span>Lock Planetary Target</span>
                  <span>{CORE_TECHNOLOGIES.length} Nodes</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CORE_TECHNOLOGIES.map((tech) => {
                    const isActive = tech.name === selectedTech;
                    const meta = PLANET_META[tech.name];
                    return (
                      <button
                        key={tech.name}
                        type="button"
                        onClick={() => setSelectedTech(tech.name)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-all ${
                          isActive
                            ? "border-sky-400 bg-sky-400/15 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.28)]"
                            : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600 hover:text-white"
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: meta?.color ?? "#f5b041" }}
                        />
                        {tech.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-3.5 font-mono text-[10px] leading-relaxed text-slate-400">
                <Sparkles className="mr-1.5 inline h-3 w-3 text-amber-400" />
                Three.js / R3F is demonstrated here as creative R&amp;D; production enterprise stacks center on React, Next.js, TypeScript, MUI, shadcn/ui, Tailwind &amp; Zustand.
              </div>
            </GsapReveal>
          </div>
        )}

        {/* Compact Engineering Practices + Live GitHub Stats (no duplicate stack grid) */}
        <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
          <GsapReveal delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border/65 bg-card/55 p-6 backdrop-blur-md">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  Architecture &amp; Tooling Standards
                </div>
                <h3 className="mt-2 font-display text-xl font-bold tracking-tight">
                  Production Engineering Discipline
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Core workflow pillars paired with the Periodic Table above across every enterprise engagement.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  "Component Architecture",
                  "Core Web Vitals (LCP · CLS · INP)",
                  "WCAG Accessibility",
                  "Responsive Web Design",
                  "Cross-Browser QA",
                  "BEM Methodology",
                  "Figma & Adobe XD Handoff",
                  "Shopify Liquid",
                  "RESTful APIs",
                  "Git & GitHub",
                  "Vite & Webpack",
                ].map((practice) => (
                  <span
                    key={practice}
                    className="rounded-full border border-border/70 bg-background/65 px-3 py-1 font-mono text-[10.5px] text-foreground/90"
                  >
                    {practice}
                  </span>
                ))}
              </div>
            </div>
          </GsapReveal>

          <GsapReveal delay={0.14}>
            <GithubStats />
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}
