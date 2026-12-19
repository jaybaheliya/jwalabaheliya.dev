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
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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

      {/* Monumental editorial watermark backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-16 z-0 hidden select-none justify-center overflow-hidden lg:flex"
      >
        <span className="whitespace-nowrap font-display text-[13vw] font-extrabold leading-none tracking-tighter text-foreground/[0.032] dark:text-foreground/[0.03]">
          JWALA BAHELIYA
        </span>
      </div>

      {/* Desktop full-hero 3D stage: single WebGL canvas mounted conditionally to save GPU context */}
      {isDesktop === true && <HeroThreeScene fullHeroOverlay />}

      <div className="pointer-events-none relative z-20 mx-auto my-auto grid w-full max-w-[1440px] items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8 lg:px-10 lg:py-8">
        {/* Left: 5-second Recruiter Clarity Column */}
        <div className="min-w-0">
          <div data-hero-stagger className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent sm:text-[11px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              10 Years Experience · Senior Frontend Developer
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
            className="text-balance font-display text-[2.2rem] font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.4rem] xl:text-[4rem]"
          >
            Senior Frontend Developer building{" "}
            <span className="whitespace-nowrap bg-gradient-to-r from-accent via-sky-500 to-indigo-600 bg-clip-text text-transparent dark:from-accent dark:via-amber-200 dark:to-sky-400">
              high-performance
            </span>{" "}
            enterprise web apps.
          </h1>

          <p
            data-hero-stagger
            className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-[17px]"
          >
            {PROFILE.summary} Shipped for{" "}
            <span className="text-foreground">Godrej, Kotak Investment Banking, Tata Chemicals, Rustomjee, Shapoorji Pallonji &amp; VIP Bags</span>.
          </p>

          {/* Compact verified impact strip — uniform single-line labels */}
          <div
            data-hero-stagger
            className="mt-5 grid max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {[
              { k: "10 Yrs", v: "Frontend Craft" },
              { k: "15+", v: "Enterprise Brands" },
              { k: "15%", v: "Retention Lift" },
              { k: "20%", v: "Faster Load" },
            ].map((stat) => (
              <div
                key={stat.v}
                className="flex h-full flex-col justify-center rounded-2xl border border-border/60 bg-card/45 px-3.5 py-2.5 backdrop-blur-md"
              >
                <div className="font-display text-lg font-bold text-accent sm:text-xl">
                  {stat.k}
                </div>
                <div className="whitespace-nowrap font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  {stat.v}
                </div>
              </div>
            ))}
          </div>

          {/* Primary CTAs — full-width thumb-friendly on mobile, inline on sm+ */}
          <div data-hero-stagger className="pointer-events-auto mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Magnetic className="w-full sm:w-auto">
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo("work");
                }}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02] sm:min-h-11 sm:w-auto sm:px-6"
              >
                Selected Work <ArrowRight className="h-4 w-4" />
              </a>
            </Magnetic>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloading}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-accent/60 bg-accent/15 px-4 py-2.5 text-xs font-semibold text-accent backdrop-blur-md transition-colors hover:bg-accent hover:text-accent-foreground sm:w-auto sm:px-5 sm:text-sm"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span className="truncate">{downloading ? "Exporting..." : "Resume PDF"}</span>
                </button>
              </Magnetic>

              <Link
                href="/resume"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2.5 text-xs font-medium text-foreground backdrop-blur-md transition-colors hover:border-accent/60 sm:w-auto sm:text-sm"
              >
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">Interactive CV</span>
              </Link>
            </div>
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

        {/* Mobile/Tablet 3D stage (only mounted below lg so only 1 WebGL Canvas runs) */}
        {isDesktop === false && (
          <div className="pointer-events-auto w-full lg:hidden">
            <HeroThreeScene />
          </div>
        )}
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
