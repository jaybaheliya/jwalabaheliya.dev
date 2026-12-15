"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Check, Copy, Download, RotateCw } from "lucide-react";
import { toast } from "sonner";

const BusinessCardThree = dynamic(
  () => import("@/components/three/business-card-3d").then((m) => m.BusinessCardThree),
  { ssr: false },
);

const VCARD = `BEGIN:VCARD
VERSION:3.0
FN:Jwala Baheliya
N:Baheliya;Jwala;;;
TITLE:Senior Frontend Developer
ORG:Bombay Design Centre
EMAIL:jaybaheliya@gmail.com
TEL:+91 90296 52067
URL:https://jwalabaheliya-dev.vercel.app/
ADR:;;Mumbai;;;India
END:VCARD`;

export function BusinessCard() {
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement>(null);
  const [qrCanvas, setQrCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = qrWrapRef.current?.querySelector("canvas") ?? null;
    if (c) setQrCanvas(c);
  }, []);

  function download() {
    const blob = new Blob([VCARD], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Jwala-Baheliya.vcf";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded Jwala-Baheliya.vcf");
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText("jaybaheliya@gmail.com");
      setCopied(true);
      toast.success("Email copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy email");
    }
  }

  return (
    <div className="@container rounded-3xl border border-border/70 bg-card/65 p-6 backdrop-blur-xl sm:p-8">
      {/* Offscreen QR canvas used directly as texture on the back of the 3D WebGL card */}
      <div ref={qrWrapRef} aria-hidden className="sr-only">
        <QRCodeCanvas value={VCARD} size={248} level="M" />
      </div>

      <div className="grid items-center gap-7 @[720px]:grid-cols-[540px_1fr] @[720px]:gap-10">
        {/* Left: Interactive Three.js 3D Metallic Business Card */}
        <div className="mx-auto w-full max-w-[540px] @[720px]:mx-0">
          <BusinessCardThree
            flipped={flipped}
            onToggleFlip={() => setFlipped((f) => !f)}
            qrCanvas={qrCanvas}
          />
          <div className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Drag to Spin 3D · Click Card for QR
          </div>
        </div>

        {/* Right: Structured Recruiter Save Actions */}
        <div className="flex flex-col justify-between gap-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-accent">
              Digital Business Card · WebGL 3D
            </div>
            <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Save my contact in one tap
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Spin the brushed-metallic 3D pass, click to flip for a scannable QR code, or download the `.vcf` contact card straight into your address book.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={download}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-accent-foreground transition-transform hover:scale-[1.02]"
            >
              <Download className="h-4 w-4" /> Download .vcf
            </button>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <RotateCw className="h-3.5 w-3.5" /> {flipped ? "Show Front" : "Flip for QR"}
            </button>

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Email"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
