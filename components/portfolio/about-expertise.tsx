"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { GraduationCap, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CORE_TECHNOLOGIES, PROFILE, SKILL_GROUPS } from "@/lib/resume-data";
import { GithubStats } from "@/components/github-stats";
import { GsapReveal, SectionHeader } from "./section-shell";

const TechConstellation = dynamic(
  () => import("@/components/three/tech-constellation").then((m) => m.TechConstellation),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full items-center justify-center rounded-3xl border border-border/70 bg-card/50 font-mono text-xs uppercase tracking-widest text-muted-foreground sm:h-[430px]">
        Loading 3D Stack Constellation...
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
    desc: "Relentless focus on Core Web Vitals, bundle budgets, and lazy media loading — sustaining 90+ Lighthouse scores.",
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
                <img
                  src="/jwala-baheliya.jpg"
                  alt="Jwala Baheliya — Senior Frontend Developer"
                  width={560}
                  height={560}
                  loading="lazy"
                  decoding="async"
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

          {/* Editorial narrative + 3 core engineering pillars */}
          <div className="space-y-8">
            <GsapReveal className="grid gap-6 text-base leading-relaxed text-foreground/90 md:grid-cols-2 md:text-[17px]">
              <p>
                Over the past <strong className="text-foreground">10 years</strong> (since July 2016), I have evolved from building responsive multi-device interfaces at Technofra and leading enterprise SaaS UI workflows at HRMantra (serving 250K+ active employees) to engineering high-craft digital platforms at <strong className="text-foreground">Bombay Design Centre</strong>.
              </p>
              <p>
                My strength sits at the intersection of <strong className="text-foreground">UI engineering and frontend architecture</strong>: partnering closely with designers and backend teams to turn Figma and Adobe XD systems into accessible, maintainable React.js, Next.js, and TypeScript applications that ship cleanly and convert.
              </p>
            </GsapReveal>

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
  const [selectedTech, setSelectedTech] = useState<string>(CORE_TECHNOLOGIES[0].name);
  const activeTech =
    CORE_TECHNOLOGIES.find((t) => t.name === selectedTech) ?? CORE_TECHNOLOGIES[0];

  return (
    <section id="expertise" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="02"
            eyebrow="Expertise & Stack"
            title="Interactive technology architecture across"
            accentWord="10 years of craft."
            subtitle="Explore the 3D technology constellation or select any capability below to inspect how it fits into my production and creative workflow."
          />
        </GsapReveal>

        {/* Interactive 3D Visualization + Inspector */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
          <GsapReveal data-cursor="canvas">
            <TechConstellation selectedName={selectedTech} onSelect={setSelectedTech} />
          </GsapReveal>

          <GsapReveal delay={0.08} className="flex flex-col justify-between gap-5 rounded-3xl border border-border/70 bg-card/55 p-6 backdrop-blur-xl sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  Selected Capability
                </span>
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  {activeTech.level}
                </span>
              </div>

              <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground">
                {activeTech.name}
              </h3>
              <div className="mt-1 font-mono text-xs uppercase tracking-widest text-accent">
                {activeTech.category}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {activeTech.detail}
              </p>
            </div>

            <div>
              <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Quick Select Technology
              </div>
              <div className="flex flex-wrap gap-2">
                {CORE_TECHNOLOGIES.map((tech) => {
                  const isActive = tech.name === selectedTech;
                  return (
                    <button
                      key={tech.name}
                      type="button"
                      onClick={() => setSelectedTech(tech.name)}
                      className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-all ${
                        isActive
                          ? "border-accent bg-accent text-accent-foreground shadow-sm"
                          : "border-border/70 bg-background/50 text-foreground/80 hover:border-accent/60 hover:text-foreground"
                      }`}
                    >
                      {tech.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/50 p-3.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                <Sparkles className="h-3.5 w-3.5" /> Transparency Note
              </span>
              <p className="mt-1 leading-relaxed">
                Three.js, React Three Fiber, and Drei are creative engineering capabilities demonstrated through this portfolio; enterprise client production centers on React.js, Next.js, TypeScript, Material UI, shadcn/ui, Tailwind CSS, Zustand, GSAP, Lottie, HTML5, and SCSS.
              </p>
            </div>
          </GsapReveal>
        </div>

        {/* Structured Skill Matrix + Live GitHub Stats */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((group, idx) => (
            <GsapReveal key={group.title} delay={idx * 0.06}>
              <div className="flex h-full flex-col rounded-3xl border border-border/60 bg-card/45 p-6 backdrop-blur-md transition-colors hover:border-accent/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                    {group.title}
                  </span>
                  <span className="rounded-full border border-border/70 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    {group.badge}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs text-foreground/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </GsapReveal>
          ))}

          <GsapReveal delay={0.24} className="md:col-span-2 lg:col-span-2">
            <GithubStats />
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}
