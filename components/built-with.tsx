const STACK = [
  { name: "Next.js 16", note: "App Router + SSR" },
  { name: "React 19", note: "concurrent UI" },
  { name: "TypeScript", note: "strict mode" },
  { name: "Three.js / R3F", note: "interactive WebGL" },
  { name: "GSAP", note: "ScrollTrigger motion" },
  { name: "Tailwind v4", note: "oklch token system" },
  { name: "Lenis", note: "smooth scroll" },
  { name: "pdf-lib", note: "live PDF resume" },
];

export function BuiltWith() {
  return (
    <section className="border-t border-border/50 py-14 md:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              /architecture
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold md:text-3xl">
              Portfolio built with <span className="text-accent">modern web craft</span>
            </h2>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Jwala Baheliya · 10 Yrs
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {STACK.map((s) => (
            <li
              key={s.name}
              className="rounded-2xl border border-border/60 bg-card/45 p-4 backdrop-blur-md transition-colors hover:border-accent/60 hover:bg-card"
            >
              <div className="font-display text-base font-semibold">{s.name}</div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {s.note}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
