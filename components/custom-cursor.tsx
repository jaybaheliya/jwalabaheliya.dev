"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverKind, setHoverKind] = useState<"default" | "interactive" | "canvas">("default");
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest("canvas, [data-cursor='canvas']")) {
        setHoverKind("canvas");
      } else if (target?.closest("a, button, [role='button'], input, textarea, select")) {
        setHoverKind("interactive");
      } else {
        setHoverKind("default");
      }
    };

    const onDown = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      setPressed(true);
    };
    const onUp = () => setPressed(false);

    const tick = () => {
      rx += (mx - rx) * 0.28;
      ry += (my - ry) * 0.28;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    window.addEventListener("pointerup", onUp, { passive: true, capture: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
    };
  }, []);

  if (!enabled) return null;

  const sizeClass =
    hoverKind === "interactive"
      ? "h-12 w-12 -ml-6 -mt-6 border-accent/90 bg-accent/10"
      : hoverKind === "canvas"
        ? "h-14 w-14 -ml-7 -mt-7 border-sky-400/80 bg-sky-400/5"
        : "h-8 w-8 -ml-4 -mt-4 border-foreground/35";

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] print:hidden">
      {/* Outer wrapper owns ONLY translate3d; inner ring owns scale so transforms never collide */}
      <div ref={ringRef} className="fixed left-0 top-0">
        <div
          className={`rounded-full border transition-[width,height,margin,border-color,background-color,transform] duration-200 ease-out ${sizeClass} ${
            pressed ? "scale-75" : "scale-100"
          }`}
        />
      </div>
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full transition-colors duration-150 ${
          hoverKind === "canvas" ? "bg-sky-400" : "bg-accent"
        }`}
      />
    </div>
  );
}
