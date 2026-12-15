"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Briefcase, ExternalLink, Layers, X } from "lucide-react";
import { EXPERIENCE, SELECTED_CLIENTS } from "@/lib/resume-data";
import { PROJECTS, type Project } from "@/lib/projects";
import { GsapReveal, SectionHeader } from "./section-shell";

export function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = timelineRef.current;
    const line = lineRef.current;
    if (!wrap || !line || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 75%",
            end: "bottom 75%",
            scrub: true,
          },
        },
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="03"
            eyebrow="Career Timeline"
            title="10 years of shipping across"
            accentWord="three engineering chapters."
            subtitle="From consumer web foundations at Technofra and enterprise SaaS at HRMantra to flagship brand platforms at Bombay Design Centre."
          />
        </GsapReveal>

        <div ref={timelineRef} className="relative pl-6 sm:pl-10">
          {/* Background track + GSAP scrubbed progress line */}
          <div
            aria-hidden
            className="absolute bottom-2 left-2 top-2 w-px bg-border/60 sm:left-3"
          />
          <div
            ref={lineRef}
            aria-hidden
            className="absolute bottom-2 left-2 top-2 w-px origin-top bg-gradient-to-b from-accent via-accent to-sky-400 sm:left-3"
          />

          <ol className="space-y-8">
            {EXPERIENCE.map((item, idx) => (
              <GsapReveal key={item.company} delay={idx * 0.08}>
                <li className="relative rounded-3xl border border-border/70 bg-card/45 p-6 backdrop-blur-xl transition-colors hover:border-accent/55 sm:p-8">
                  <span
                    aria-hidden
                    className="absolute -left-[22px] top-8 h-3.5 w-3.5 rounded-full border-2 border-background bg-accent shadow-[0_0_16px_var(--accent)] sm:-left-[34px]"
                  />

                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                          <Briefcase className="h-3 w-3" /> {item.duration}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                          {item.location}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                        {item.company}
                      </h3>
                      <div className="mt-1 font-mono text-xs uppercase tracking-[0.22em] text-foreground/80">
                        {item.role}
                      </div>
                    </div>

                    <div className="rounded-full border border-border/70 bg-background/60 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                      {item.period}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm leading-relaxed text-foreground/85 sm:text-[15px]">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-border/50 pt-5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </li>
              </GsapReveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ProjectCard3D({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: (p: Project) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      onMouseMove={(e) => {
        if (window.matchMedia("(pointer: coarse)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        setTilt({
          rx: (py - 0.5) * -7,
          ry: (px - 0.5) * 7,
          gx: px * 100,
          gy: py * 100,
        });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      aria-label={`Inspect case study: ${project.title}`}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card/55 p-6 text-left backdrop-blur-xl transition-all duration-200 ease-out hover:border-accent/70 focus-visible:border-accent focus-visible:outline-none sm:p-8"
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
    >
      {/* Dynamic pointer specular highlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, ${project.accentHex}1f, transparent 60%)`,
        }}
      />

      {/* Architectural brand header bar (authentic, zero fabricated stock images) */}
      <div className="relative mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/65 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: project.accentHex, boxShadow: `0 0 12px ${project.accentHex}` }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {project.tag}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {project.year}
        </span>
      </div>

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
            {project.sector}
          </div>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {project.title}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/70 bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors group-hover:border-accent group-hover:text-accent">
          Inspect <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>

      <dl className="relative mt-5 space-y-3.5 text-sm leading-relaxed">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Challenge
          </dt>
          <dd className="mt-1 text-foreground/85">{project.problem}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Engineering Approach
          </dt>
          <dd className="mt-1 text-foreground/85">{project.solution}</dd>
        </div>
      </dl>

      <div className="relative mt-auto pt-6">
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border/70 bg-background/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

export function SelectedWorkSection() {
  const [active, setActive] = useState<Project | null>(null);

  return (
    <section id="work" className="border-b border-border/50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="04"
            eyebrow="Selected Work"
            title="Enterprise platforms shipped for"
            accentWord="category leaders."
            subtitle="Real production engagements across real estate, BFSI, conglomerates, and D2C retail. Click any card for architecture notes, outcomes, and verified live URLs."
          />
        </GsapReveal>

        <div className="grid gap-6 lg:grid-cols-2">
          {PROJECTS.map((project, idx) => (
            <GsapReveal key={project.slug} delay={(idx % 2) * 0.08} className="flex">
              <ProjectCard3D project={project} onSelect={setActive} />
            </GsapReveal>
          ))}
        </div>

        {/* Full Client Roster */}
        <GsapReveal delay={0.12} className="mt-14 rounded-3xl border border-border/70 bg-card/40 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-accent">
                Enterprise Client Index
              </div>
              <h3 className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">
                Additional Brands &amp; Live Shipped Platforms
              </h3>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {SELECTED_CLIENTS.length} Verified Brands
            </span>
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {SELECTED_CLIENTS.map((client) => (
              <a
                key={client.name}
                href={client.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-center justify-between rounded-2xl border border-border/60 bg-background/55 px-4 py-3 text-sm font-medium text-foreground/90 transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent"
              >
                <span className="truncate">{client.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-accent" />
              </a>
            ))}
          </div>
        </GsapReveal>
      </div>

      <ProjectDepthModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}

function ProjectDepthModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-background/80 p-3 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="slide-up-fade relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full border border-border/70 bg-background/80 text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Architectural typographic specimen header — authentic, zero fake screenshots */}
          <div
            className="relative overflow-hidden border-b border-border/70 px-6 py-10 sm:px-10 sm:py-12"
            style={{
              background: `radial-gradient(circle at 85% 20%, ${project.accentHex}26, transparent 55%), linear-gradient(135deg, rgba(15,23,42,0.9), rgba(9,13,22,0.95))`,
            }}
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-accent">
              <span>{project.tag}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{project.sector}</span>
            </div>
            <h3
              id="project-modal-title"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              {project.title}
            </h3>
            <div className="mt-2 font-mono text-xs uppercase tracking-widest text-slate-300">
              {project.role} · {project.year}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.architectureFocus.map((focus) => (
                <span
                  key={focus}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200"
                >
                  <Layers className="h-3 w-3 text-accent" /> {focus}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-[1.45fr_1fr]">
            <div className="space-y-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Challenge
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/90">
                  {project.problem}
                </p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Engineering Execution
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/90">
                  {project.solution}
                </p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Key Outcomes
                </div>
                <ul className="mt-3 space-y-2.5 text-[15px] text-foreground/90">
                  {project.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-2.5">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="space-y-6 rounded-2xl border border-border/60 bg-background/50 p-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Technology Stack
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border/70 bg-card/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border/60 pt-5 font-mono text-[11px] uppercase tracking-widest">
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-between rounded-xl border border-accent/50 bg-accent/15 px-3.5 py-2.5 text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <span>Visit Live Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {project.links.secondary && (
                  <a
                    href={project.links.secondary}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5 text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <span>{project.links.secondaryLabel ?? "Related Site"}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                <Link
                  href={`/work/${project.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5 text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
                >
                  <span>Dedicated Case Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
