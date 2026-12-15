"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { WebGLErrorBoundary, useInView, useWebGLReadiness } from "./webgl-guard";

export type LabMode = "jarvis" | "blackhole" | "satellite" | "gravity";

const DISK_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISK_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r < 0.34 || r > 0.98) discard;

    float angle = atan(centered.y, centered.x);
    float swirl = angle + (1.4 / (r + 0.15)) - uTime * 1.1;
    float n1 = noise(vec2(r * 10.0, swirl * 2.5));
    float n2 = noise(vec2(r * 22.0 - uTime * 0.4, swirl * 5.0));
    float band = smoothstep(0.34, 0.44, r) * (1.0 - smoothstep(0.75, 0.98, r));

    float intensity = band * (0.45 + 0.55 * n1 * 0.7 + 0.35 * n2);
    vec3 innerHot = vec3(1.0, 0.88, 0.55);
    vec3 midAmber = vec3(0.96, 0.62, 0.14);
    vec3 outerCyan = vec3(0.22, 0.74, 0.97);

    vec3 col = mix(innerHot, midAmber, smoothstep(0.36, 0.65, r));
    col = mix(col, outerCyan, smoothstep(0.68, 0.95, r) * 0.75);

    gl_FragColor = vec4(col * (0.7 + intensity * 1.15), clamp(intensity * 1.35, 0.0, 0.95));
  }
