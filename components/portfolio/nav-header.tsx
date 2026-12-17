"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { MumbaiClock } from "@/components/mumbai-clock";
import { Magnetic } from "@/components/magnetic";
import { PROFILE } from "@/lib/resume-data";
import { downloadResumePdf } from "@/lib/download-resume-pdf";
import { smoothScrollTo } from "./section-shell";
import { toast } from "sonner";

export const NAV_SECTIONS = [
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "performance", label: "Performance" },
  { id: "creative-lab", label: "3D Lab" },
  { id: "contact", label: "Contact" },
];

export function NavHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleDownloadResume = async () => {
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/60 bg-background/80 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex min-w-0 items-center gap-2.5 font-display text-base font-bold tracking-tight sm:text-lg"
          >
            <Image
              src="/favicon.png"
              alt="Jwala Baheliya monogram"
              width={30}
              height={30}
              priority
              className="h-7 w-7 shrink-0 rounded-lg border border-border/70 bg-card/80 p-0.5 dark:invert"
            />
            <span className="truncate">
              Jwala<span className="text-accent">.</span>
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground lg:flex"
          >
            {NAV_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo(s.id);
                }}
                className="transition-colors hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
            <Link href="/resume" className="text-foreground/90 transition-colors hover:text-accent">
              Resume
            </Link>
            <Link href="/toolkit" className="transition-colors hover:text-accent">
              Toolkit
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <MumbaiClock />
            </div>

            <button
              type="button"
              onClick={handleDownloadResume}
              disabled={downloading}
              className="hidden min-h-10 items-center gap-1.5 rounded-full border border-border/80 bg-card/70 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-foreground backdrop-blur-md transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? "Exporting..." : "CV PDF"}
            </button>

            <Magnetic>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition-transform hover:scale-[1.03] sm:px-5 sm:text-sm"
              >
                Hire me
              </a>
            </Magnetic>

            <button
              type="button"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 text-foreground backdrop-blur-md transition-colors hover:border-accent lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mt-3 rounded-3xl border border-border bg-background/95 p-4 shadow-2xl backdrop-blur-xl lg:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-3">
              <MumbaiClock />
              <button
                type="button"
                onClick={handleDownloadResume}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-accent"
              >
                <Download className="h-3 w-3" /> Resume PDF
              </button>
            </div>
            <nav className="grid grid-cols-2 gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {NAV_SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScrollTo(s.id);
                    setMobileOpen(false);
                  }}
                  className="rounded-xl px-3 py-2.5 transition-colors hover:bg-card hover:text-foreground"
                >
                  {s.label}
                </a>
              ))}
              <Link
                href="/resume"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-accent transition-colors hover:bg-card"
              >
                Resume
              </Link>
              <Link
                href="/toolkit"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 transition-colors hover:bg-card hover:text-foreground"
              >
                Toolkit
              </Link>
              <Link
                href="/notes"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 transition-colors hover:bg-card hover:text-foreground"
              >
                Notes
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
