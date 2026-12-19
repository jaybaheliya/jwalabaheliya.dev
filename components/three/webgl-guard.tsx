"use client";

import React, { Component, type ReactNode, useEffect, useRef, useState } from "react";

export function useWebGLReadiness() {
  const [state, setState] = useState<{
    supported: boolean;
    reducedMotion: boolean;
    isMobile: boolean;
    ready: boolean;
  }>({
    supported: false,
    reducedMotion: false,
    isMobile: false,
    ready: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    let supported = false;
    try {
      const canvas = document.createElement("canvas");
      supported = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
      );
    } catch {
      supported = false;
    }
    setState({ supported, reducedMotion, isMobile, ready: true });
  }, []);

  return state;
}

export function useIsLightMode() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    const sync = () => setIsLight(html.classList.contains("light"));
    sync();

    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  return isLight;
}

export function useInView(rootMargin = "160px") {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

type BoundaryProps = { fallback: ReactNode; children: ReactNode };
type BoundaryState = { hasError: boolean };

export class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
