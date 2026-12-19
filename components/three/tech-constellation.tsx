"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { CORE_TECHNOLOGIES } from "@/lib/resume-data";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

type CameraPreset = "iso" | "top" | "side";

type PlanetSpec = (typeof CORE_TECHNOLOGIES)[number] & {
  orbitIdx: number;
  radius: number;
  speed: number;
  startAngle: number;
  planetSize: number;
  color: string;
  bandColor: string;
  tilt: [number, number, number];
  hasRing?: boolean;
  hasMoon?: boolean;
  shortCode: string;
};

export const ORBIT_DEFS: {
  r: number;
  speed: number;
  tilt: [number, number, number];
  color: string;
  label: string;
}[] = [
  { r: 1.5, speed: 0.24, tilt: [0.1, 0, 0.06], color: "#f5b041", label: "Core Frameworks" },
  { r: 2.28, speed: 0.16, tilt: [-0.1, 0, -0.07], color: "#38bdf8", label: "UI Systems & State" },
  { r: 3.0, speed: 0.115, tilt: [0.07, 0, -0.1], color: "#34d399", label: "Markup & Styling" },
  { r: 3.72, speed: 0.08, tilt: [-0.08, 0, 0.09], color: "#a78bfa", label: "Motion & WebGL" },
];

export const PLANET_META: Record<
  string,
  {
    orbitIdx: number;
    size: number;
    color: string;
    bandColor: string;
    hasRing?: boolean;
    hasMoon?: boolean;
    code: string;
  }
> = {
  "React.js": { orbitIdx: 0, size: 0.2, color: "#38bdf8", bandColor: "#0284c7", hasRing: true, code: "RCT" },
  "Next.js": { orbitIdx: 0, size: 0.19, color: "#e2e8f0", bandColor: "#64748b", hasMoon: true, code: "NXT" },
  TypeScript: { orbitIdx: 0, size: 0.17, color: "#60a5fa", bandColor: "#1d4ed8", code: "TS" },
  "JavaScript ES6+": { orbitIdx: 0, size: 0.16, color: "#facc15", bandColor: "#ca8a04", code: "ES6" },

  "Tailwind CSS": { orbitIdx: 1, size: 0.18, color: "#22d3ee", bandColor: "#0e7490", hasRing: true, code: "TW" },
  "Material UI": { orbitIdx: 1, size: 0.16, color: "#3b82f6", bandColor: "#1e40af", code: "MUI" },
  "shadcn/ui": { orbitIdx: 1, size: 0.15, color: "#cbd5e1", bandColor: "#475569", code: "SHD" },
  Zustand: { orbitIdx: 1, size: 0.16, color: "#f59e0b", bandColor: "#b45309", hasMoon: true, code: "ZST" },

  HTML5: { orbitIdx: 2, size: 0.17, color: "#fb7185", bandColor: "#be123c", code: "H5" },
  "CSS3 & SCSS": { orbitIdx: 2, size: 0.17, color: "#f472b6", bandColor: "#9d174d", hasRing: true, code: "SCSS" },

  GSAP: { orbitIdx: 3, size: 0.18, color: "#34d399", bandColor: "#047857", hasMoon: true, code: "GSAP" },
  Lottie: { orbitIdx: 3, size: 0.15, color: "#2dd4bf", bandColor: "#0f766e", code: "LOT" },
  "SVG & CSS Animations": { orbitIdx: 3, size: 0.16, color: "#c084fc", bandColor: "#7e22ce", code: "SVG" },
  "Three.js / R3F": { orbitIdx: 3, size: 0.2, color: "#a78bfa", bandColor: "#5b21b6", hasRing: true, hasMoon: true, code: "R3F" },
};

function createSolarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#fb923c");
  grad.addColorStop(0.5, "#f59e0b");
  grad.addColorStop(1, "#fde047");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Solar granulation & flare mottling
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 256;
    const r = 4 + (i % 14);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 251, 235, 0.22)" : "rgba(194, 65, 12, 0.2)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlanetTexture(base: string, band: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 128);

  // Subtle planetary atmospheric bands
  for (let y = 0; y < 128; y += 14) {
    ctx.fillStyle = band;
    ctx.globalAlpha = 0.25 + ((y * 13) % 10) * 0.025;
    ctx.fillRect(0, y, 256, 6 + (y % 5));
  }
  ctx.globalAlpha = 1;

  // Polar ice/specular shading
  const poles = ctx.createLinearGradient(0, 0, 0, 128);
  poles.addColorStop(0, "rgba(255,255,255,0.28)");
  poles.addColorStop(0.25, "rgba(255,255,255,0)");
  poles.addColorStop(0.75, "rgba(0,0,0,0)");
  poles.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = poles;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Starfield({ count = 750 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 13 + ((i * 73) % 100) * 0.18;
      const theta = (i * 2.399963) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#cbd5e1" size={0.055} transparent opacity={0.62} sizeAttenuation />
    </points>
  );
}

function AsteroidBelt({ count = 240, speedMult }: { count?: number; speedMult: number }) {
  const beltRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.08;
      const radius = 2.6 + ((i * 19) % 100) * 0.0022;
      const y = (((i * 31) % 100) / 100 - 0.5) * 0.14;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!beltRef.current || speedMult === 0) return;
    beltRef.current.rotation.y += Math.min(delta, 0.05) * 0.045 * speedMult;
  });

  return (
    <points ref={beltRef} rotation={[0.04, 0, -0.04]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#94a3b8" size={0.03} transparent opacity={0.42} sizeAttenuation />
    </points>
  );
}

