"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerspectiveCamera } from "@react-three/drei";
import { Bloom, BrightnessContrast, EffectComposer, Vignette } from "@react-three/postprocessing";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function CameraRig({
  cameraRef,
  mouseRef,
  scrollRef,
}: {
  cameraRef: React.MutableRefObject<THREE.PerspectiveCamera | null>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
}) {
  useFrame(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const targetX = 3 + mouseRef.current.x * 0.25;
    const targetY = 2 + mouseRef.current.y * 0.12;
    const targetZ = 5 - scrollRef.current * 0.8;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function FlowEnergy({
  scrollRef,
  hovered,
}: {
  scrollRef: React.MutableRefObject<number>;
  hovered: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const orbA = useRef<THREE.Mesh>(null);
  const orbB = useRef<THREE.Mesh>(null);
  const orbC = useRef<THREE.Mesh>(null);
  const matA = useRef<THREE.MeshStandardMaterial>(null);
  const matB = useRef<THREE.MeshStandardMaterial>(null);
  const matC = useRef<THREE.MeshStandardMaterial>(null);

  const curveA = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.3, -0.45, -0.28),
        new THREE.Vector3(-1.3, 0.62, -0.18),
        new THREE.Vector3(0.05, 0.22, 0.08),
        new THREE.Vector3(1.35, -0.42, 0.22),
        new THREE.Vector3(2.45, 0.48, 0.28),
      ]),
    [],
  );
  const curveB = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.5, 0.22, 0.42),
        new THREE.Vector3(-1.45, -0.72, 0.22),
        new THREE.Vector3(0, -0.2, -0.12),
        new THREE.Vector3(1.35, 0.68, -0.28),
        new THREE.Vector3(2.4, -0.22, -0.42),
      ]),
    [],
  );
  const curveC = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.2, -0.22, -0.52),
        new THREE.Vector3(-0.95, 0.88, -0.18),
        new THREE.Vector3(0.15, 0.05, 0.04),
        new THREE.Vector3(1.05, -0.85, 0.2),
        new THREE.Vector3(2.35, 0.25, 0.52),
      ]),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.22) * 0.08;
      group.current.scale.setScalar(1 + Math.sin(t * 0.6) * 0.018);
    }

    const glow = 0.55 + (hovered ? 0.2 : 0) + scrollRef.current * 0.18;
    if (matA.current && matB.current && matC.current) {
      matA.current.opacity = glow * 0.62;
      matB.current.opacity = glow * 0.56;
      matC.current.opacity = glow * 0.5;
      matA.current.emissiveIntensity = 0.9 + scrollRef.current * 0.5;
      matB.current.emissiveIntensity = 0.86 + scrollRef.current * 0.45;
      matC.current.emissiveIntensity = 0.8 + scrollRef.current * 0.4;
    }

    if (orbA.current) {
      orbA.current.position.copy(curveA.getPointAt((t * 0.09) % 1));
    }
    if (orbB.current) {
      orbB.current.position.copy(curveB.getPointAt((t * 0.12 + 0.25) % 1));
    }
    if (orbC.current) {
      orbC.current.position.copy(curveC.getPointAt((t * 0.1 + 0.52) % 1));
    }
  });

  return (
    <group ref={group}>
      <mesh renderOrder={1}>
        <tubeGeometry args={[curveA, 220, 0.012, 16, false]} />
        <meshStandardMaterial
          ref={matA}
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={1}
          transparent
          opacity={0.6}
        />
      </mesh>
      <mesh renderOrder={0}>
        <tubeGeometry args={[curveB, 220, 0.01, 16, false]} />
        <meshStandardMaterial
          ref={matB}
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.9}
          transparent
          opacity={0.56}
        />
      </mesh>
      <mesh renderOrder={2}>
        <tubeGeometry args={[curveC, 220, 0.009, 16, false]} />
        <meshStandardMaterial
          ref={matC}
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.86}
          transparent
          opacity={0.5}
        />
      </mesh>
      <mesh ref={orbA}>
        <sphereGeometry args={[0.03, 14, 14]} />
        <meshBasicMaterial color="#7dffbf" transparent opacity={0.85} />
      </mesh>
      <mesh ref={orbB}>
        <sphereGeometry args={[0.025, 14, 14]} />
        <meshBasicMaterial color="#5dffb3" transparent opacity={0.8} />
      </mesh>
      <mesh ref={orbC}>
        <sphereGeometry args={[0.022, 14, 14]} />
        <meshBasicMaterial color="#90ffd0" transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

