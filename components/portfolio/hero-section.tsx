"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Download, FileText, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { Magnetic } from "@/components/magnetic";
import { PROFILE, SELECTED_CLIENTS } from "@/lib/resume-data";
import { downloadResumePdf } from "@/lib/download-resume-pdf";
import { smoothScrollTo } from "./section-shell";
import { toast } from "sonner";

const HeroThreeScene = dynamic(
  () => import("@/components/three/hero-scene").then((m) => m.HeroThreeScene),
  { ssr: false },
);

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await downloadResumePdf();
      toast.success("Resume PDF downloaded");
    } catch {
      toast.error("Could not generate PDF. Opening printable resume.");
      window.location.href = "/resume";
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip pt-20 sm:pt-24"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 75% 65% at 50% 40%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 40%, black, transparent)",
        }}
      />

      {/* Desktop full-hero 3D stage: allows dragging the hanging ID card freely across the entire hero without clipping! */}
      <div className="hidden lg:block">
        <HeroThreeScene fullHeroOverlay />
      </div>

      <div className="pointer-events-none relative z-20 mx-auto my-auto grid w-full max-w-[1440px] items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8 lg:px-10 lg:py-8">
        {/* Left: 5-second Recruiter Clarity Column */}
        <div className="min-w-0">
          <div data-hero-stagger className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent sm:text-[11px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              10 Years Experience · Senior Frontend
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-md sm:text-[11px]">
              <MapPin className="h-3 w-3 text-accent" /> {PROFILE.location}
            </span>
          </div>

          <div
            data-hero-stagger
            className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground"
          >
            {PROFILE.name} · React.js · Next.js · TypeScript · UI Engineer
          </div>

          <h1
            data-hero-stagger
            className="font-display text-[2.35rem] font-bold leading-[0.98] tracking-tight sm:text-5xl lg:text-[3.5rem] xl:text-[4.15rem]"
          >
            Senior Frontend Developer crafting{" "}
            <span className="bg-gradient-to-r from-accent via-amber-200 to-sky-400 bg-clip-text text-transparent">
              high-performance
            </span>{" "}
            enterprise UI.
          </h1>

          <p
            data-hero-stagger
            className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-[17px]"
          >
            {PROFILE.summary} Shipped for{" "}
            <span className="text-foreground">Godrej, Kotak Investment Banking, Tata Chemicals, Rustomjee, Shapoorji Pallonji &amp; VIP Bags</span>.
          </p>

          {/* Compact verified impact strip — visible above the fold */}
          <div
            data-hero-stagger
            className="mt-5 grid max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {[
              { k: "10 Yrs", v: "Frontend Craft" },
              { k: "20%", v: "Faster Load" },
              { k: "90+", v: "Lighthouse" },
              { k: "15%", v: "Retention Lift" },
            ].map((stat) => (
              <div
                key={stat.v}
                className="rounded-2xl border border-border/60 bg-card/45 px-3.5 py-2.5 backdrop-blur-md"
              >
                <div className="font-display text-lg font-bold text-accent sm:text-xl">
                  {stat.k}
                </div>
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  {stat.v}
                </div>
              </div>
            ))}
          </div>

          {/* Primary CTAs — pointer-events-auto so buttons stay clickable over the full-hero 3D canvas */}
          <div data-hero-stagger className="pointer-events-auto mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo("work");
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02] sm:px-6"
              >
                Selected Work <ArrowRight className="h-4 w-4" />
              </a>
            </Magnetic>

            <Magnetic>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/60 bg-accent/15 px-5 py-2.5 text-sm font-semibold text-accent backdrop-blur-md transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Download className="h-4 w-4" />
                {downloading ? "Exporting..." : "Download Resume"}
              </button>
            </Magnetic>

            <Link
              href="/resume"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2.5 text-sm font-medium text-foreground backdrop-blur-md transition-colors hover:border-accent/60"
            >
              <FileText className="h-4 w-4 text-muted-foreground" />
              Interactive CV
            </Link>
          </div>

          {/* Direct Recruiter Links */}
          <div data-hero-stagger className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-foreground/85 transition-colors hover:border-accent hover:text-accent"
            >
              <Linkedin className="h-3.5 w-3.5" /> LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-foreground/85 transition-colors hover:border-accent hover:text-accent"
            >
              <Github className="h-3.5 w-3.5" /> GitHub
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-foreground/85 transition-colors hover:border-accent hover:text-accent"
            >
              <Mail className="h-3.5 w-3.5" /> {PROFILE.email}
            </a>
          </div>
        </div>

        {/* Mobile/Tablet fallback slot (desktop uses full-hero overlay above) */}
        <div className="pointer-events-auto w-full lg:hidden">
          <HeroThreeScene />
        </div>
        <div className="hidden lg:block" aria-hidden />
      </div>

      {/* Bottom Client Trust Marquee */}
      <ClientTrustMarquee />
    </section>
  );
}

function ClientTrustMarquee() {
  const marqueeClients = useMemo(
    () => [...SELECTED_CLIENTS.slice(0, 12), ...SELECTED_CLIENTS.slice(0, 12)],
    [],
  );

  return (
    <div
      aria-label="Selected enterprise brands"
      className="relative z-20 border-y border-border/60 bg-card/30 py-4 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden">
          <div className="marquee">
            {marqueeClients.map((brand, idx) => (
              <span
                key={`${brand.name}-${idx}`}
                className="font-display text-base font-semibold tracking-tight text-muted-foreground/80 sm:text-lg"
              >
                {brand.name}
                <span className="mx-5 text-accent">◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
