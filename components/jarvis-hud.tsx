"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Download,
  Eye,
  EyeOff,
  MessageSquareText,
  Radar,
  ScanEye,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { downloadResumePdf } from "@/lib/download-resume-pdf";
import { smoothScrollTo } from "@/components/portfolio/section-shell";
import { toast } from "sonner";

const SECTION_NAMES: Record<string, string> = {
  top: "00 // COMMAND DECK",
  about: "01 // BIO & ARCHITECTURE",
  expertise: "02 // NASA STACK ORRERY",
  experience: "03 // 10-YR FLIGHT LOG",
  work: "04 // ENTERPRISE MISSIONS",
  performance: "05 // TELEMETRY & VITALS",
  "ai-workflow": "06 // AI CO-PILOT MATRIX",
  recognition: "07 // KYOORIUS HONOR",
  contact: "08 // COMMS UPLINK",
};

const QUICK_QUERIES: { label: string; response: string }[] = [
  {
    label: "Tenure?",
    response:
      "10 YEARS OF SENIOR FRONTEND ENGINEERING — REACT.JS, NEXT.JS, TYPESCRIPT, HTML5, CSS3, SCSS & JAVASCRIPT ES6+.",
  },
  {
    label: "Brands?",
    response:
      "GODREJ · KOTAK IB · TATA CHEMICALS · RUSTOMJEE · SHAPOORJI PALLONJI · VIP BAGS · RMZ · YES BANK · AU BANK.",
  },
  {
    label: "Impact?",
    response:
      "20% FASTER LOAD TIMES · CORE WEB VITALS TUNED · 15% RETENTION LIFT · KYOORIUS DESIGN AWARD 2023.",
  },
];

type ClickPulse = { id: number; x: number; y: number };

function playJarvisChime(freqStart = 520, freqEnd = 880) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    window.setTimeout(() => ctx.close().catch(() => {}), 220);
  } catch {}
}