function OrbitParticles({
  scrollRef,
  hovered,
}: {
  scrollRef: React.MutableRefObject<number>;
  hovered: boolean;
}) {
  const points = useRef<THREE.Points>(null);
  const particleCount = 90;
  const buffer = useMemo(() => new Float32Array(particleCount * 3), [particleCount]);
  const angles = useMemo(
    () => Array.from({ length: particleCount }, (_, i) => (i / particleCount) * Math.PI * 2),
    [particleCount],
  );
  const radii = useMemo(
    () => Array.from({ length: particleCount }, (_, i) => 1.35 + (i % 7) * 0.1),
    [particleCount],
  );
  const speeds = useMemo(
    () => Array.from({ length: particleCount }, (_, i) => 0.12 + (i % 5) * 0.04),
    [particleCount],
  );

  useFrame((state) => {
    if (!points.current) return;
    const arr = points.current.geometry.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < particleCount; i += 1) {
      const idx = i * 3;
      const angle = angles[i] + t * speeds[i];
      const radius = radii[i] + scrollRef.current * 0.2;
      arr[idx] = Math.cos(angle) * radius;
      arr[idx + 1] = Math.sin(t * 0.65 + i * 0.15) * 0.35;
      arr[idx + 2] = Math.sin(angle) * radius * 0.55;
    }

    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[buffer, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#00ff88"
        size={hovered ? 0.045 : 0.03}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Dumbbell({
  mouseRef,
  scrollRef,
  onHover,
  hovered,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
  onHover: (value: boolean) => void;
  hovered: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const plateOffsets = [-1.5, -1.0, -0.5, 0.5, 1.0, 1.5];

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const targetY = group.current.rotation.y + 0.01;
    const targetX = 0.06 + Math.sin(t * 0.75) * 0.03 + mouseRef.current.y * 0.06;
    const targetPosY = -0.22 + Math.sin(t * 0.9) * 0.08 + scrollRef.current * 0.05;
    const targetScale = 0.8 + scrollRef.current * 0.08 + (hovered ? 0.04 : 0);

    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.12);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.08);
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetPosY, 0.06);
    group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouseRef.current.x * 0.12, 0.05);
    const nextScale = THREE.MathUtils.lerp(group.current.scale.x, targetScale, 0.06);
    group.current.scale.set(nextScale, nextScale, nextScale);
  });

  return (
    <group
      ref={group}
      onPointerOver={() => onHover(true)}
      onPointerOut={() => onHover(false)}
    >
      {plateOffsets.map((offset, index) => (
        <mesh key={offset} position={[offset, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.0, 1.0, 0.34, 64]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#1f1f1f" : "#262626"}
            metalness={0.8}
            roughness={0.3}
            envMapIntensity={1.2}
          />
        </mesh>
      ))}
      <mesh position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.2, 64]} />
        <meshStandardMaterial color="#2f3638" metalness={0.9} roughness={0.18} envMapIntensity={1.35} />
      </mesh>
      <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.2, 64]} />
        <meshStandardMaterial color="#2f3638" metalness={0.9} roughness={0.18} envMapIntensity={1.35} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 3.5, 96]} />
        <meshStandardMaterial color="#808a8d" metalness={0.85} roughness={0.2} envMapIntensity={1.5} />
      </mesh>
      {[-0.38, -0.26, -0.14, 0.14, 0.26, 0.38].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <torusGeometry args={[0.205, 0.008, 12, 64]} />
          <meshStandardMaterial color="#9aa7aa" metalness={0.95} roughness={0.1} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.205, 0.205, 1.1, 96]} />
        <meshStandardMaterial color="#9aa8ab" metalness={0.95} roughness={0.09} envMapIntensity={1.65} />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.16, 0.015, 12, 72]} />
        <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={hovered ? 0.25 : 0.12} />
      </mesh>
    </group>
  );
}

export default function HeroCanvas() {
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const setFromMedia = () => setIsMobile(media.matches);
    setFromMedia();
    media.addEventListener("change", setFromMedia);

    const handleMouseMove = (event: MouseEvent) => {
      if (media.matches) return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      mouseRef.current = { x, y };
    };

    const handleScroll = () => {
      scrollRef.current = THREE.MathUtils.clamp(window.scrollY / 700, 0, 1);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      media.removeEventListener("change", setFromMedia);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <section className="relative h-[58vh] min-h-[360px] w-full overflow-hidden rounded-2xl border border-zinc-900 sm:h-[64vh] sm:min-h-[440px] md:rounded-3xl">
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] to-[#0a1a0f]" />
      <Canvas dpr={isMobile ? [1, 1.25] : [1, 1.6]} shadows>
        <PerspectiveCamera
          ref={cameraRef}
          makeDefault
          position={isMobile ? [2.5, 1.7, 6.2] : [3, 2, 5]}
          fov={isMobile ? 38 : 34}
        />
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#050505", 4, 9]} />
        <ambientLight intensity={0.2} />
        <directionalLight
          position={[-4, 5, 4]}
          intensity={1.9}
          color="#f5f5f5"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[2.8, 0.8, -2.5]} intensity={1.3} color="#00ff88" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.22} />
        </mesh>
        <Dumbbell mouseRef={mouseRef} scrollRef={scrollRef} onHover={setHovered} hovered={hovered} />
        <FlowEnergy scrollRef={scrollRef} hovered={hovered} />
        <OrbitParticles scrollRef={scrollRef} hovered={hovered} />
        <CameraRig cameraRef={cameraRef} mouseRef={mouseRef} scrollRef={scrollRef} />
        <Environment preset="city" />
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={hovered ? 0.92 : 0.62}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.6}
            mipmapBlur
          />
          <BrightnessContrast brightness={0.01} contrast={0.1} />
          <Vignette offset={0.22} darkness={0.7} />
        </EffectComposer>
      </Canvas>

      <motion.div
        initial={{ opacity: 0, filter: "blur(8px)", y: 18 }}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-start px-4 pt-10 text-center sm:pt-14 md:px-6 md:pt-24"
      >
        <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl md:text-6xl">
          <span className="bg-gradient-to-r from-zinc-100 via-zinc-200 to-green-300 bg-clip-text text-transparent">
            Transform Your Body with AI
          </span>
        </h1>
        <p className="mt-3 max-w-xl text-xs text-zinc-300 sm:text-sm md:mt-4 md:max-w-2xl md:text-lg">
          Personalized fitness plans powered by AI
        </p>
      </motion.div>
    </section>
  );
}