`;

function DeepStarfield({ count = 600 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 10 + ((i * 89) % 100) * 0.16;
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
      <pointsMaterial color="#cbd5e1" size={0.048} transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

function EventHorizonScene({ speed, wireframe }: { speed: number; wireframe: boolean }) {
  const rigRef = useRef<THREE.Group>(null);
  const diskMatRef = useRef<THREE.ShaderMaterial>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * speed;
    if (diskMatRef.current) {
      diskMatRef.current.uniforms.uTime.value += dt;
    }
    if (rigRef.current) {
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        0.35 - state.pointer.y * 0.22,
        4,
        delta,
      );
      rigRef.current.rotation.z = THREE.MathUtils.damp(
        rigRef.current.rotation.z,
        -0.18 + state.pointer.x * 0.18,
        4,
        delta,
      );
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.25;
    }
  });

  return (
    <group ref={rigRef} rotation={[0.35, 0, -0.18]}>
      {/* Event horizon void */}
      <mesh>
        <sphereGeometry args={[0.92, 40, 40]} />
        <meshBasicMaterial color="#020308" wireframe={wireframe} />
      </mesh>

      {/* Gravitational lensing photon ring */}
      <mesh ref={haloRef}>
        <torusGeometry args={[1.02, 0.024, 16, 120]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.85} />
      </mesh>

      {/* Vertical Einstein ring distortion */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[1.22, 0.014, 16, 120]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} />
      </mesh>

      {/* Swirling GLSL accretion disk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.6, 5.6, wireframe ? 24 : 1, wireframe ? 24 : 1]} />
        <shaderMaterial
          ref={diskMatRef}
          vertexShader={DISK_VERT}
          fragmentShader={DISK_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

function JWSTSpaceProbe({ speed, wireframe }: { speed: number; wireframe: boolean }) {
  const probeRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);

  // 7-hex JWST-inspired primary mirror honeycomb offsets
  const hexPositions = useMemo<[number, number, number][]>(() => {
    const r = 0.42;
    const pts: [number, number, number][] = [[0, 0, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * speed;
    if (probeRef.current) {
      probeRef.current.rotation.y += dt * 0.28;
      probeRef.current.rotation.x = THREE.MathUtils.damp(
        probeRef.current.rotation.x,
        0.18 - state.pointer.y * 0.25,
        4,
        delta,
      );
    }
    if (scanRingRef.current) {
      scanRingRef.current.rotation.z += dt * 0.45;
    }
  });

  return (
    <Float speed={1.4 * speed} floatIntensity={0.35} rotationIntensity={0.2}>
      <group ref={probeRef} rotation={[0.18, -0.45, 0]}>
        {/* Gold-coated beryllium hexagonal mirror array */}
        <group position={[0, 0.55, 0.25]}>
          {hexPositions.map((pos, idx) => (
            <mesh key={idx} position={pos} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 0.05, 6]} />
              <meshPhysicalMaterial
                color="#f59e0b"
                metalness={0.95}
                roughness={0.12}
                clearcoat={1}
                emissive="#b45309"
                emissiveIntensity={0.22}
                wireframe={wireframe}
              />
            </mesh>
          ))}
        </group>

        {/* Secondary mirror tripod struts & focal receiver */}
        <mesh position={[0, 0.55, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.13, 0.14, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>
        {[
          [0, 1.1, 0.25],
          [-0.45, 0.15, 0.25],
          [0.45, 0.15, 0.25],
        ].map((start, idx) => {
          const s = new THREE.Vector3(...start);
          const e = new THREE.Vector3(0, 0.55, 1.15);
          const mid = s.clone().add(e).multiplyScalar(0.5);
          const len = s.distanceTo(e);
          const dir = e.clone().sub(s).normalize();
          const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          return (
            <mesh key={idx} position={mid} quaternion={quat}>
              <cylinderGeometry args={[0.015, 0.015, len, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
          );
        })}

        {/* Multi-layer kapton sunshield diamond */}
        {[-0.22, -0.32, -0.42].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1 - idx * 0.06, 1, 1 - idx * 0.06]}>
            <boxGeometry args={[2.1, 0.025, 1.45]} />
            <meshPhysicalMaterial
              color={idx === 0 ? "#cbd5e1" : "#1e293b"}
              metalness={0.82}
              roughness={0.25}
              iridescence={0.65}
              wireframe={wireframe}
            />
          </mesh>
        ))}

        {/* Telemetry orbital scan ring */}
        <mesh ref={scanRingRef} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[1.95, 0.01, 12, 110]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
        </mesh>
      </group>
    </Float>
  );
}

function GravityWellScene({ speed, count }: { speed: number; count: number }) {
  const ptsRef = useRef<THREE.Points>(null);
  const pulsarRef = useRef<THREE.Mesh>(null);

  const { positions, colors, baseCoords } = useMemo(() => {
    const side = Math.round(Math.sqrt(count));
    const total = side * side;
    const pos = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const base = new Float32Array(total * 2);
    let idx = 0;
    for (let ix = 0; ix < side; ix++) {
      for (let iz = 0; iz < side; iz++) {
        const x = (ix / (side - 1) - 0.5) * 6.0;
        const z = (iz / (side - 1) - 0.5) * 6.0;
        pos[idx * 3] = x;
        pos[idx * 3 + 1] = 0;
        pos[idx * 3 + 2] = z;
        col[idx * 3] = 0.22;
        col[idx * 3 + 1] = 0.74;
        col[idx * 3 + 2] = 0.97;
        base[idx * 2] = x;
        base[idx * 2 + 1] = z;
        idx++;
      }
    }
    return { positions: pos, colors: col, baseCoords: base };
  }, [count]);

  const deepColor = useMemo(() => new THREE.Color("#f59e0b"), []);
  const rimColor = useMemo(() => new THREE.Color("#38bdf8"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const pts = ptsRef.current;
    if (!pts) return;
    const posAttr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
    const colAttr = pts.geometry.getAttribute("color") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime * speed;
    const px = state.pointer.x * 2.4;
    const pz = -state.pointer.y * 2.4;

    for (let i = 0; i < posAttr.count; i++) {
      const x = baseCoords[i * 2];
      const z = baseCoords[i * 2 + 1];
      const centerDist = Math.hypot(x, z);
      const pointerDist = Math.hypot(x - px, z - pz);

      const well = -1.55 / (centerDist * centerDist + 0.65);
      const ripple = Math.sin(pointerDist * 3.8 - t * 3.2) * Math.exp(-pointerDist * 0.45) * 0.42;
      const y = well + ripple + 0.35;
      posAttr.setY(i, y);

      const mixT = THREE.MathUtils.clamp((y + 1.2) / 1.6, 0, 1);
      tmpColor.copy(deepColor).lerp(rimColor, mixT);
      colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    if (pulsarRef.current) {
      pulsarRef.current.rotation.y += Math.min(delta, 0.05) * speed * 1.2;
    }
  });

  return (
    <group rotation={[0.35, 0.35, 0]}>
      <mesh ref={pulsarRef} position={[0, 0.45, 0]}>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={1.6} />
      </mesh>
      <points ref={ptsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial vertexColors size={0.055} transparent opacity={0.9} sizeAttenuation />
      </points>
    </group>
  );
}

function JarvisHoloCore({ speed, wireframe }: { speed: number; wireframe: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const ring4Ref = useRef<THREE.Mesh>(null);
  const rigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * speed;
    const t = state.clock.elapsedTime;
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        state.pointer.x * 0.45,
        4,
        delta,
      );
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        -state.pointer.y * 0.3,
        4,
        delta,
      );
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.55;
      const pulse = 1 + Math.sin(t * 2.8) * 0.06;
      coreRef.current.scale.setScalar(pulse);
    }
    if (cageRef.current) {
      cageRef.current.rotation.y -= dt * 0.35;
      cageRef.current.rotation.x += dt * 0.22;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.65;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * 0.48;
    if (ring3Ref.current) ring3Ref.current.rotation.z += dt * 0.36;
    if (ring4Ref.current) ring4Ref.current.rotation.y += dt * 0.42;
  });

  return (
    <group ref={rigRef}>
      {/* Central Arc-Reactor / Neural Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.62, 2]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.65}
          wireframe={wireframe}
          roughness={0.2}
        />
      </mesh>

      {/* Outer holographic neural lattice */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color="#7dd3fc" wireframe transparent opacity={0.42} />
      </mesh>

      {/* Segmented holographic HUD arc rings */}
      <mesh ref={ring1Ref} rotation={[0.25, 0.2, 0]}>
        <ringGeometry args={[1.32, 1.38, 48, 1, 0, Math.PI * 1.45]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-0.45, 0.35, 0.8]}>
        <ringGeometry args={[1.56, 1.62, 48, 1, 0, Math.PI * 1.2]} />
        <meshBasicMaterial color="#f5b041" side={THREE.DoubleSide} transparent opacity={0.78} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[Math.PI / 2.6, -0.3, 0]}>
        <ringGeometry args={[1.82, 1.86, 64, 1, 0, Math.PI * 1.65]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.55} />
      </mesh>
      <mesh ref={ring4Ref} rotation={[0.1, 0, Math.PI / 4]}>
        <torusGeometry args={[2.12, 0.012, 12, 96]} />
        <meshBasicMaterial color="#f5b041" transparent opacity={0.42} />
      </mesh>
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

  const modeLabel =
    mode === "jarvis"
      ? "J.A.R.V.I.S. // HOLO-CORE"
      : mode === "blackhole"
        ? "GARGANTUA // EVENT HORIZON"
        : mode === "satellite"
          ? "JWST // DEEP SPACE PROBE"
          : "EINSTEIN // GRAVITY WELL";

  return (
    <div
      ref={ref}
      className="relative h-[400px] w-full overflow-hidden rounded-3xl border border-slate-800/80 bg-[#03060f] shadow-[0_24px_80px_-24px_rgba(2,6,23,0.9)] sm:h-[460px]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(245,158,11,0.08), rgba(56,189,248,0.06) 42%, transparent 74%)",
        }}
      />

      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-950/85 px-3 py-1 text-slate-200 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
          NASA // {modeLabel}
        </span>
        <span className="hidden rounded-full border border-slate-700/70 bg-slate-950/80 px-3 py-1 text-slate-400 backdrop-blur-md sm:inline-block">
          Drag to Orbit · Move Pointer
        </span>
      </div>

      {!ready || !supported ? (
        <div className="flex h-full items-center justify-center font-mono text-xs text-slate-400">
          WebGL preview unavailable on this device
        </div>
      ) : (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 1.75]}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 1.15, 5.6], fov: 42 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.45} />
            <directionalLight position={[4, 6, 4]} intensity={2.0} color="#fffbeb" />
            <pointLight position={[-4, -2, 3]} intensity={1.5} color="#38bdf8" />
            <pointLight position={[3, 2, -2]} intensity={1.3} color="#f5b041" />

            <Environment resolution={128}>
              <Lightformer form="rect" intensity={2.2} color="#f5b041" position={[4, 2, 3]} scale={[5, 2, 1]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={2.0} color="#38bdf8" position={[-4, -2, 3]} scale={[5, 2, 1]} target={[0, 0, 0]} />
            </Environment>

            <DeepStarfield count={isMobile ? 280 : 600} />

            {mode === "jarvis" && <JarvisHoloCore speed={effectiveSpeed} wireframe={wireframe} />}
            {mode === "blackhole" && <EventHorizonScene speed={effectiveSpeed} wireframe={wireframe} />}
            {mode === "satellite" && <JWSTSpaceProbe speed={effectiveSpeed} wireframe={wireframe} />}
            {mode === "gravity" && <GravityWellScene speed={effectiveSpeed} count={isMobile ? 625 : 1225} />}

            {!reducedMotion && (
              <Sparkles count={24} scale={6.5} size={1.3} speed={0.22} opacity={0.35} color="#38bdf8" />
            )}

            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.05} />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
