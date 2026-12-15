"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CORE_TECHNOLOGIES } from "@/lib/resume-data";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

type TechNode = (typeof CORE_TECHNOLOGIES)[number] & {
  pos: [number, number, number];
  color: string;
};

const CATEGORY_COLORS: Record<string, string> = {
  Frameworks: "#f5b041",
  Languages: "#38bdf8",
  "Markup & Style": "#fb7185",
  "UI Systems": "#34d399",
  State: "#a78bfa",
  Motion: "#f472b6",
  "Creative Lab": "#22d3ee",
};

function ConstellationGraph({
  nodes,
  selectedName,
  onSelect,
  reducedMotion,
}: {
  nodes: TechNode[];
  selectedName: string;
  onSelect: (name: string) => void;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const edges = useMemo(() => {
    const pairs: [[number, number, number], [number, number, number]][] = [];
    for (let i = 0; i < nodes.length; i++) {
      const next = nodes[(i + 1) % nodes.length];
      const jump = nodes[(i + 4) % nodes.length];
      pairs.push([nodes[i].pos, next.pos]);
      if (i % 2 === 0) pairs.push([nodes[i].pos, jump.pos]);
    }
    return pairs;
  }, [nodes]);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {/* Central wireframe nucleus */}
      <mesh>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial color="#1e293b" wireframe transparent opacity={0.35} />
      </mesh>

      {/* Constellation edges */}
      {edges.map((pts, idx) => (
        <Line key={idx} points={pts} color="#94a3b8" lineWidth={0.7} transparent opacity={0.22} />
      ))}

      {/* Tech nodes */}
      {nodes.map((node) => {
        const active = node.name === selectedName;
        return (
          <group key={node.name} position={node.pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelect(node.name);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
              scale={active ? 1.55 : 1}
            >
              <sphereGeometry args={[0.14, 20, 20]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={active ? 1.3 : 0.45}
                roughness={0.25}
                metalness={0.5}
              />
            </mesh>
            <Html distanceFactor={8} center style={{ pointerEvents: "auto" }}>
              <button
                type="button"
                onClick={() => onSelect(node.name)}
                className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider transition-all ${
                  active
                    ? "scale-110 border-accent bg-accent text-accent-foreground shadow-lg"
                    : "border-white/15 bg-slate-950/80 text-slate-200 backdrop-blur-md hover:border-accent/60"
                }`}
              >
                {node.name}
              </button>
            </Html>
          </group>
        );
      })}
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

  const nodes: TechNode[] = useMemo(() => {
    const n = CORE_TECHNOLOGIES.length;
    const radius = 2.45;
    return CORE_TECHNOLOGIES.map((tech, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        ...tech,
        pos: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi) * 0.88,
          radius * Math.sin(phi) * Math.sin(theta),
        ],
        color: CATEGORY_COLORS[tech.category] ?? "#f5b041",
      };
    });
  }, []);

  return (
    <div
      ref={ref}
      className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card/80 via-background/60 to-card/70 backdrop-blur-xl sm:h-[430px]"
    >
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>3D Stack Constellation</span>
        <span className="rounded-full border border-border/70 bg-background/70 px-2.5 py-0.5 backdrop-blur-md">
          Drag to orbit · Click node
        </span>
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
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-card/70 text-foreground"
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
            camera={{ position: [0, 0.3, 6.2], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.65} />
            <pointLight position={[5, 5, 5]} intensity={1.3} color="#f5b041" />
            <pointLight position={[-5, -4, -3]} intensity={1.1} color="#38bdf8" />
            <ConstellationGraph
              nodes={nodes}
              selectedName={selectedName}
              onSelect={onSelect}
              reducedMotion={reducedMotion}
            />
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.06}
              autoRotate={!reducedMotion}
              autoRotateSpeed={0.6}
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