function SolarCore({ speedMult }: { speedMult: number }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const coronaInnerRef = useRef<THREE.Mesh>(null);
  const coronaOuterRef = useRef<THREE.Mesh>(null);
  const magRing1Ref = useRef<THREE.Mesh>(null);
  const magRing2Ref = useRef<THREE.Mesh>(null);

  const solarTex = useMemo(() => createSolarTexture(), []);
  useEffect(() => () => solarTex.dispose(), [solarTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * Math.max(speedMult, 0.25);
    const t = state.clock.elapsedTime;
    if (coreRef.current) coreRef.current.rotation.y += dt * 0.22;
    if (magRing1Ref.current) magRing1Ref.current.rotation.z += dt * 0.35;
    if (magRing2Ref.current) magRing2Ref.current.rotation.x -= dt * 0.28;
    if (coronaInnerRef.current) {
      coronaInnerRef.current.scale.setScalar(1 + Math.sin(t * 2.1) * 0.04);
    }
    if (coronaOuterRef.current) {
      coronaOuterRef.current.scale.setScalar(1 + Math.cos(t * 1.6) * 0.055);
    }
  });

  return (
    <group>
      <pointLight intensity={3.8} distance={15} decay={1.1} color="#fbbf24" />
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.5, 36, 36]} />
        <meshStandardMaterial
          map={solarTex}
          emissive="#f59e0b"
          emissiveMap={solarTex}
          emissiveIntensity={1.45}
          roughness={0.4}
        />
      </mesh>
      {/* Volumetric layered solar corona */}
      <mesh ref={coronaInnerRef}>
        <sphereGeometry args={[0.64, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh ref={coronaOuterRef}>
        <sphereGeometry args={[0.84, 32, 32]} />
        <meshBasicMaterial color="#f97316" transparent opacity={0.09} depthWrite={false} />
      </mesh>
      {/* Sleek orbital solar magnetic arcs instead of jagged wireframe */}
      <mesh ref={magRing1Ref} rotation={[Math.PI / 2.6, 0.3, 0]}>
        <torusGeometry args={[0.72, 0.006, 12, 72]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.45} />
      </mesh>
      <mesh ref={magRing2Ref} rotation={[-Math.PI / 3.1, -0.4, 0.5]}>
        <torusGeometry args={[0.78, 0.005, 12, 72]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

function OrbitRingLine({
  radius,
  tilt,
  color,
  highlighted,
}: {
  radius: number;
  tilt: [number, number, number];
  color: string;
  highlighted: boolean;
}) {
  const pts = useMemo(() => {
    const segs = 100;
    const arr: [number, number, number][] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      arr.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);
    }
    return arr;
  }, [radius]);

  return (
    <group rotation={tilt}>
      <Line
        points={pts}
        color={highlighted ? color : "#475569"}
        lineWidth={highlighted ? 1.6 : 0.75}
        transparent
        opacity={highlighted ? 0.78 : 0.28}
      />
    </group>
  );
}

function createCalloutTexture(text: string, active: boolean, hovered: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = "700 28px ui-monospace, SFMono-Regular, Menlo, monospace";
  const measured = Math.min(440, Math.max(130, ctx.measureText(text).width + 52));
  const pillX = (canvas.width - measured) / 2;
  const pillY = 18;
  const pillH = 62;

  ctx.fillStyle = active ? "rgba(11, 25, 56, 0.94)" : hovered ? "rgba(15, 29, 64, 0.92)" : "rgba(11, 22, 48, 0.78)";
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, measured, pillH, 14);
  ctx.fill();

  ctx.strokeStyle = active
    ? "rgba(56, 189, 248, 0.95)"
    : hovered
      ? "rgba(245, 176, 65, 0.85)"
      : "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = active ? 3.5 : 2.5;
  ctx.stroke();

  ctx.fillStyle = active ? "#bae6fd" : hovered ? "#fde68a" : "#cbd5e1";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, pillY + pillH / 2 + 1);

  ctx.strokeStyle = active ? "rgba(56, 189, 248, 0.9)" : "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, pillY + pillH);
  ctx.lineTo(canvas.width / 2, canvas.height - 8);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function PlanetBody({
  planet,
  active,
  speedMult,
  onSelect,
}: {
  planet: PlanetSpec;
  active: boolean;
  speedMult: number;
  onSelect: (name: string) => void;
}) {
  const planetWrapRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const reticleRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(planet.startAngle);
  const [hovered, setHovered] = useState(false);

  const planetTex = useMemo(
    () => createPlanetTexture(planet.color, planet.bandColor),
    [planet.color, planet.bandColor],
  );
  useEffect(() => () => planetTex.dispose(), [planetTex]);

  const calloutLabel = active ? `LOCKED // ${planet.name.toUpperCase()}` : planet.shortCode;
  const labelTex = useMemo(
    () => createCalloutTexture(calloutLabel, active, hovered),
    [calloutLabel, active, hovered],
  );
  useEffect(() => () => labelTex.dispose(), [labelTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    angleRef.current += dt * planet.speed * speedMult;

    if (planetWrapRef.current) {
      planetWrapRef.current.position.set(
        Math.cos(angleRef.current) * planet.radius,
        0,
        Math.sin(angleRef.current) * planet.radius,
      );
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += dt * 0.45;
      const targetScale = active ? 1.32 : hovered ? 1.18 : 1;
      meshRef.current.scale.setScalar(
        THREE.MathUtils.damp(meshRef.current.scale.x, targetScale, 8, dt),
      );
    }
    if (moonRef.current) {
      const ma = angleRef.current * 4.2;
      moonRef.current.position.set(Math.cos(ma) * 0.34, 0.05, Math.sin(ma) * 0.34);
    }
    if (reticleRef.current) {
      reticleRef.current.rotation.z += dt * 0.9;
    }
  });

  const showHighlight = active || hovered;

  return (
    <group rotation={planet.tilt}>
      <group
        ref={planetWrapRef}
        position={[
          Math.cos(planet.startAngle) * planet.radius,
          0,
          Math.sin(planet.startAngle) * planet.radius,
        ]}
      >
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(planet.name);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[planet.planetSize, 28, 28]} />
          <meshPhysicalMaterial
            map={planetTex}
            emissive={planet.color}
            emissiveIntensity={showHighlight ? 0.65 : 0.14}
            roughness={0.35}
            metalness={0.18}
            clearcoat={0.5}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Subtle atmospheric rim halo */}
        <mesh scale={1.16}>
          <sphereGeometry args={[planet.planetSize, 20, 20]} />
          <meshBasicMaterial
            color={planet.color}
            transparent
            opacity={showHighlight ? 0.22 : 0.07}
            depthWrite={false}
          />
        </mesh>

        {/* Saturn-style orbital ring */}
        {planet.hasRing && (
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <ringGeometry args={[planet.planetSize * 1.48, planet.planetSize * 2.02, 40]} />
            <meshBasicMaterial
              color={planet.color}
              side={THREE.DoubleSide}
              transparent
              opacity={showHighlight ? 0.72 : 0.36}
            />
          </mesh>
        )}

        {/* Orbiting micro-satellite */}
        {planet.hasMoon && (
          <mesh ref={moonRef} position={[0.34, 0.05, 0]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={0.65} />
          </mesh>
        )}

        {/* Active Target-Lock orbital ring */}
        {active && (
          <mesh ref={reticleRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[planet.planetSize * 1.85, planet.planetSize * 2.02, 36]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.92} />
          </mesh>
        )}

        {/* Native WebGL sprite callout — avoids React 19 Drei <Html> unmount race */}
        <sprite
          position={[0, planet.planetSize + 0.44, 0]}
          scale={[active ? 1.55 : 1.05, active ? 0.39 : 0.27, 1]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(planet.name);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <spriteMaterial map={labelTex} transparent depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => {
    if (preset === "top") return new THREE.Vector3(0, 9.2, 1.5);
    if (preset === "side") return new THREE.Vector3(0.5, 2.0, 9.0);
    return new THREE.Vector3(0, 4.9, 8.2);
  }, [preset]);
  const presetKeyRef = useRef(preset);
  const animatingRef = useRef(false);

  if (presetKeyRef.current !== preset) {
    presetKeyRef.current = preset;
    animatingRef.current = true;
  }

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const dt = Math.min(delta, 0.05);
    camera.position.lerp(targetPos, 1 - Math.exp(-5 * dt));
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(targetPos) < 0.04) {
      animatingRef.current = false;
    }
  });

  return null;
}

