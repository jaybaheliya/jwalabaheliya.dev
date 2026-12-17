"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { RotateCw } from "lucide-react";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

function drawFrontCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  photo?: HTMLImageElement | null,
) {
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b101b");
  bg.addColorStop(0.55, "#111827");
  bg.addColorStop(1, "#090d16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 2;
  for (let x = 64; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 64; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const foil = ctx.createLinearGradient(0, 220, w, 980);
  foil.addColorStop(0, "rgba(245, 176, 65, 0)");
  foil.addColorStop(0.45, "rgba(245, 176, 65, 0.09)");
  foil.addColorStop(0.55, "rgba(56, 189, 248, 0.1)");
  foil.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(245, 176, 65, 0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Lanyard slot cutout
  ctx.fillStyle = "#05070c";
  ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 76, 58, 152, 28, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(245, 176, 65, 0.14)";
  ctx.beginPath();
  ctx.roundRect(80, 140, 390, 56, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 176, 65, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f5b041";
  ctx.font = "600 24px monospace";
  ctx.fillText("ID // JB-2026-SFE", 110, 176);

  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.arc(730, 168, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 22px monospace";
  ctx.fillText("OPEN TO ROLES", 754, 176);

  // Circular photo avatar (with JB monogram fallback while loading)
  const avatarCx = 166;
  const avatarCy = 328;
  const avatarR = 84;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.clip();

  if (photo && photo.complete && photo.naturalWidth > 0) {
    const iw = photo.naturalWidth;
    const ih = photo.naturalHeight;
    const size = avatarR * 2;
    const scale = Math.max(size / iw, size / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(photo, avatarCx - dw / 2, avatarCy - dh / 2, dw, dh);
  } else {
    ctx.fillStyle = "#f5b041";
    ctx.font = "800 64px sans-serif";
    ctx.fillText("JB", avatarCx - 44, avatarCy + 22);
  }
  ctx.restore();

  // Crisp amber rim ring around circular avatar
  ctx.strokeStyle = "#f5b041";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR + 2, 0, Math.PI * 2);
  ctx.stroke();

  // Small JB badge pill on avatar bottom-right
  ctx.fillStyle = "#0b101b";
  ctx.beginPath();
  ctx.arc(avatarCx + 60, avatarCy + 60, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f5b041";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f5b041";
  ctx.font = "800 18px sans-serif";
  ctx.fillText("JB", avatarCx + 48, avatarCy + 66);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 22px monospace";
  ctx.fillText("10 YRS UI/JS/SCSS · 2 YRS REACT/NEXT", 292, 294);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 58px sans-serif";
  ctx.fillText("10 YEARS", 292, 360);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "500 24px monospace";
  ctx.fillText("2016 — PRESENT · MUMBAI", 292, 398);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 94px sans-serif";
  ctx.fillText("JWALA", 80, 560);
  ctx.fillStyle = "#f5b041";
  ctx.font = "800 94px sans-serif";
  ctx.fillText("BAHELIYA", 80, 658);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 32px sans-serif";
  ctx.fillText("Senior Frontend Developer | UI Engineer", 80, 722);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 774);
  ctx.lineTo(w - 80, 774);
  ctx.stroke();

  const specs = [
    ["CORE STACK", "React.js · Next.js · TypeScript"],
    ["UI SYSTEMS", "Tailwind · Material UI · shadcn/ui"],
    ["STATE / MOTION", "Zustand · GSAP · Lottie · SVG"],
    ["PERFORMANCE", "20% Faster · 90+ Lighthouse"],
    ["RECOGNITION", "Kyoorius Design Award 2023"],
  ];

  let sy = 842;
  for (const [k, v] of specs) {
    ctx.fillStyle = "#64748b";
    ctx.font = "600 21px monospace";
    ctx.fillText(k, 80, sy);
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(v, 340, sy);
    sy += 82;
  }

  ctx.fillStyle = "rgba(245, 176, 65, 0.1)";
  ctx.beginPath();
  ctx.roundRect(80, 1270, w - 160, 118, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 176, 65, 0.3)";
  ctx.stroke();

  ctx.fillStyle = "#f5b041";
  ctx.font = "600 22px monospace";
  ctx.fillText("GRAB & DRAG · FLICK · CLICK TO FLIP", 116, 1320);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 22px monospace";
  ctx.fillText("jwalabaheliya-dev.vercel.app", 116, 1360);
}

function createCardFaceTexture(side: "front" | "back"): THREE.CanvasTexture {
  const w = 1024;
  const h = 1480;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (side === "front") {
    drawFrontCard(ctx, w, h, null);
    tex.needsUpdate = true;

    const photo = new Image();
    photo.crossOrigin = "anonymous";
    photo.onload = () => {
      drawFrontCard(ctx, w, h, photo);
      tex.needsUpdate = true;
    };
    photo.src = "/jwala-baheliya.jpg";
    return tex;
  }

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b101b");
  bg.addColorStop(0.55, "#111827");
  bg.addColorStop(1, "#090d16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 2;
  for (let x = 64; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 64; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const foil = ctx.createLinearGradient(0, 220, w, 980);
  foil.addColorStop(0, "rgba(245, 176, 65, 0)");
  foil.addColorStop(0.45, "rgba(245, 176, 65, 0.09)");
  foil.addColorStop(0.55, "rgba(56, 189, 248, 0.1)");
  foil.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(245, 176, 65, 0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = "#05070c";
  ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 76, 58, 152, 28, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.font = "600 24px monospace";
  ctx.fillText("CREDENTIALS // BACK", 80, 176);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 56px sans-serif";
  ctx.fillText("Enterprise Impact", 80, 275);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 22px monospace";
  ctx.fillText("SELECTED CLIENTS", 80, 355);

  const clients = [
    "Godrej",
    "Kotak Investment Banking",
    "Tata Chemicals",
    "Shapoorji Pallonji",
    "Rustomjee",
    "VIP Bags",
    "RMZ · Yes Bank · AU Bank",
  ];
  let cy = 415;
  for (const c of clients) {
    ctx.fillStyle = "#f5b041";
    ctx.font = "700 26px sans-serif";
    ctx.fillText("◆", 80, cy);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(c, 126, cy);
    cy += 62;
  }

  ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
  ctx.beginPath();
  ctx.roundRect(80, 880, w - 160, 170, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.font = "600 22px monospace";
  ctx.fillText("AI-AUGMENTED WORKFLOW", 116, 932);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 30px sans-serif";
  ctx.fillText("Claude · ChatGPT · Copilot · Figma MCP", 116, 992);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 22px monospace";
  ctx.fillText("EDUCATION", 80, 1130);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 30px sans-serif";
  ctx.fillText("B.Sc. Information Technology · Mumbai Univ.", 80, 1180);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 22px monospace";
  ctx.fillText("DIRECT CONTACT", 80, 1265);
  ctx.fillStyle = "#f5b041";
  ctx.font = "600 30px monospace";
  ctx.fillText("jaybaheliya@gmail.com", 80, 1318);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 24px monospace";
  ctx.fillText("github.com/jaybaheliya", 80, 1364);

  tex.needsUpdate = true;
  return tex;
}

function createLanyardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#f5b041";
  ctx.fillRect(0, 8, 512, 7);
  ctx.fillRect(0, 113, 512, 7);

  ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
  ctx.font = "700 26px monospace";
  ctx.fillText("JWALA BAHELIYA  ·  SENIOR FRONTEND  ·  10 YRS", 18, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2.2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const RIBBON_SEGMENTS = 28;

function createRibbonGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertexCount = (RIBBON_SEGMENTS + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
    const v = i / RIBBON_SEGMENTS;
    uvs[i * 4] = v;
    uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = v;
    uvs[i * 4 + 3] = 1;
    if (i < RIBBON_SEGMENTS) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

type NodeState = { pos: THREE.Vector3; prev: THREE.Vector3 };

function HangingLanyardRig({
  flipTarget,
  onQuickClickFlip,
  reducedMotion,
  onDragChange,
  isDesktopWide,
}: {
  flipTarget: number;
  onQuickClickFlip: () => void;
  reducedMotion: boolean;
  onDragChange: (dragging: boolean) => void;
  isDesktopWide: boolean;
}) {
  const { camera, gl, viewport } = useThree();
  const cardGroupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const hoveredRef = useRef(false);
  const downScreenPos = useRef({ x: 0, y: 0 });
  const dragOffsetLocal = useRef(new THREE.Vector3(0, 1.35, 0));
  const dragTargetWorld = useRef(new THREE.Vector3(0, 1.1, 0));
  const flipAngleRef = useRef(0);
  const spinVelocityRef = useRef(0);
  const hoverTiltXRef = useRef(0);
  const hoverTiltYRef = useRef(0);
  const lastCardPos = useRef(new THREE.Vector3(0, 1.1, 0));
  const initializedRef = useRef(false);

  // Anchor on right half on desktop full-hero stage; centered on mobile/tablet
  const anchorX = isDesktopWide ? Math.min(viewport.width * 0.25, 3.1) : 0;
  const anchorY = viewport.height / 2 + 0.15;
  const cardScale = isDesktopWide ? 0.82 : Math.min(0.76, Math.max(0.62, viewport.width / 4.2));
  const restClaspY = isDesktopWide ? 1.1 : 1.04;
  const segLength = Math.max(0.28, (anchorY - restClaspY) / 4);

  const frontTex = useMemo(() => createCardFaceTexture("front"), []);
  const backTex = useMemo(() => createCardFaceTexture("back"), []);
  const strapTex = useMemo(() => createLanyardTexture(), []);
  const ribbonGeo = useMemo(() => createRibbonGeometry(), []);
  const curveRef = useRef(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(anchorX, anchorY, 0),
      new THREE.Vector3(anchorX, (anchorY + restClaspY) / 2, 0),
      new THREE.Vector3(anchorX, restClaspY, 0),
    ]),
  );

  useEffect(() => {
    return () => {
      frontTex.dispose();
      backTex.dispose();
      strapTex.dispose();
      ribbonGeo.dispose();
    };
  }, [frontTex, backTex, strapTex, ribbonGeo]);

  const nodesRef = useRef<NodeState[]>(
    Array.from({ length: 5 }, (_, i) => {
      const y = anchorY - i * segLength;
      return {
        pos: new THREE.Vector3(anchorX, y, 0),
        prev: new THREE.Vector3(anchorX, y, 0),
      };
    }),
  );

  // Re-seat nodes cleanly if layout switches between desktop and mobile
  useEffect(() => {
    const nodes = nodesRef.current;
    if (!initializedRef.current) {
      initializedRef.current = true;
      for (let i = 0; i < nodes.length; i++) {
        const y = anchorY - i * segLength;
        nodes[i].pos.set(anchorX, y, 0);
        nodes[i].prev.set(anchorX, y, 0);
      }
      if (!reducedMotion) {
        nodes[4].prev.x -= 0.04;
        nodes[4].prev.z -= 0.015;
      }
      lastCardPos.current.copy(nodes[4].pos);
    } else if (!draggingRef.current) {
      nodes[0].pos.set(anchorX, anchorY, 0);
      nodes[0].prev.set(anchorX, anchorY, 0);
    }
  }, [anchorX, anchorY, segLength, reducedMotion]);

  useEffect(() => {
    const projectClientToClasp = (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;

      const vec = new THREE.Vector3(nx, ny, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      const hit = camera.position.clone().add(dir.multiplyScalar(distance));

      // Allow roaming across the ENTIRE Hero stage freely!
      const maxX = viewport.width * 0.46;
      const minY = -viewport.height * 0.38;
      const maxY = viewport.height * 0.48;

      dragTargetWorld.current.set(
        THREE.MathUtils.clamp(hit.x + dragOffsetLocal.current.x, -maxX, maxX),
        THREE.MathUtils.clamp(hit.y + dragOffsetLocal.current.y, minY, maxY),
        THREE.MathUtils.clamp(hit.z + 0.35, -0.6, 1.1),
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const moved = Math.hypot(
        e.clientX - downScreenPos.current.x,
        e.clientY - downScreenPos.current.y,
      );
      if (moved < 5) return;
      projectClientToClasp(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const moved = Math.hypot(
        e.clientX - downScreenPos.current.x,
        e.clientY - downScreenPos.current.y,
      );
      draggingRef.current = false;
      onDragChange(false);
      document.body.style.cursor = hoveredRef.current ? "grab" : "auto";
      if (moved < 6) {
        onQuickClickFlip();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [camera, gl, viewport.width, viewport.height, onDragChange, onQuickClickFlip]);

  const halfWidth = 0.105;
  const tmpPt = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpSide = useMemo(() => new THREE.Vector3(), []);
  const viewFwd = useMemo(() => new THREE.Vector3(0, 0, 1), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.033);
    const nodes = nodesRef.current;
    const t = state.clock.elapsedTime;

    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i];
      // Weighted air damping so the metallic card settles calmly instead of swinging wildly
      const velX = THREE.MathUtils.clamp((n.pos.x - n.prev.x) * 0.915, -0.14, 0.14);
      const velY = THREE.MathUtils.clamp((n.pos.y - n.prev.y) * 0.915, -0.14, 0.14);
      const velZ = THREE.MathUtils.clamp((n.pos.z - n.prev.z) * 0.915, -0.1, 0.1);
      n.prev.copy(n.pos);

      const breeze = reducedMotion ? 0 : Math.sin(t * 0.9 + i * 0.45) * 0.00026;

      n.pos.x += velX + breeze;
      n.pos.y += velY - 20.0 * dt * dt;
      n.pos.z += velZ;
    }

    if (draggingRef.current) {
      nodes[4].pos.lerp(dragTargetWorld.current, 0.24);
    }

    // Controlled elastic stretch so dragging feels weighted and smooth
    const maxSeg = draggingRef.current ? segLength * 1.35 : segLength;
    for (let iter = 0; iter < 10; iter++) {
      nodes[0].pos.set(anchorX, anchorY, 0);
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i].pos;
        const b = nodes[i + 1].pos;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dy, dz) || 0.0001;
        const stiffness = draggingRef.current ? 0.72 : 0.94;
        const diff = ((dist - maxSeg) / dist) * stiffness;
        if (i === 0) {
          b.x -= dx * diff;
          b.y -= dy * diff;
          b.z -= dz * diff;
        } else {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          a.z += dz * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
          b.z -= dz * diff * 0.5;
        }
      }
      if (draggingRef.current) {
        nodes[4].pos.lerp(dragTargetWorld.current, 0.16);
      }
    }

    // Update pre-allocated ribbon geometry in-place
    const curve = curveRef.current;
    curve.points = nodes.map((n) => n.pos);
    const posAttr = ribbonGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      const u = i / RIBBON_SEGMENTS;
      curve.getPoint(u, tmpPt);
      curve.getTangent(u, tmpTan);
      tmpSide.crossVectors(tmpTan, viewFwd).normalize().multiplyScalar(halfWidth);

      const vi = i * 2;
      posAttr.setXYZ(vi, tmpPt.x - tmpSide.x, tmpPt.y - tmpSide.y, tmpPt.z - tmpSide.z);
      posAttr.setXYZ(vi + 1, tmpPt.x + tmpSide.x, tmpPt.y + tmpSide.y, tmpPt.z + tmpSide.z);
    }
    posAttr.needsUpdate = true;
    ribbonGeo.computeVertexNormals();

    if (cardGroupRef.current) {
      const clasp = nodes[4].pos;
      const upper = nodes[3].pos;
      cardGroupRef.current.position.copy(clasp);

      const tangentX = clasp.x - upper.x;
      const tangentZ = clasp.z - upper.z;
      const velX = clasp.x - lastCardPos.current.x;
      lastCardPos.current.copy(clasp);

      spinVelocityRef.current = THREE.MathUtils.damp(
        spinVelocityRef.current,
        THREE.MathUtils.clamp(velX * 1.9, -0.42, 0.42),
        4.5,
        dt,
      );

      const targetFlip = flipTarget * Math.PI;
      flipAngleRef.current = THREE.MathUtils.damp(flipAngleRef.current, targetFlip, 5.0, dt);

      // Subtle damped hover tilt only when pointer is actually over the badge (relative to card center)
      const pointerWorldX = (state.pointer.x * viewport.width) / 2;
      const pointerWorldY = (state.pointer.y * viewport.height) / 2;
      const relX = THREE.MathUtils.clamp((pointerWorldX - clasp.x) / 1.4, -1, 1);
      const relY = THREE.MathUtils.clamp((pointerWorldY - (clasp.y - 1.15)) / 1.6, -1, 1);
      const targetTiltY = !draggingRef.current && hoveredRef.current ? relX * 0.14 : 0;
      const targetTiltX = !draggingRef.current && hoveredRef.current ? -relY * 0.08 : 0;

      hoverTiltYRef.current = THREE.MathUtils.damp(hoverTiltYRef.current, targetTiltY, 5, dt);
      hoverTiltXRef.current = THREE.MathUtils.damp(hoverTiltXRef.current, targetTiltX, 5, dt);

      cardGroupRef.current.rotation.z = THREE.MathUtils.damp(
        cardGroupRef.current.rotation.z,
        THREE.MathUtils.clamp(-tangentX * 0.55, -0.42, 0.42),
        7,
        dt,
      );
      cardGroupRef.current.rotation.x = THREE.MathUtils.damp(
        cardGroupRef.current.rotation.x,
        THREE.MathUtils.clamp(tangentZ * 0.45 + hoverTiltXRef.current, -0.32, 0.32),
        7,
        dt,
      );
      cardGroupRef.current.rotation.y =
        flipAngleRef.current + hoverTiltYRef.current + spinVelocityRef.current;
    }
  });

  return (
    <group>
      {/* Flat woven lanyard ribbon */}
      <mesh geometry={ribbonGeo}>
        <meshStandardMaterial
          map={strapTex}
          side={THREE.DoubleSide}
          roughness={0.78}
          metalness={0.08}
        />
      </mesh>

      {/* Hanging Carabiner + Rounded Metallic ID Card */}
      <group
        ref={cardGroupRef}
        position={[anchorX, restClaspY, 0]}
        scale={cardScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          hoveredRef.current = true;
          if (!draggingRef.current) document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          hoveredRef.current = false;
          if (!draggingRef.current) document.body.style.cursor = "auto";
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          draggingRef.current = true;
          downScreenPos.current = { x: e.clientX, y: e.clientY };
          // Preserve where on the card the user grabbed so it never snaps awkwardly
          const claspPos = nodesRef.current[4].pos;
          dragOffsetLocal.current.set(
            claspPos.x - e.point.x,
            claspPos.y - e.point.y,
            0,
          );
          dragTargetWorld.current.copy(claspPos);
          onDragChange(true);
          document.body.style.cursor = "grabbing";
        }}
      >
        <mesh position={[0, 0.04, 0]}>
          <torusGeometry args={[0.1, 0.022, 14, 32]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.18} />
        </mesh>

        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.34, 0.16, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
        </mesh>

        <group position={[0, -1.45, 0]}>
          <RoundedBox args={[1.92, 2.78, 0.065]} radius={0.12} smoothness={6}>
            <meshPhysicalMaterial
              color="#0f172a"
              metalness={0.78}
              roughness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={1.6}
            />
          </RoundedBox>

          <mesh position={[0, 0, 0.036]}>
            <planeGeometry args={[1.82, 2.66]} />
            <meshPhysicalMaterial
              map={frontTex}
              roughness={0.28}
              metalness={0.2}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
            />
          </mesh>

          <mesh position={[0, 0, -0.036]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.82, 2.66]} />
            <meshPhysicalMaterial
              map={backTex}
              roughness={0.28}
              metalness={0.2}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function AbstractHeroGeometry({
  isDesktopWide,
  reducedMotion,
  isMobile,
}: {
  isDesktopWide: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const centerX = isDesktopWide ? Math.min(viewport.width * 0.25, 3.1) : 0;
  const centerY = isDesktopWide ? -0.15 : -0.1;

  // Subtle ambient starfield depth particles
  const dustCount = isMobile ? 70 : 150;
  const dustPositions = useMemo(() => {
    const arr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const rx = (((i * 73) % 100) / 100 - 0.5) * (isDesktopWide ? 9.5 : 6.0);
      const ry = (((i * 41) % 100) / 100 - 0.5) * 5.2;
      const rz = -1.2 - (((i * 29) % 100) / 100) * 2.8;
      arr[i * 3] = rx;
      arr[i * 3 + 1] = ry;
      arr[i * 3 + 2] = rz;
    }
    return arr;
  }, [dustCount, isDesktopWide]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rigRef.current && !reducedMotion) {
      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        state.pointer.x * 0.12,
        3,
        dt,
      );
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        -state.pointer.y * 0.09,
        3,
        dt,
      );
    }
    if (ringARef.current && !reducedMotion) {
      ringARef.current.rotation.z += dt * 0.14;
    }
    if (ringBRef.current && !reducedMotion) {
      ringBRef.current.rotation.z -= dt * 0.1;
    }
  });

  return (
    <group>
      {/* Background depth dust field */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#94a3b8" size={0.032} transparent opacity={0.45} sizeAttenuation />
      </points>

      {/* Abstract floating geometry cluster behind the lanyard card */}
      <group ref={rigRef} position={[centerX, centerY, -1.35]}>
        {/* Sculptural outer orbital rings */}
        <mesh ref={ringARef} rotation={[0.9, 0.35, 0]}>
          <torusGeometry args={[2.05, 0.012, 14, 96]} />
          <meshBasicMaterial color="#f5b041" transparent opacity={0.28} />
        </mesh>
        <mesh ref={ringBRef} rotation={[-0.7, -0.5, 0.4]}>
          <torusGeometry args={[2.45, 0.008, 12, 96]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.24} />
        </mesh>

        {/* Wireframe icosahedral halo */}
        <Float speed={reducedMotion ? 0 : 1.1} floatIntensity={0.25} rotationIntensity={0.25}>
          <mesh position={[-1.45, 1.05, -0.4]}>
            <icosahedronGeometry args={[0.42, 0]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              wireframe
              transparent
              opacity={0.42}
              roughness={0.2}
            />
          </mesh>
        </Float>

        {/* Faceted metallic gold octahedron shard */}
        <Float speed={reducedMotion ? 0 : 1.4} floatIntensity={0.35} rotationIntensity={0.4}>
          <mesh position={[1.55, 0.85, -0.3]} rotation={[0.5, 0.8, 0.2]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshPhysicalMaterial
              color="#f5b041"
              metalness={0.92}
              roughness={0.14}
              clearcoat={1}
              emissive="#b45309"
              emissiveIntensity={0.2}
            />
          </mesh>
        </Float>

        {/* Floating obsidian-glass torus knot accent */}
        <Float speed={reducedMotion ? 0 : 1.25} floatIntensity={0.3} rotationIntensity={0.35}>
          <mesh position={[1.35, -1.1, -0.45]} rotation={[0.4, 0.2, 0.7]}>
            <torusKnotGeometry args={[0.24, 0.065, 64, 12]} />
            <meshPhysicalMaterial
              color="#1e293b"
              metalness={0.85}
              roughness={0.18}
              iridescence={0.85}
              clearcoat={1}
            />
          </mesh>
        </Float>

        {/* Cyan crystalline tetrahedron shard */}
        <Float speed={reducedMotion ? 0 : 1.5} floatIntensity={0.28} rotationIntensity={0.35}>
          <mesh position={[-1.35, -0.95, -0.25]} rotation={[0.7, 0.4, 0]}>
            <tetrahedronGeometry args={[0.26, 0]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              metalness={0.75}
              roughness={0.16}
              clearcoat={1}
              emissive="#0284c7"
              emissiveIntensity={0.25}
            />
          </mesh>
        </Float>
      </group>
    </group>
  );
}

export function HeroThreeScene({ fullHeroOverlay = false }: { fullHeroOverlay?: boolean }) {
  const { supported, reducedMotion, isMobile, ready } = useWebGLReadiness();
  const { ref, inView } = useInView("200px");
  const [flipCount, setFlipCount] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [isDesktopWide, setIsDesktopWide] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktopWide(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div
      ref={ref}
      data-cursor="canvas"
      className={
        fullHeroOverlay
          ? `pointer-events-none select-none absolute inset-0 ${
              dragging ? "z-40" : "z-10"
            }`
          : "relative h-[390px] w-full select-none sm:h-[460px]"
      }
    >
      {/* Atmospheric radial glow positioned behind the right-side card */}
      <div
        aria-hidden
        className={`pointer-events-none absolute rounded-full opacity-35 blur-3xl ${
          isDesktopWide
            ? "right-[6%] top-[12%] h-[420px] w-[420px]"
            : "inset-8"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 48%, color-mix(in oklab, var(--accent) 42%, transparent), rgba(56,189,248,0.16) 48%, transparent 72%)",
        }}
      />

      {!ready || !supported ? (
        <div className="flex h-full items-center justify-center">
          <div className="w-64 rounded-3xl border border-accent/40 bg-card/80 p-6 text-center backdrop-blur-xl">
            <div className="font-mono text-[10px] uppercase tracking-widest text-accent">
              ID // JB-2026
            </div>
            <div className="mt-2 font-display text-2xl font-bold">Jwala Baheliya</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Senior Frontend Developer · 10 Years
            </div>
          </div>
        </div>
      ) : (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            className="pointer-events-auto"
            dpr={isMobile ? [1, 1.35] : [1, 1.8]}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, -0.2, 5.8], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 6, 5]} intensity={2.0} color="#ffffff" />
            <pointLight position={[-4, 0, 4]} intensity={1.6} color="#38bdf8" />
            <pointLight position={[4, -2, 3]} intensity={1.5} color="#f5b041" />

            <Environment resolution={128}>
              <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 4, 4]} scale={[6, 2, 1]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={2.0} color="#f5b041" position={[5, 0, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.8} color="#38bdf8" position={[-5, 0, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
            </Environment>

            <AbstractHeroGeometry
              isDesktopWide={isDesktopWide && fullHeroOverlay}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />

            <HangingLanyardRig
              flipTarget={flipCount}
              onQuickClickFlip={() => setFlipCount((c) => c + 1)}
              reducedMotion={reducedMotion}
              onDragChange={setDragging}
              isDesktopWide={isDesktopWide && fullHeroOverlay}
            />

            {!reducedMotion && (
              <Sparkles
                count={isMobile ? 18 : 40}
                scale={[8, 5, 2.5]}
                size={1.7}
                speed={0.25}
                opacity={0.38}
                color="#f5b041"
              />
            )}
          </Canvas>
        </WebGLErrorBoundary>
      )}

      {/* Motion HUD controls */}
      <div
        className={`pointer-events-none absolute bottom-3 z-30 flex items-center justify-center gap-3 ${
          isDesktopWide && fullHeroOverlay ? "right-[8%] w-[36%]" : "left-0 right-0"
        }`}
      >
        <span className="rounded-full border border-border/70 bg-background/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-md">
          {dragging ? "Elastic Tension Active · Release to Swing" : "Grab & Drag Freely · Click to Flip"}
        </span>
        <button
          type="button"
          onClick={() => setFlipCount((c) => c + 1)}
          aria-label="Flip 3D ID card"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-card/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-accent backdrop-blur-md transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <RotateCw className="h-3 w-3" /> Flip Badge
        </button>
      </div>
    </div>
  );
}
