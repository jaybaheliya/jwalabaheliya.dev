"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { WebGLErrorBoundary, useInView, useIsLightMode, useWebGLReadiness } from "./webgl-guard";

function createBusinessCardFrontTexture(isLight: boolean): THREE.CanvasTexture {
  const w = 1024;
  const h = 594;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (isLight) {
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.55, "#f8fafc");
    bg.addColorStop(1, "#eff6ff");
  } else {
    bg.addColorStop(0, "#080d18");
    bg.addColorStop(0.55, "#0f172a");
    bg.addColorStop(1, "#060a14");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Blueprint grid
  ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.06)" : "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1.5;
  for (let x = 48; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 48; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Diagonal holographic foil accent
  const foil = ctx.createLinearGradient(0, 0, w, h);
  if (isLight) {
    foil.addColorStop(0, "rgba(37, 99, 235, 0)");
    foil.addColorStop(0.55, "rgba(37, 99, 235, 0.06)");
    foil.addColorStop(0.75, "rgba(79, 70, 229, 0.08)");
    foil.addColorStop(1, "rgba(79, 70, 229, 0)");
  } else {
    foil.addColorStop(0, "rgba(245, 176, 65, 0)");
    foil.addColorStop(0.55, "rgba(245, 176, 65, 0.1)");
    foil.addColorStop(0.75, "rgba(56, 189, 248, 0.12)");
    foil.addColorStop(1, "rgba(56, 189, 248, 0)");
  }
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, w, h);

  // Outer trim
  ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.25)" : "rgba(245, 176, 65, 0.32)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Top row: JB emblem + Status + vCard tag
  ctx.fillStyle = isLight ? "rgba(37, 99, 235, 0.1)" : "rgba(245, 176, 65, 0.14)";
  ctx.beginPath();
  ctx.roundRect(58, 56, 76, 76, 18);
  ctx.fill();
  ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.45)" : "rgba(245, 176, 65, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = isLight ? "#2563eb" : "#f5b041";
  ctx.font = "800 36px sans-serif";
  ctx.fillText("JB", 72, 107);

  ctx.fillStyle = isLight ? "#10b981" : "#34d399";
  ctx.beginPath();
  ctx.arc(170, 94, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isLight ? "#1d4ed8" : "#7dd3fc";
  ctx.font = "600 20px monospace";
  ctx.fillText("OPEN TO SENIOR ROLES", 190, 101);

  ctx.fillStyle = "#64748b";
  ctx.font = "600 20px monospace";
  ctx.fillText("VCARD // 2026", 815, 101);

  // Center-left identity
  ctx.fillStyle = isLight ? "#0f172a" : "#ffffff";
  ctx.font = "800 66px sans-serif";
  ctx.fillText("Jwala Baheliya", 58, 305);

  ctx.fillStyle = isLight ? "#2563eb" : "#f5b041";
  ctx.font = "600 28px sans-serif";
  ctx.fillText("Senior Frontend Developer | React.js · Next.js · TypeScript", 58, 355);

  // Bottom bar
  ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(58, 425);
  ctx.lineTo(w - 58, 425);
  ctx.stroke();

  ctx.fillStyle = isLight ? "#334155" : "#cbd5e1";
  ctx.font = "500 22px monospace";
  ctx.fillText("10 YEARS  ·  MUMBAI, INDIA  ·  JAYBAHELIYA@GMAIL.COM", 58, 480);

  ctx.fillStyle = isLight ? "rgba(37, 99, 235, 0.08)" : "rgba(56, 189, 248, 0.14)";
  ctx.beginPath();
  ctx.roundRect(742, 444, 224, 52, 26);
  ctx.fill();
  ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.35)" : "rgba(56, 189, 248, 0.45)";
  ctx.stroke();
  ctx.fillStyle = isLight ? "#1d4ed8" : "#7dd3fc";
  ctx.font = "600 18px monospace";
  ctx.fillText("DRAG · CLICK QR", 772, 476);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createBusinessCardBackTexture(
  isLight: boolean,
  qrCanvas?: HTMLCanvasElement | null,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 594;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (isLight) {
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(1, "#eff6ff");
  } else {
    bg.addColorStop(0, "#050914");
    bg.addColorStop(1, "#0d1526");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.25)" : "rgba(56, 189, 248, 0.32)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = isLight ? "#2563eb" : "#38bdf8";
  ctx.font = "600 22px monospace";
  ctx.fillText("SCAN TO SAVE CONTACT", 64, 110);

  ctx.fillStyle = isLight ? "#0f172a" : "#ffffff";
  ctx.font = "700 44px sans-serif";
  ctx.fillText("Jwala Baheliya", 64, 182);

  ctx.fillStyle = isLight ? "#334155" : "#cbd5e1";
  ctx.font = "500 26px monospace";
  ctx.fillText("jaybaheliya@gmail.com", 64, 260);
  ctx.fillText("+91 90296 52067", 64, 312);

  ctx.fillStyle = isLight ? "#2563eb" : "#f5b041";
  ctx.font = "500 23px monospace";
  ctx.fillText("jwalabaheliya-dev.vercel.app", 64, 392);
  ctx.fillStyle = "#64748b";
  ctx.font = "500 21px monospace";
  ctx.fillText("github.com/jaybaheliya", 64, 438);
  ctx.fillText("Mumbai, India · Remote", 64, 484);

  // Crisp QR container on right
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(664, 127, 292, 292, 24);
  ctx.fill();
  if (isLight) {
    ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (qrCanvas && qrCanvas.width > 0) {
    ctx.drawImage(qrCanvas, 686, 149, 248, 248);
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 18px monospace";
  ctx.fillText("VCARD 3.0 · CLICK TO FLIP", 674, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function InteractiveCardMesh({
  flipped,
  onToggleFlip,
  qrCanvas,
  reducedMotion,
  isLight,
}: {
  flipped: boolean;
  onToggleFlip: () => void;
  qrCanvas: HTMLCanvasElement | null;
  reducedMotion: boolean;
  isLight: boolean;
}) {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const dragVel = useRef({ x: 0, y: 0 });
  const dragSpin = useRef({ x: 0, y: 0 });
  const lastPtr = useRef({ x: 0, y: 0 });
  const movedDist = useRef(0);

  // Auto-fit 3.35u card width inside narrow mobile viewports (360px+) while keeping desktop large
  const fitScale = Math.min(1.06, Math.max(0.68, (viewport.width * 0.88) / 3.35));

  const frontTex = useMemo(() => createBusinessCardFrontTexture(isLight), [isLight]);
  const backTex = useMemo(() => createBusinessCardBackTexture(isLight, qrCanvas), [isLight, qrCanvas]);

  useEffect(() => {
    return () => {
      frontTex.dispose();
      backTex.dispose();
    };
  }, [frontTex, backTex]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPtr.current.x;
      const dy = e.clientY - lastPtr.current.y;
      movedDist.current += Math.hypot(dx, dy);
      lastPtr.current = { x: e.clientX, y: e.clientY };
      dragVel.current.y = dx * 0.014;
      dragVel.current.x = dy * 0.01;
      dragSpin.current.y += dragVel.current.y;
      dragSpin.current.x = THREE.MathUtils.clamp(dragSpin.current.x + dragVel.current.x, -0.7, 0.7);
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.cursor = "auto";
      if (movedDist.current < 6) {
        onToggleFlip();
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [onToggleFlip]);

  useFrame((state, delta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const dt = Math.min(delta, 0.05);

    if (!draggingRef.current) {
      dragSpin.current.y = THREE.MathUtils.damp(dragSpin.current.y, 0, 3.2, dt);
      dragSpin.current.x = THREE.MathUtils.damp(dragSpin.current.x, 0, 4.0, dt);
    }

    const baseFlipY = flipped ? Math.PI : 0;
    const hoverY = !draggingRef.current && !reducedMotion ? state.pointer.x * 0.25 : 0;
    const hoverX = !draggingRef.current && !reducedMotion ? -state.pointer.y * 0.16 : 0;

    grp.rotation.y = THREE.MathUtils.damp(
      grp.rotation.y,
      baseFlipY + hoverY + dragSpin.current.y,
      7,
      dt,
    );
    grp.rotation.x = THREE.MathUtils.damp(
      grp.rotation.x,
      hoverX + dragSpin.current.x,
      7,
      dt,
    );
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.6} floatIntensity={0.18} rotationIntensity={0.08}>
      <group
        ref={groupRef}
        scale={fitScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!draggingRef.current) document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          if (!draggingRef.current) document.body.style.cursor = "auto";
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          draggingRef.current = true;
          movedDist.current = 0;
          lastPtr.current = { x: e.clientX, y: e.clientY };
          document.body.style.cursor = "grabbing";
        }}
      >
        <RoundedBox args={[3.35, 1.94, 0.09]} radius={0.12} smoothness={6}>
          <meshPhysicalMaterial
            color={isLight ? "#e2e8f0" : "#0f172a"}
            metalness={isLight ? 0.38 : 0.88}
            roughness={isLight ? 0.26 : 0.18}
            clearcoat={1}
            clearcoatRoughness={0.08}
            iridescence={isLight ? 0.25 : 0.65}
            envMapIntensity={isLight ? 1.15 : 1.8}
          />
        </RoundedBox>

        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[3.2, 1.82]} />
          <meshPhysicalMaterial
            map={frontTex}
            roughness={isLight ? 0.34 : 0.26}
            metalness={isLight ? 0.06 : 0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
          />
        </mesh>

        <mesh position={[0, 0, -0.048]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.2, 1.82]} />
          <meshPhysicalMaterial
            map={backTex}
            roughness={isLight ? 0.34 : 0.26}
            metalness={isLight ? 0.06 : 0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function BusinessCardThree({
  flipped,
  onToggleFlip,
  qrCanvas,
}: {
  flipped: boolean;
  onToggleFlip: () => void;
  qrCanvas: HTMLCanvasElement | null;
}) {
  const { supported, reducedMotion, isMobile, ready } = useWebGLReadiness();
  const isLight = useIsLightMode();
  const { ref, inView } = useInView("160px");

  return (
    <div ref={ref} data-cursor="canvas" className="relative h-[260px] w-full select-none sm:h-[360px] md:h-[380px]">
      {!ready || !supported ? (
        <div className="flex h-full items-center justify-center">
          <div className="aspect-[1.72/1] w-full max-w-[340px] rounded-2xl border border-accent/30 bg-card p-5 text-foreground flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
              <span className="text-accent font-bold">JB</span>
              <span className="text-muted-foreground">vCard · 2026</span>
            </div>
            <div>
              <div className="font-display text-xl font-bold">Jwala Baheliya</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                Senior Frontend · 10 Yrs · Mumbai
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-4 rounded-full opacity-35 blur-2xl"
            style={{
              background: isLight
                ? "radial-gradient(circle, rgba(37,99,235,0.22), rgba(79,70,229,0.14) 55%, transparent 75%)"
                : "radial-gradient(circle, rgba(245,176,65,0.35), rgba(56,189,248,0.18) 55%, transparent 75%)",
            }}
          />
          <WebGLErrorBoundary fallback={null}>
            <Canvas
              dpr={isMobile ? [1, 1.35] : [1, 1.75]}
              frameloop={inView ? "always" : "demand"}
              camera={{ position: [0, 0, 3.05], fov: 36 }}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            >
              <ambientLight intensity={isLight ? 1.3 : 0.6} />
              <directionalLight position={[4, 5, 5]} intensity={isLight ? 1.6 : 1.9} color="#ffffff" />
              <pointLight position={[-4, -2, 3]} intensity={isLight ? 0.9 : 1.4} color={isLight ? "#60a5fa" : "#38bdf8"} />
              <pointLight position={[4, 2, 3]} intensity={isLight ? 0.8 : 1.4} color={isLight ? "#93c5fd" : "#f5b041"} />

              <Environment resolution={128}>
                <Lightformer form="rect" intensity={isLight ? 2.6 : 2.4} color="#ffffff" position={[0, 4, 4]} scale={[6, 2, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={isLight ? 1.6 : 2.0} color={isLight ? "#dbeafe" : "#f5b041"} position={[4, -1, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={isLight ? 1.6 : 1.8} color={isLight ? "#bfdbfe" : "#38bdf8"} position={[-4, 1, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
              </Environment>

              <InteractiveCardMesh
                flipped={flipped}
                onToggleFlip={onToggleFlip}
                qrCanvas={qrCanvas}
                reducedMotion={reducedMotion}
                isLight={isLight}
              />

              {!reducedMotion && (
                <Sparkles
                  count={18}
                  scale={[4.2, 2.6, 1.5]}
                  size={1.5}
                  speed={0.25}
                  opacity={isLight ? 0.25 : 0.35}
                  color={isLight ? "#2563eb" : "#f5b041"}
                />
              )}
            </Canvas>
          </WebGLErrorBoundary>
        </>
      )}
    </div>
  );
}
