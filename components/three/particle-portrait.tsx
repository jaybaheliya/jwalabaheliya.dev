"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

export type ParticleShape = "portrait" | "sphere" | "torus" | "galaxy" | "cube" | "wave";
export type ParticleInteractionMode = "repel" | "attract" | "ripple";
export type ParticleColorMode = "photo" | "fire" | "neon" | "aurora";
export type ParticleStyle = "stardust" | "matrix" | "rings" | "sparks";

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aSwirl;
  attribute vec3 aTo;
  attribute vec3 aSeed;
  attribute vec3 aColor;
  attribute float aLuma;
  attribute float aMask;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMorph;
  uniform float uEffectStrength;
  uniform float uIsPortrait;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uForce;
  uniform float uTurbulence;
  uniform float uDepth;
  uniform float uInteractionMode;
  uniform float uParticleStyle;
  uniform float uWaveProgress;
  uniform vec2 uWaveOrigin;
  uniform float uPointScale;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vLuma;
  varying float vSeed;
  varying float vRadial;

  void main() {
    float t = clamp(uMorph, 0.0, 1.0);

    // Quadratic Bezier interpolation through noise-displaced swarm control point (CodePen morph)
    vec3 p1 = mix(aFrom, aSwirl, t);
    vec3 p2 = mix(aSwirl, aTo, t);
    vec3 basePos = mix(p1, p2, t);

    // Apply dynamic Z luminance relief when settled in Portrait mode
    float portraitMix = uIsPortrait * (1.0 - uEffectStrength);
    basePos.z = mix(basePos.z, (aLuma - 0.38) * 0.42 * uDepth, portraitMix);

    // Mid-morph vortex swirl around Y axis
    float swirlAngle = uEffectStrength * (2.6 + aSeed.x * 2.2);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    basePos.xz = mat2(cs, -sn, sn, cs) * basePos.xz;

    // Gentle breathing when settled; keep XY jitter ultra-low on Portrait so facial features stay razor-sharp
    float xyDriftScale = mix(0.032, 0.0035, portraitMix) * uTurbulence;
    float zDriftScale = mix(0.035, 0.012, portraitMix) * uTurbulence;
    basePos.x += sin(uTime * (0.85 + aSeed.x * 0.4) + basePos.y * 2.2 + aSeed.z * 6.28) * xyDriftScale;
    basePos.y += cos(uTime * (0.75 + aSeed.y * 0.4) + basePos.x * 2.0 + aSeed.x * 6.28) * xyDriftScale;
    basePos.z += sin(uTime * 1.1 + (basePos.x + basePos.y) * 2.1) * zDriftScale;

    // Interactive cursor sculpting
    vec2 toMouse = basePos.xy - uMouse;
    float dist = length(toMouse);
    float falloff = exp(-dist * dist * 2.8) * uMouseActive * uForce;
    float energy = falloff + uEffectStrength * 0.75;

    if (falloff > 0.001) {
      vec2 dir = dist > 0.0001 ? toMouse / dist : vec2(0.0, 1.0);
      vec2 tangent = vec2(-dir.y, dir.x);

      if (uInteractionMode < 0.5) {
        basePos.xy += dir * falloff * 0.48 + tangent * falloff * 0.22;
        basePos.z += falloff * 0.45;
      } else if (uInteractionMode < 1.5) {
        basePos.xy -= dir * falloff * 0.25;
        basePos.z += falloff * 0.65;
      } else {
        float ripple = sin(dist * 15.0 - uTime * 7.5) * falloff;
        basePos.z += ripple * 0.4;
        basePos.xy += dir * ripple * 0.1;
      }
    }

    // Click shockwave pulse
    if (uWaveProgress > 0.0 && uWaveProgress < 1.0) {
      float waveDist = length(basePos.xy - uWaveOrigin);
      float waveRadius = uWaveProgress * 3.8;
      float ring = exp(-pow((waveDist - waveRadius) * 4.8, 2.0)) * (1.0 - uWaveProgress);
      basePos.z += ring * 0.48;
      basePos.xy += normalize(basePos.xy - uWaveOrigin + vec2(0.0001)) * ring * 0.12;
      energy += ring * 1.15;
    }

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Tight crisp point sizing when settled on Portrait; slight mid-morph contraction
    float morphSizeScale = 1.0 - uEffectStrength * 0.35;
    float sizeBoost = 1.0 + clamp(energy * 0.32, 0.0, 0.55);
    float styleSize = uParticleStyle > 1.5 && uParticleStyle < 2.5 ? 1.32 : (uParticleStyle > 2.5 ? 1.22 : 1.0);
    float perspective = 4.6 / max(1.5, -mvPosition.z);

    gl_PointSize = uPointScale * styleSize * morphSizeScale * uPixelRatio * (0.78 + aLuma * 0.36) * sizeBoost * perspective;

    vColor = aColor;
    vAlpha = mix(0.92, aMask, portraitMix);
    vEnergy = clamp(energy, 0.0, 1.35);
    vLuma = aLuma;
    vSeed = aSeed.x;
    vRadial = clamp(length(basePos) / 1.9, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uColorMode;
  uniform float uParticleStyle;
  uniform float uIsPortrait;
  uniform float uEffectStrength;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vLuma;
  varying float vSeed;
  varying float vRadial;

  vec3 hsl2rgb(vec3 c) {
    vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
  }

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float shapeAlpha = 0.0;

    if (uParticleStyle < 0.5) {
      // Style 0: Crisp High-Definition Particle Dot (sharp edge so facial detail stays razor clear)
      float d = length(centered);
      if (d > 0.5) discard;
      shapeAlpha = smoothstep(0.5, 0.22, d);
    } else if (uParticleStyle < 1.5) {
      // Style 1: Pixel Matrix (Crisp LED micro-tiles)
      vec2 box = abs(centered);
      float m = max(box.x, box.y);
      if (m > 0.43) discard;
      shapeAlpha = smoothstep(0.43, 0.3, m);
    } else if (uParticleStyle < 2.5) {
      // Style 2: Holo Rings (Hollow vector target rings)
      float d = length(centered);
      if (d > 0.48) discard;
      float targetR = mix(0.24, 0.34, vLuma);
      float ring = smoothstep(0.11, 0.025, abs(d - targetR));
      float dotCore = smoothstep(0.12, 0.0, d) * 0.45 * vLuma;
      shapeAlpha = max(ring, dotCore);
    } else {
      // Style 3: Kinetic Sparks (Diamond starburst shards)
      float angle = vSeed * 3.14159 + uTime * 0.35;
      float cs = cos(angle);
      float sn = sin(angle);
      vec2 p = mat2(cs, -sn, sn, cs) * centered;
      float star = abs(p.x) * 1.45 + abs(p.y) * 0.72;
      if (star > 0.46) discard;
      shapeAlpha = smoothstep(0.46, 0.08, star);
    }

    // Lift dark hair & suit shadows gently so they remain crisp on #03050c obsidian
    vec3 liftedPhoto = pow(vColor, vec3(0.84));
    liftedPhoto = max(liftedPhoto, vec3(0.08, 0.09, 0.11) + liftedPhoto * 0.55);

    // Shape mode radiant gold-cyan palette when Photo mode is active on non-portrait shapes
    vec3 shapeDefaultCol = mix(vec3(0.96, 0.68, 0.22), vec3(0.22, 0.76, 0.98), vRadial);

    // Fire palette (CodePen-inspired red -> amber -> gold)
    vec3 fireCol = hsl2rgb(vec3(mix(0.02, 0.12, mix(vLuma, vRadial, 1.0 - uIsPortrait)), 0.92, mix(0.28, 0.72, vLuma)));

    // Neon palette (magenta -> cyan)
    vec3 neonCol = hsl2rgb(vec3(mix(0.82, 0.52, mix(vLuma, vRadial, 1.0 - uIsPortrait)), 0.95, mix(0.32, 0.72, vLuma)));

    // Aurora palette (emerald -> sky)
    vec3 auroraCol = hsl2rgb(vec3(mix(0.38, 0.56, mix(vLuma, vRadial, 1.0 - uIsPortrait)), 0.88, mix(0.3, 0.7, vLuma)));

    vec3 col = mix(shapeDefaultCol, liftedPhoto, uIsPortrait * (1.0 - uEffectStrength * 0.45));
    if (uColorMode > 0.5 && uColorMode < 1.5) {
      col = fireCol;
    } else if (uColorMode >= 1.5 && uColorMode < 2.5) {
      col = neonCol;
    } else if (uColorMode >= 2.5) {
      col = auroraCol;
    }

    // Subtle kinetic shimmer on interaction / morph
    vec3 kineticTint = uColorMode >= 1.5 && uColorMode < 2.5 ? vec3(0.45, 0.92, 1.0) : vec3(1.0, 0.84, 0.48);
    col = mix(col, kineticTint, clamp(vEnergy * 0.35, 0.0, 0.55));

    float alpha = shapeAlpha * vAlpha;
    if (alpha < 0.04) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  }
`;

type MorphEngineData = {
  geometry: THREE.BufferGeometry;
  count: number;
  targets: Record<ParticleShape, Float32Array>;
};

function generateProceduralShape(
  shape: Exclude<ParticleShape, "portrait">,
  count: number,
  seeds: Float32Array,
): Float32Array {
  const out = new Float32Array(count * 3);
  const size = 1.48;

  for (let i = 0; i < count; i++) {
    const f1 = seeds[i * 3];
    const f2 = seeds[i * 3 + 1];
    const f3 = seeds[i * 3 + 2];
    const t = i / count;

    let x = 0;
    let y = 0;
    let z = 0;

    if (shape === "sphere") {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const r = size * (0.94 + (f1 - 0.5) * 0.08);
      x = r * Math.sin(phi) * Math.cos(theta);
      y = r * Math.sin(phi) * Math.sin(theta);
      z = r * Math.cos(phi);
    } else if (shape === "cube") {
      const half = size * 0.82;
      const face = i % 6;
      const u = (f1 * 2 - 1) * half;
      const v = (f2 * 2 - 1) * half;
      if (face === 0) { x = half; y = u; z = v; }
      else if (face === 1) { x = -half; y = u; z = v; }
      else if (face === 2) { x = u; y = half; z = v; }
      else if (face === 3) { x = u; y = -half; z = v; }
      else if (face === 4) { x = u; y = v; z = half; }
      else { x = u; y = v; z = -half; }
    } else if (shape === "torus") {
      const R = size * 0.78;
      const r = size * 0.32;
      const u = f1 * Math.PI * 2;
      const v = f2 * Math.PI * 2;
      x = (R + r * Math.cos(v)) * Math.cos(u);
      y = (R + r * Math.cos(v)) * Math.sin(u);
      z = r * Math.sin(v);
    } else if (shape === "galaxy") {
      const arms = 4;
      const arm = i % arms;
      const radius = Math.pow(f1, 0.75) * size * 1.35;
      const spin = radius * 2.2 + (arm / arms) * Math.PI * 2;
      const scatter = (f2 - 0.5) * 0.28 * (0.4 + radius / size);
      x = Math.cos(spin) * radius + scatter;
      z = Math.sin(spin) * radius + (f3 - 0.5) * 0.28;
      y = (f3 - 0.5) * 0.22 * (1.25 - radius / (size * 1.4));
    } else {
      // Wave surface
      const side = Math.ceil(Math.sqrt(count));
      const gx = ((i % side) / side) * 2 - 1;
      const gz = (Math.floor(i / side) / side) * 2 - 1;
      const wx = gx * size * 1.18;
      const wz = gz * size * 1.18;
      const dist = Math.hypot(wx, wz);
      y = Math.sin(dist * 3.8) * 0.38 + Math.cos(wx * 2.6 + t * 0.1) * 0.14;
      x = wx;
      z = wz;
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }

  return out;
}

function buildMorphPortraitEngine(img: HTMLImageElement, gridSize: number): MorphEngineData {
  const canvas = document.createElement("canvas");
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext("2d")!;

  // Tighter head-and-shoulders crop so facial details (eyes, brows, beard) get maximum pixel density
  const side = Math.min(img.naturalWidth, img.naturalHeight) * 0.88;
  const sx = (img.naturalWidth - side) * 0.5;
  const sy = (img.naturalHeight - side) * 0.12;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, gridSize, gridSize);

  const pixels = ctx.getImageData(0, 0, gridSize, gridSize).data;

  // Flood-fill BFS from outer studio margins to cleanly remove the white #FFFFFF background
  // while preserving Jwala's white dress shirt collar enclosed by his suit & beard.
  const isBg = new Uint8Array(gridSize * gridSize);
  const queue = new Int32Array(gridSize * gridSize);
  let head = 0;
  let tail = 0;

  const isStudioWhite = (idx: number) => {
    const p = idx * 4;
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return maxC > 214 && minC > 205 && maxC - minC < 26;
  };

  // Seed inside the 2px hairline frame (at border offset 3)
  const borderOffset = 3;
  for (let i = borderOffset; i < gridSize - borderOffset; i++) {
    const seeds = [
      borderOffset * gridSize + i,
      (gridSize - 1 - borderOffset) * gridSize + i,
      i * gridSize + borderOffset,
      i * gridSize + (gridSize - 1 - borderOffset),
    ];
    for (const s of seeds) {
      if (!isBg[s] && isStudioWhite(s)) {
        isBg[s] = 1;
        queue[tail++] = s;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % gridSize;
    const cy = Math.floor(cur / gridSize);
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < gridSize - 1 ? cur + 1 : -1,
      cy > 0 ? cur - gridSize : -1,
      cy < gridSize - 1 ? cur + gridSize : -1,
    ];
    for (const n of neighbors) {
      if (n >= 0 && !isBg[n] && isStudioWhite(n)) {
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const positions: number[] = [];
  const seeds: number[] = [];
  const colors: number[] = [];
  const lumas: number[] = [];
  const masks: number[] = [];

  const worldSpan = 3.2;

  for (let y = borderOffset; y < gridSize - borderOffset; y++) {
    for (let x = borderOffset; x < gridSize - borderOffset; x++) {
      const cell = y * gridSize + x;
      if (isBg[cell]) continue;

      const idx = cell * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const a = pixels[idx + 3];
      if (a < 40) continue;

      // Also drop the outer black hairline frame pixels near the very edge
      if (x < borderOffset + 2 || x > gridSize - borderOffset - 3 || y < borderOffset + 2) continue;

      const u = (x / (gridSize - 1)) * 2 - 1;
      const v = (y / (gridSize - 1)) * 2 - 1;

      // Soft bottom shoulder fade so lower torso dissolves organically into space
      const bottomFade = 1.0 - THREE.MathUtils.smoothstep(v, 0.72, 0.96);

      // Soften 1px boundary next to flood-filled background for clean anti-aliased silhouette
      const adjBg =
        (isBg[cell - 1] || 0) +
        (isBg[cell + 1] || 0) +
        (isBg[cell - gridSize] || 0) +
        (isBg[cell + gridSize] || 0);
      const edgeFeather = adjBg > 0 ? 0.65 : 1.0;

      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      const px = u * (worldSpan * 0.5);
      const py = -v * (worldSpan * 0.5);
      const pz = (luma - 0.38) * 0.42;

      positions.push(px, py, pz);

      const h1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const h2 = Math.sin(x * 39.3468 + y * 11.135) * 24634.6345;
      const h3 = Math.sin(x * 73.156 + y * 52.235) * 19534.1234;
      seeds.push(h1 - Math.floor(h1), h2 - Math.floor(h2), h3 - Math.floor(h3));

      colors.push(r / 255, g / 255, b / 255);
      lumas.push(luma);
      masks.push(bottomFade * edgeFeather);
    }
  }

  const count = positions.length / 3;
  const portraitArr = new Float32Array(positions);
  const seedArr = new Float32Array(seeds);

  const targets: Record<ParticleShape, Float32Array> = {
    portrait: portraitArr,
    sphere: generateProceduralShape("sphere", count, seedArr),
    torus: generateProceduralShape("torus", count, seedArr),
    galaxy: generateProceduralShape("galaxy", count, seedArr),
    cube: generateProceduralShape("cube", count, seedArr),
    wave: generateProceduralShape("wave", count, seedArr),
  };

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(portraitArr, 3));
  geometry.setAttribute("aFrom", new THREE.BufferAttribute(new Float32Array(portraitArr), 3));
  geometry.setAttribute("aSwirl", new THREE.BufferAttribute(new Float32Array(portraitArr), 3));
  geometry.setAttribute("aTo", new THREE.BufferAttribute(new Float32Array(portraitArr), 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seedArr, 3));
  geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("aLuma", new THREE.Float32BufferAttribute(lumas, 1));
  geometry.setAttribute("aMask", new THREE.Float32BufferAttribute(masks, 1));

  return { geometry, count, targets };
}

function AmbientStarfield({ count = 1400, reducedMotion }: { count?: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const theta = (i * 2.399963) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const r = 7.5 + ((i * 59) % 100) * 0.14;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      if (i % 10 === 0) {
        c.setHSL(((i * 17) % 360) / 360, 0.65, 0.65);
      } else {
        c.setHSL(0.6, 0.12, 0.72 + ((i * 13) % 28) * 0.01);
      }
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.042} vertexColors transparent opacity={0.62} sizeAttenuation />
    </points>
  );
}

function PortraitMorphField({
  engine,
  targetShape,
  interactionMode,
  colorMode,
  particleStyle,
  force,
  turbulence,
  pointSize,
  depthRelief,
  waveTrigger,
  reducedMotion,
  isMobile,
  controlsRef,
}: {
  engine: MorphEngineData;
  targetShape: ParticleShape;
  interactionMode: ParticleInteractionMode;
  colorMode: ParticleColorMode;
  particleStyle: ParticleStyle;
  force: number;
  turbulence: number;
  pointSize: number;
  depthRelief: number;
  waveTrigger: number;
  reducedMotion: boolean;
  isMobile: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { gl, camera, viewport } = useThree();

  const pointerActiveRef = useRef(0);
  const pointerTargetRef = useRef(new THREE.Vector2(0, 0));
  const pointerSmoothRef = useRef(new THREE.Vector2(0, 0));
  const currentShapeRef = useRef<ParticleShape>("portrait");
  const morphProgressRef = useRef(1);
  const isMorphingRef = useRef(false);
  const waveProgressRef = useRef(1);
  const lastWaveTriggerRef = useRef(waveTrigger);
  const waveOriginRef = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uMorph: { value: 1 },
      uEffectStrength: { value: 0 },
      uIsPortrait: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseActive: { value: 0 },
      uForce: { value: force },
      uTurbulence: { value: turbulence },
      uDepth: { value: depthRelief },
      uInteractionMode: { value: 0 },
      uParticleStyle: { value: 0 },
      uWaveProgress: { value: 1 },
      uWaveOrigin: { value: new THREE.Vector2(0, 0) },
      uColorMode: { value: 0 },
      uPointScale: { value: (isMobile ? 2.5 : 2.15) * pointSize },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Trigger Quadratic Bezier Swarm Morph whenever targetShape changes
  useEffect(() => {
    if (targetShape === currentShapeRef.current) return;

    const fromAttr = engine.geometry.getAttribute("aFrom") as THREE.BufferAttribute;
    const swirlAttr = engine.geometry.getAttribute("aSwirl") as THREE.BufferAttribute;
    const toAttr = engine.geometry.getAttribute("aTo") as THREE.BufferAttribute;
    const seedAttr = engine.geometry.getAttribute("aSeed") as THREE.BufferAttribute;

    const fromArr = fromAttr.array as Float32Array;
    const swirlArr = swirlAttr.array as Float32Array;
    const toArr = toAttr.array as Float32Array;
    const seedArr = seedAttr.array as Float32Array;

    const prevTarget = engine.targets[currentShapeRef.current];
    const nextTarget = engine.targets[targetShape];
    const t = morphProgressRef.current;

    for (let i = 0; i < engine.count; i++) {
      const i3 = i * 3;
      // Sample current interpolated position so mid-flight retargeting stays seamless
      const fx = isMorphingRef.current
        ? (1 - t) * (1 - t) * fromArr[i3] + 2 * (1 - t) * t * swirlArr[i3] + t * t * toArr[i3]
        : prevTarget[i3];
      const fy = isMorphingRef.current
        ? (1 - t) * (1 - t) * fromArr[i3 + 1] + 2 * (1 - t) * t * swirlArr[i3 + 1] + t * t * toArr[i3 + 1]
        : prevTarget[i3 + 1];
      const fz = isMorphingRef.current
        ? (1 - t) * (1 - t) * fromArr[i3 + 2] + 2 * (1 - t) * t * swirlArr[i3 + 2] + t * t * toArr[i3 + 2]
        : prevTarget[i3 + 2];

      const tx = nextTarget[i3];
      const ty = nextTarget[i3 + 1];
      const tz = nextTarget[i3 + 2];

      fromArr[i3] = fx;
      fromArr[i3 + 1] = fy;
      fromArr[i3 + 2] = fz;

      toArr[i3] = tx;
      toArr[i3 + 1] = ty;
      toArr[i3 + 2] = tz;

      // Noise-displaced swarm midpoint (CodePen swarmDistanceFactor ~ 1.5)
      const s1 = seedArr[i3] - 0.5;
      const s2 = seedArr[i3 + 1] - 0.5;
      const s3 = seedArr[i3 + 2] - 0.5;
      swirlArr[i3] = (fx + tx) * 0.5 + s1 * 2.2;
      swirlArr[i3 + 1] = (fy + ty) * 0.5 + s2 * 2.2;
      swirlArr[i3 + 2] = (fz + tz) * 0.5 + s3 * 2.4;
    }

    fromAttr.needsUpdate = true;
    swirlAttr.needsUpdate = true;
    toAttr.needsUpdate = true;

    currentShapeRef.current = targetShape;
    morphProgressRef.current = 0;
    isMorphingRef.current = true;
  }, [targetShape, engine]);

  useEffect(() => {
    if (waveTrigger !== lastWaveTriggerRef.current) {
      lastWaveTriggerRef.current = waveTrigger;
      waveOriginRef.current.set(0, 0);
      waveProgressRef.current = 0.001;
    }
  }, [waveTrigger]);

  const stageScale = Math.min(1.06, Math.max(0.74, viewport.width / 4.2));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (isMorphingRef.current) {
      morphProgressRef.current = Math.min(1, morphProgressRef.current + dt / 2.2);
      if (morphProgressRef.current >= 1) {
        isMorphingRef.current = false;
      }
    }

    // Smooth cubic ease for morph & bell-curve effectStrength = sin(t * PI)
    const rawT = morphProgressRef.current;
    const easedT = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
    const effectStrength = Math.sin(easedT * Math.PI);

    // Gently re-center camera forward when returning to Portrait so face is immediately readable
    if (targetShape === "portrait" && isMorphingRef.current && controlsRef.current) {
      camera.position.lerp(new THREE.Vector3(0, 0, 4.4), 1 - Math.exp(-3.5 * dt));
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 1 - Math.exp(-4 * dt));
      controlsRef.current.update();
    }

    if (matRef.current) {
      const u = matRef.current.uniforms;
      u.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
      u.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
      u.uMorph.value = easedT;
      u.uEffectStrength.value = effectStrength;
      u.uIsPortrait.value = THREE.MathUtils.damp(
        u.uIsPortrait.value,
        targetShape === "portrait" ? 1 : 0,
        4.5,
        dt,
      );

      u.uForce.value = force;
      u.uTurbulence.value = reducedMotion ? 0 : turbulence;
      u.uDepth.value = depthRelief;
      u.uPointScale.value = (isMobile ? 2.6 : 2.15) * pointSize;

      u.uInteractionMode.value =
        interactionMode === "repel" ? 0 : interactionMode === "attract" ? 1 : 2;
      u.uColorMode.value =
        colorMode === "photo" ? 0 : colorMode === "fire" ? 1 : colorMode === "neon" ? 2 : 3;
      u.uParticleStyle.value =
        particleStyle === "stardust"
          ? 0
          : particleStyle === "matrix"
            ? 1
            : particleStyle === "rings"
              ? 2
              : 3;

      pointerSmoothRef.current.x = THREE.MathUtils.damp(
        pointerSmoothRef.current.x,
        pointerTargetRef.current.x,
        10,
        dt,
      );
      pointerSmoothRef.current.y = THREE.MathUtils.damp(
        pointerSmoothRef.current.y,
        pointerTargetRef.current.y,
        10,
        dt,
      );
      u.uMouse.value.copy(pointerSmoothRef.current);
      u.uMouseActive.value = THREE.MathUtils.damp(
        u.uMouseActive.value,
        pointerActiveRef.current,
        6,
        dt,
      );

      if (waveProgressRef.current > 0 && waveProgressRef.current < 1) {
        waveProgressRef.current = Math.min(1, waveProgressRef.current + dt * 0.95);
      }
      u.uWaveProgress.value = waveProgressRef.current;
      u.uWaveOrigin.value.copy(waveOriginRef.current);
    }

    if (groupRef.current && !reducedMotion && targetShape === "portrait") {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.12,
        3.5,
        dt,
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.08,
        3.5,
        dt,
      );
    } else if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, 0, 3, dt);
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, 0, 3, dt);
    }
  });

  const handlePlaneMove = (e: ThreeEvent<PointerEvent>) => {
    const localPt = groupRef.current
      ? groupRef.current.worldToLocal(e.point.clone())
      : e.point;
    pointerTargetRef.current.set(localPt.x, localPt.y);
    pointerActiveRef.current = 1;
  };

  const handlePlaneDown = (e: ThreeEvent<PointerEvent>) => {
    const localPt = groupRef.current
      ? groupRef.current.worldToLocal(e.point.clone())
      : e.point;
    waveOriginRef.current.set(localPt.x, localPt.y);
    waveProgressRef.current = 0.001;
  };

  return (
    <group ref={groupRef} scale={stageScale}>
      <mesh
        onPointerMove={handlePlaneMove}
        onPointerDown={handlePlaneDown}
        onPointerLeave={() => {
          pointerActiveRef.current = 0;
        }}
      >
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <points geometry={engine.geometry}>
        <shaderMaterial
          ref={matRef}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>
    </group>
  );
}

export function ParticlePortraitCanvas({
  targetShape,
  interactionMode,
  colorMode,
  particleStyle,
  force,
  turbulence,
  pointSize,
  depthRelief,
  waveTrigger,
  onParticleCount,
}: {
  targetShape: ParticleShape;
  interactionMode: ParticleInteractionMode;
  colorMode: ParticleColorMode;
  particleStyle: ParticleStyle;
  force: number;
  turbulence: number;
  pointSize: number;
  depthRelief: number;
  waveTrigger: number;
  onParticleCount?: (count: number) => void;
}) {
  const { supported, reducedMotion, isMobile, ready } = useWebGLReadiness();
  const { ref, inView } = useInView("160px");
  const [engine, setEngine] = useState<MorphEngineData | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    let built: MorphEngineData | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const gridSize = isMobile ? 144 : 210;
      built = buildMorphPortraitEngine(img, gridSize);
      setEngine(built);
      onParticleCount?.(built.count);
    };
    img.src = "/jwala-baheliya.jpg";

    return () => {
      cancelled = true;
      built?.geometry.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, isMobile]);

  return (
    <div
      ref={ref}
      data-cursor="canvas"
      className="relative h-[440px] w-full overflow-hidden rounded-3xl border border-slate-800/80 bg-[#03050c] shadow-[0_24px_80px_-24px_rgba(2,6,23,0.9)] sm:h-[540px] lg:h-full lg:min-h-[580px]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(245,176,65,0.08), rgba(56,189,248,0.06) 44%, transparent 74%)",
        }}
      />

      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-950/85 px-3 py-1 text-slate-200 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
          GLSL // {targetShape === "portrait" ? "Portrait Matrix" : `Morph · ${targetShape}`}
        </span>
        <span className="rounded-full border border-slate-700/70 bg-slate-950/80 px-3 py-1 text-sky-300 backdrop-blur-md">
          {engine ? `${engine.count.toLocaleString()} GPU Points` : "Sampling Pixels..."}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 z-10 flex items-center justify-between rounded-xl border border-white/[0.06] bg-slate-950/75 px-3.5 py-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-400 backdrop-blur-md">
        <span>Drag to Orbit 3D · Hover to Sculpt · Click for Pulse</span>
        <span className="hidden text-amber-300 sm:inline">Bezier Swirl Morph</span>
      </div>

      {!ready || !supported || !engine ? (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-sky-300">
            {!ready || supported ? "Segmenting Portrait & Building 3D Morph Targets..." : "WebGL Unavailable"}
          </div>
          <p className="mt-2 max-w-sm text-xs text-slate-400">
            Interactive GLSL particle morph engine mapping /jwala-baheliya.jpg into 3D shapes.
          </p>
        </div>
      ) : (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 0, 4.4], fov: 42 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <AmbientStarfield count={isMobile ? 700 : 1400} reducedMotion={reducedMotion} />
            <PortraitMorphField
              engine={engine}
              targetShape={targetShape}
              interactionMode={interactionMode}
              colorMode={colorMode}
              particleStyle={particleStyle}
              force={force}
              turbulence={turbulence}
              pointSize={pointSize}
              depthRelief={depthRelief}
              waveTrigger={waveTrigger}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              controlsRef={controlsRef}
            />
            <OrbitControls
              ref={controlsRef}
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.05}
              autoRotate={targetShape !== "portrait" && !reducedMotion}
              autoRotateSpeed={0.9}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={(Math.PI * 4) / 5}
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
