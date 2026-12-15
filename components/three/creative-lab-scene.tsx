"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

export type LabMode = "torus" | "waves" | "prism";

function KineticTorusDemo({ speed, wireframe }: { speed: number; wireframe: boolean }) {
  const knotRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * speed;
    if (knotRef.current) {
      knotRef.current.rotation.x += dt * 0.35;
      knotRef.current.rotation.y += dt * 0.52;
      knotRef.current.position.x = THREE.MathUtils.damp(knotRef.current.position.x, state.pointer.x * 0.4, 4, delta);
      knotRef.current.position.y = THREE.MathUtils.damp(knotRef.current.position.y, state.pointer.y * 0.3, 4, delta);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.4;
    }
  });

  return (
    <group>
      <mesh ref={knotRef}>
        <torusKnotGeometry args={[1.15, 0.34, 180, 28, 2, 3]} />
        <meshPhysicalMaterial
          color="#131926"
          metalness={0.88}
          roughness={0.14}
          clearcoat={1}
          iridescence={0.9}
          wireframe={wireframe}
          emissive="#f59e0b"
          emissiveIntensity={0.16}
        />
      </mesh>
      <mesh ref={haloRef} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[2.1, 0.015, 16, 120]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function WaveParticleField({ speed, count }: { speed: number; count: number }) {
  const ptsRef = useRef<THREE.Points>(null);

  const { positions, baseCoords } = useMemo(() => {
    const side = Math.round(Math.sqrt(count));
    const total = side * side;
    const pos = new Float32Array(total * 3);
    const base = new Float32Array(total * 2);
    let idx = 0;
    for (let ix = 0; ix < side; ix++) {
      for (let iz = 0; iz < side; iz++) {
        const x = (ix / (side - 1) - 0.5) * 5.2;
        const z = (iz / (side - 1) - 0.5) * 5.2;
        pos[idx * 3] = x;
        pos[idx * 3 + 1] = 0;
        pos[idx * 3 + 2] = z;
        base[idx * 2] = x;
        base[idx * 2 + 1] = z;
        idx++;
      }
    }
    return { positions: pos, baseCoords: base };
  }, [count]);

  useFrame((state) => {
    const pts = ptsRef.current;
    if (!pts) return;
    const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime * speed;
    const px = state.pointer.x * 2.4;
    const pz = -state.pointer.y * 2.4;
    for (let i = 0; i < attr.count; i++) {
      const x = baseCoords[i * 2];
      const z = baseCoords[i * 2 + 1];
      const dist = Math.hypot(x - px, z - pz);
      const ripple = Math.sin(dist * 3.2 - t * 3.0) * Math.exp(-dist * 0.45) * 0.65;
      const wave = Math.sin(x * 1.4 + t) * 0.24 + Math.cos(z * 1.3 + t * 0.85) * 0.24;
      attr.setY(i, wave + ripple);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ptsRef} rotation={[0.35, 0.45, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#38bdf8" size={0.055} transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

function GlassPrismLattice({ speed, wireframe }: { speed: number; wireframe: boolean }) {
  const grpRef = useRef<THREE.Group>(null);
  const shapes = useMemo(
    () => [
      { pos: [0, 0, 0] as [number, number, number], scale: 1.05, color: "#f5b041" },
      { pos: [-1.7, 0.65, -0.4] as [number, number, number], scale: 0.48, color: "#38bdf8" },
      { pos: [1.75, -0.55, 0.3] as [number, number, number], scale: 0.52, color: "#a78bfa" },
      { pos: [0.35, 1.45, -0.6] as [number, number, number], scale: 0.36, color: "#34d399" },
    ],
    [],
  );

  useFrame((state, delta) => {
    if (!grpRef.current) return;
    const dt = Math.min(delta, 0.05) * speed;
    grpRef.current.rotation.y += dt * 0.28;
    grpRef.current.rotation.x = THREE.MathUtils.damp(grpRef.current.rotation.x, -state.pointer.y * 0.3, 4, delta);
  });

  return (
    <group ref={grpRef}>
      {shapes.map((s, idx) => (
        <Float key={idx} speed={1.5 * speed} floatIntensity={0.6} rotationIntensity={0.7}>
          <mesh position={s.pos} scale={s.scale}>
            <octahedronGeometry args={[0.95, 0]} />
            <meshPhysicalMaterial
              color="#0f172a"
              metalness={0.2}
              roughness={0.08}
              transmission={wireframe ? 0 : 0.72}
              thickness={1.4}
              ior={1.52}
              wireframe={wireframe}
              emissive={s.color}
              emissiveIntensity={0.22}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export function CreativeLabCanvas({
  mode,
  speed,
  wireframe,
}: {
  mode: LabMode;
  speed: number;
  wireframe: boolean;
}) {
  const { supported, reducedMotion, isMobile, ready } = useWebGLReadiness();
  const { ref, inView } = useInView("160px");
  const effectiveSpeed = reducedMotion ? 0.15 : speed;

  return (
    <div
      ref={ref}
      className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-slate-950 via-card/90 to-slate-950 sm:h-[420px]"
    >
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span className="rounded-full border border-border/70 bg-background/70 px-3 py-1 backdrop-blur-md">
          WebGL R&amp;D Sandbox · {mode}
        </span>
        <span className="hidden rounded-full border border-border/70 bg-background/70 px-3 py-1 backdrop-blur-md sm:inline-block">
          Drag to orbit · Move pointer
        </span>
      </div>

      {!ready || !supported ? (
        <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
          WebGL preview unavailable on this device
        </div>
      ) : (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 1.75]}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 0.6, 5.5], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 5, 4]} intensity={1.7} color="#fffbeb" />
            <pointLight position={[-4, -2, 3]} intensity={1.4} color="#38bdf8" />
            <Environment resolution={128}>
              <Lightformer form="rect" intensity={2} color="#f5b041" position={[4, 2, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.8} color="#38bdf8" position={[-4, -2, 2]} scale={[4, 2, 1]} target={[0, 0, 0]} />
            </Environment>

            {mode === "torus" && <KineticTorusDemo speed={effectiveSpeed} wireframe={wireframe} />}
            {mode === "waves" && <WaveParticleField speed={effectiveSpeed} count={isMobile ? 625 : 1225} />}
            {mode === "prism" && <GlassPrismLattice speed={effectiveSpeed} wireframe={wireframe} />}

            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.05} />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