export function JarvisHud() {
  const [visor, setVisor] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [queryLog, setQueryLog] = useState<{ q: string; a: string } | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [scrollPct, setScrollPct] = useState(0);
  const [sector, setSector] = useState("00 // COMMAND DECK");
  const [pulses, setPulses] = useState<ClickPulse[]>([]);
  const reticleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisor(false);
    }

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key.toLowerCase() === "j" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setVisor((v) => !v);
      }
    };
    const onToggleEvent = () => setPanelOpen((o) => !o);

    window.addEventListener("keydown", onKey);
    window.addEventListener("jb:toggle-jarvis", onToggleEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("jb:toggle-jarvis", onToggleEvent);
    };
  }, []);

  useEffect(() => {
    if (!visor || typeof window === "undefined") return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };

    const onPointerDown = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const id = Date.now() + Math.random();
      setPulses((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, 520);
    };

    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrollPct(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);

      for (const id of Object.keys(SECTION_NAMES)) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= 120) {
          setSector(SECTION_NAMES[id]);
          break;
        }
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${rx - 36}px, ${ry - 36}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    onScroll();
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true, capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll);
    };
  }, [visor]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const runCandidateScan = () => {
    if (soundOn) playJarvisChime(460, 920);
    setVisor(true);
    setScanning(true);
    setScanDone(false);
    window.setTimeout(() => {
      setScanning(false);
      setScanDone(true);
      if (soundOn) playJarvisChime(660, 1080);
      toast.success("J.A.R.V.I.S. Diagnostic Complete — Senior Frontend Profile Verified");
    }, 1050);
  };

  const toggleVoiceBriefing = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Voice briefing not supported in this browser");
      return;
    }
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    if (soundOn) playJarvisChime(580, 860);
    const utter = new SpeechSynthesisUtterance(
      "Systems online. Jwala Baheliya is a Senior Frontend Developer based in Mumbai with ten years of experience specializing in React, Next.js, TypeScript, HTML, CSS, SCSS, and JavaScript. He has shipped web experiences for Godrej, Kotak Investment Banking, Tata Chemicals, Rustomjee, Shapoorji Pallonji, and VIP Bags, achieving twenty percent faster load times, a fifteen percent lift in user retention, and a Kyoorius Design Award in 2023.",
    );
    utter.rate = 1.02;
    utter.pitch = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  };

  const runQuickQuery = (label: string, response: string) => {
    if (soundOn) playJarvisChime(540, 780);
    setQueryLog({ q: label, a: response });
  };

  return (
    <>
      {/* Interactive J.A.R.V.I.S. Command Pill & Popover */}
      <div className="fixed bottom-4 right-[14rem] z-[60] hidden lg:block print:hidden">
        {panelOpen && (
          <div className="slide-up-fade absolute bottom-14 right-0 w-[350px] rounded-3xl border border-sky-400/40 bg-[#050a16]/95 p-5 text-slate-100 shadow-[0_24px_80px_-16px_rgba(56,189,248,0.45)] backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-sky-300">
                <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
                J.A.R.V.I.S. // MK-X HUD
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label={soundOn ? "Mute HUD chimes" : "Enable HUD chimes"}
                  className="rounded-full px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-slate-400 hover:bg-slate-800 hover:text-sky-300"
                >
                  {soundOn ? "SFX ON" : "SFX OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close J.A.R.V.I.S. console"
                  className="grid h-7 w-7 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3.5 space-y-2 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>CANDIDATE</span>
                <span className="font-semibold text-white">JWALA BAHELIYA</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>EXPERIENCE</span>
                <span className="text-amber-300">10.0 YEARS VERIFIED</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>CORE STACK</span>
                <span className="text-sky-300">REACT · NEXT.JS · TS</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>HONOR</span>
                <span className="text-emerald-300">KYOORIUS AWARD &apos;23</span>
              </div>
            </div>

            {/* Instant Telemetry Queries */}
            <div className="mt-3.5 border-t border-slate-800/80 pt-3">
              <div className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-400">
                Quick Interrogate
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_QUERIES.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => runQuickQuery(q.label, q.response)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                      queryLog?.q === q.label
                        ? "border-sky-400 bg-sky-400/20 text-sky-200"
                        : "border-slate-700 bg-slate-900/70 text-slate-300 hover:border-sky-400/50"
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              {queryLog && (
                <div className="mt-2.5 rounded-xl border border-sky-400/30 bg-sky-400/8 p-2.5 font-mono text-[10px] leading-relaxed text-sky-100">
                  <span className="text-amber-300">&gt; {queryLog.q}: </span>
                  {queryLog.a}
                </div>
              )}
            </div>

            {scanDone && (
              <div className="mt-3 rounded-xl border border-emerald-400/35 bg-emerald-400/10 p-2.5 font-mono text-[10px] leading-relaxed text-emerald-200">
                VERDICT: STRONG FIT FOR SENIOR FRONTEND / REACT / NEXT.JS / UI ENGINEER ROLES.
              </div>
            )}

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={runCandidateScan}
                disabled={scanning}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-400/15 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-sky-200 transition-colors hover:bg-sky-400/25"
              >
                <Radar className={`h-3.5 w-3.5 ${scanning ? "animate-spin" : ""}`} />
                {scanning ? "Scanning..." : "Run Scan"}
              </button>

              <button
                type="button"
                onClick={toggleVoiceBriefing}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  speaking
                    ? "border-amber-400/60 bg-amber-400/20 text-amber-200"
                    : "border-slate-700 bg-slate-900/80 text-slate-200 hover:border-sky-400/50"
                }`}
              >
                {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {speaking ? "Stop Audio" : "Voice Brief"}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (soundOn) playJarvisChime(480, 640);
                  setVisor((v) => !v);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                {visor ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {visor ? "Hide Visor" : "Show Visor"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPanelOpen(false);
                  smoothScrollTo("expertise");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200"
              >
                <Activity className="h-3.5 w-3.5" /> 3D Stack
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPanelOpen(false);
                  window.dispatchEvent(new CustomEvent("jb:open-ask-resume"));
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-sky-300 transition-colors hover:border-sky-400"
              >
                <MessageSquareText className="h-3.5 w-3.5" /> Ask AI Chat
              </button>

              <button
                type="button"
                onClick={async () => {
                  await downloadResumePdf();
                  toast.success("Resume PDF downloaded");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-950 transition-transform hover:scale-[1.01]"
              >
                <Download className="h-3.5 w-3.5" /> Resume PDF
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            if (soundOn) playJarvisChime(500, 740);
            setPanelOpen((o) => !o);
          }}
          aria-expanded={panelOpen}
          aria-label="Open J.A.R.V.I.S. tactical HUD console"
          className={`flex h-12 items-center gap-2 rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-widest shadow-lg backdrop-blur-md transition-all hover:scale-105 ${
            panelOpen || visor
              ? "border-accent/55 bg-background/90 text-accent shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--accent)_45%,transparent)] dark:border-sky-400/60 dark:bg-slate-950/85 dark:text-sky-300 dark:shadow-[0_8px_24px_-8px_rgba(56,189,248,0.55)]"
              : "border-border bg-background/85 text-muted-foreground"
          }`}
        >
          <ScanEye className="h-3.5 w-3.5" />
          <span>J.A.R.V.I.S.</span>
        </button>
      </div>

      {/* Holographic laser scan sweep on Run Scan */}
      {scanning && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 top-0 z-[85] h-24 animate-[scan_1.05s_linear_1] bg-gradient-to-b from-transparent via-sky-400/35 to-transparent"
        />
      )}

      {/* Click Target-Lock Ripples */}
      {visor && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[80] hidden md:block print:hidden">
          {pulses.map((p) => (
            <div
              key={p.id}
              className="fixed h-12 w-12 rounded-full border border-sky-400/80"
              style={{
                left: `${p.x}px`,
                top: `${p.y}px`,
                animation: "jarvis-pulse 520ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards",
              }}
            />
          ))}
        </div>
      )}

      {/* Non-blocking Holographic Visor HUD */}
      {visor && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[52] hidden md:block print:hidden"
        >
          <div className="absolute left-3 top-16 h-6 w-6 border-l border-t border-sky-400/35" />
          <div className="absolute right-3 top-16 h-6 w-6 border-r border-t border-sky-400/35" />
          <div className="absolute bottom-3 left-3 h-6 w-6 border-b border-l border-sky-400/35" />
          <div className="absolute bottom-3 right-3 h-6 w-6 border-b border-r border-sky-400/35" />

          <div className="absolute left-5 top-[4.4rem] flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-sky-400/75">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
            <span>SYS // {sector}</span>
          </div>

          <div className="absolute right-5 top-[4.4rem] flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.22em] text-sky-400/70">
            <span>
              PTR [{String(coords.x).padStart(4, "0")}, {String(coords.y).padStart(4, "0")}]
            </span>
            <span>DEPTH {String(scrollPct).padStart(2, "0")}%</span>
          </div>

          <div ref={reticleRef} className="fixed left-0 top-0 h-[72px] w-[72px] opacity-35">
            <svg viewBox="0 0 72 72" className="h-full w-full animate-[spin_14s_linear_infinite]">
              <circle
                cx="36"
                cy="36"
                r="32"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="0.75"
                strokeDasharray="12 8 3 8"
              />
              <circle
                cx="36"
                cy="36"
                r="22"
                fill="none"
                stroke="#f5b041"
                strokeWidth="0.6"
                strokeDasharray="4 10"
              />
            </svg>
          </div>
        </div>
      )}
    </>
  );
}