function OrreryStage({
  planets,
  selectedName,
  onSelect,
  effectiveSpeed,
  reducedMotion,
  isMobile,
}: {
  planets: PlanetSpec[];
  selectedName: string;
  onSelect: (name: string) => void;
  effectiveSpeed: number;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const { viewport } = useThree();
  const activePlanet = planets.find((p) => p.name === selectedName) ?? planets[0];
  const orreryScale = Math.min(1, Math.max(0.68, viewport.width / 8.5));

  return (
    <group scale={orreryScale}>
      <Starfield count={isMobile ? 350 : 750} />
      <AsteroidBelt count={isMobile ? 120 : 240} speedMult={effectiveSpeed} />
      <SolarCore speedMult={effectiveSpeed} />

      {ORBIT_DEFS.map((orb, idx) => (
        <OrbitRingLine
          key={idx}
          radius={orb.r}
          tilt={orb.tilt}
          color={orb.color}
          highlighted={activePlanet.orbitIdx === idx}
        />
      ))}

      {planets.map((planet) => (
        <PlanetBody
          key={planet.name}
          planet={planet}
          active={planet.name === selectedName}
          speedMult={effectiveSpeed}
          onSelect={onSelect}
        />
      ))}

      {!reducedMotion && (
        <Sparkles count={24} scale={8.5} size={1.15} speed={0.2} opacity={0.32} color="#38bdf8" />
      )}
    </group>
  );
}

export function TechConstellation({
  selectedName,
  onSelect,
}: {
  selectedName: string;
  onSelect: (name: string) => void;
}) {
  const { supported, reducedMotion, isMobile, ready } = useWebGLReadiness();
  const { ref, inView } = useInView("160px");
  const [speedMult, setSpeedMult] = useState<number>(1);
  const [preset, setPreset] = useState<CameraPreset>("iso");

  const planets: PlanetSpec[] = useMemo(() => {
    const perOrbitCounts = [0, 0, 0, 0];
    const perOrbitTotals = [4, 4, 2, 4];

    return CORE_TECHNOLOGIES.map((tech) => {
      const cfg = PLANET_META[tech.name] ?? {
        orbitIdx: 1,
        size: 0.16,
        color: "#f5b041",
        bandColor: "#b45309",
        code: tech.name.slice(0, 3).toUpperCase(),
      };
      const orbit = ORBIT_DEFS[cfg.orbitIdx];
      const slot = perOrbitCounts[cfg.orbitIdx]++;
      const total = perOrbitTotals[cfg.orbitIdx];
      const startAngle = (slot / total) * Math.PI * 2 + cfg.orbitIdx * 0.75;

      return {
        ...tech,
        orbitIdx: cfg.orbitIdx,
        radius: orbit.r,
        speed: orbit.speed,
        startAngle,
        planetSize: cfg.size,
        color: cfg.color,
        bandColor: cfg.bandColor,
        tilt: orbit.tilt,
        hasRing: cfg.hasRing,
        hasMoon: cfg.hasMoon,
        shortCode: cfg.code,
      };
    });
  }, []);

  const activePlanet = planets.find((p) => p.name === selectedName) ?? planets[0];
  const effectiveSpeed = reducedMotion ? 0 : speedMult;

  return (
    <div
      ref={ref}
      data-cursor="canvas"
      className="relative h-[430px] w-full overflow-hidden rounded-3xl border border-slate-800/80 bg-[#03060f] shadow-[0_24px_80px_-24px_rgba(2,6,23,0.9)] sm:h-[490px]"
    >
      {/* Subtle deep-space radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(245,158,11,0.09), rgba(56,189,248,0.05) 38%, transparent 72%)",
        }}
      />

      {/* Corner NASA reticle brackets */}
      <div aria-hidden className="pointer-events-none absolute inset-3 z-10 rounded-2xl border border-white/[0.04]" />

      {/* NASA Mission Control Top Bar */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-950/85 px-3 py-1 text-slate-200 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>NASA // Stack Orrery</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {(["iso", "top", "side"] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPreset(p)}
              className={`rounded-full border px-2.5 py-0.5 text-[9.5px] uppercase tracking-widest transition ${
                preset === p
                  ? "border-sky-400 bg-sky-400/20 text-sky-200"
                  : "border-slate-700/70 bg-slate-950/75 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSpeedMult((s) => (s === 0 ? 1 : s === 1 ? 2 : 0))}
            className="rounded-full border border-amber-400/45 bg-amber-400/10 px-2.5 py-0.5 text-[9.5px] uppercase tracking-widest text-amber-300 transition hover:bg-amber-400/20"
          >
            {speedMult === 0 ? "Paused" : `${speedMult}x Orbit`}
          </button>
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 z-10 flex items-center justify-between rounded-xl border border-white/[0.06] bg-slate-950/75 px-3.5 py-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-400 backdrop-blur-md">
        <span>
          Target: <strong className="text-sky-300">{activePlanet.name}</strong> · Orbit{" "}
          {activePlanet.orbitIdx + 1} ({activePlanet.radius.toFixed(2)} AU)
        </span>
        <span className="hidden sm:inline">Drag to Orbit · Click Planet to Lock</span>
      </div>

      {!ready || !supported ? (
        <div className="flex h-full flex-wrap items-center justify-center gap-2 p-8">
          {CORE_TECHNOLOGIES.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => onSelect(t.name)}
              className={`rounded-full border px-3 py-1.5 font-mono text-xs transition ${
                selectedName === t.name
                  ? "border-sky-400 bg-sky-400/20 text-sky-200"
                  : "border-slate-700 bg-slate-900/70 text-slate-200"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      ) : (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 1.75]}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 4.9, 8.2], fov: 40 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.42} />
            <directionalLight position={[6, 8, 4]} intensity={0.85} color="#cbd5e1" />

            <CameraRig preset={preset} />
            <OrreryStage
              planets={planets}
              selectedName={selectedName}
              onSelect={onSelect}
              effectiveSpeed={effectiveSpeed}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.06}
              minPolarAngle={0.25}
              maxPolarAngle={Math.PI / 2.0}
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
