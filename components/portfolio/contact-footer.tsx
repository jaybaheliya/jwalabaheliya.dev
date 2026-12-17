"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, ExternalLink, Github, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { PROFILE } from "@/lib/resume-data";
import { downloadResumePdf } from "@/lib/download-resume-pdf";
import { BusinessCard } from "@/components/business-card";
import { BuiltWith } from "@/components/built-with";
import { Magnetic } from "@/components/magnetic";
import { GsapReveal, SectionHeader, smoothScrollTo } from "./section-shell";
import { toast } from "sonner";

export function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [downloading, setDownloading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Senior Frontend Opportunity — ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await downloadResumePdf();
      toast.success("Resume PDF downloaded");
    } catch {
      window.location.href = "/resume";
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <GsapReveal>
          <SectionHeader
            index="09"
            eyebrow="Contact"
            title="Ready to elevate your"
            accentWord="frontend architecture."
            subtitle="Open to Senior Frontend Developer, React.js Developer, Next.js Developer, and UI Engineer roles (Mumbai / Remote)."
          />
        </GsapReveal>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <GsapReveal className="min-w-0 flex flex-col justify-between gap-8 rounded-3xl border border-border/70 bg-card/55 p-5 backdrop-blur-xl sm:p-8">
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-accent">
                Direct Channels
              </div>
              <div className="mt-4 min-w-0 divide-y divide-border/60 font-mono text-xs sm:text-sm">
                <ContactRow
                  icon={<Mail className="h-4 w-4 text-accent" />}
                  label="Email"
                  value={PROFILE.email}
                  href={`mailto:${PROFILE.email}`}
                />
                <ContactRow
                  icon={<Linkedin className="h-4 w-4 text-accent" />}
                  label="LinkedIn"
                  value="jwala-baheliya-a82a5411b"
                  href={PROFILE.linkedin}
                />
                <ContactRow
                  icon={<Github className="h-4 w-4 text-accent" />}
                  label="GitHub"
                  value="github.com/jaybaheliya"
                  href={PROFILE.github}
                />
                <ContactRow
                  icon={<Phone className="h-4 w-4 text-accent" />}
                  label="Phone"
                  value={PROFILE.phone}
                  href={PROFILE.phoneHref}
                />
                <ContactRow
                  icon={<MapPin className="h-4 w-4 text-accent" />}
                  label="Location"
                  value={`${PROFILE.location} · Remote`}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloading}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.02]"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? "Exporting PDF..." : "Download Resume PDF"}
                </button>
              </Magnetic>
              <Link
                href="/resume"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/60 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent"
              >
                Open Printable Resume
              </Link>
            </div>
          </GsapReveal>

          <GsapReveal delay={0.08} className="min-w-0">
            <form
              onSubmit={onSubmit}
              className="flex h-full flex-col justify-between space-y-4 rounded-3xl border border-border/70 bg-card/55 p-5 backdrop-blur-xl sm:p-8"
            >
              <div className="space-y-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-accent">
                  Quick Enquiry
                </div>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Your Name
                  </span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Recruiter or Hiring Manager"
                    className="w-full rounded-xl border border-border bg-background/65 px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Work Email
                  </span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-border bg-background/65 px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Role / Opportunity Details
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Senior Frontend / React / Next.js opportunity..."
                    className="w-full resize-none rounded-xl border border-border bg-background/65 px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-transform hover:scale-[1.01]"
              >
                <Send className="h-4 w-4" /> Send Email Enquiry
              </button>
            </form>
          </GsapReveal>
        </div>

        {/* Digital Business Card */}
        <GsapReveal delay={0.12} className="mt-8 min-w-0">
          <BusinessCard />
        </GsapReveal>
      </div>
    </section>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <div className="flex min-w-0 items-center justify-between gap-3 py-3.5">
      <span className="inline-flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:gap-2.5 sm:text-[11px] sm:tracking-[0.22em]">
        {icon}
        {label}
      </span>
      <span className="inline-flex min-w-0 items-center gap-1.5 text-foreground">
        <span className="truncate">{value}</span>
        {href?.startsWith("http") && <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />}
      </span>
    </div>
  );

  return href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer noopener"
      className="block min-w-0 transition-colors hover:text-accent"
    >
      {inner}
    </a>
  ) : (
    inner
  );
}

export function PortfolioFooter() {
  return (
    <>
      <BuiltWith />
      <footer className="border-t border-border/60 bg-card/30 pb-28 pt-10 md:pb-24 md:pt-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="font-display text-lg font-bold tracking-tight">
            {PROFILE.name}
            <span className="text-accent">.</span>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            © {new Date().getFullYear()} · 10 Years Frontend Engineering · Mumbai, India
          </div>
          <div className="flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-widest">
            <a href={`mailto:${PROFILE.email}`} className="transition-colors hover:text-accent">
              Email
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="transition-colors hover:text-accent"
            >
              LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer noopener"
              className="transition-colors hover:text-accent"
            >
              GitHub
            </a>
            <Link href="/resume" className="transition-colors hover:text-accent">
              Resume
            </Link>
            <Link href="/toolkit" className="transition-colors hover:text-accent">
              Toolkit
            </Link>
            <Link href="/notes" className="transition-colors hover:text-accent">
              Notes
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}

export function ScrollProgressBar() {
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="fixed left-0 top-0 z-[55] h-[3px] w-full origin-left bg-accent transition-transform duration-100"
      style={{ transform: `scaleX(${p})` }}
    />
  );
}

const RAIL_ITEMS = [
  { id: "top", label: "Hero" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "performance", label: "Performance" },
  { id: "creative-lab", label: "3D Lab" },
  { id: "ai-workflow", label: "AI Flow" },
  { id: "recognition", label: "Award" },
  { id: "contact", label: "Contact" },
];

export function SectionRail() {
  const [active, setActive] = useState("top");

  useEffect(() => {
    const els = RAIL_ITEMS.map((s) => document.getElementById(s.id)).filter(
      (n): n is HTMLElement => Boolean(n),
    );
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Section progress navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 min-[1580px]:flex"
    >
      {RAIL_ITEMS.map((s) => {
        const on = active === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => smoothScrollTo(s.id)}
            aria-label={`Jump to ${s.label}`}
            className="group flex flex-row-reverse items-center gap-2.5 text-right"
          >
            <span
              className={`h-[2px] transition-all duration-300 ${
                on ? "w-7 bg-accent" : "w-3.5 bg-border group-hover:w-5 group-hover:bg-foreground"
              }`}
            />
            <span
              className={`font-mono text-[9px] uppercase tracking-[0.22em] transition-all duration-300 ${
                on
                  ? "text-foreground opacity-100"
                  : "translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {s.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
