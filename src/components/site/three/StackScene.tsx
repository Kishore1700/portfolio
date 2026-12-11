"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { layers } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { FitCamera } from "./common";
import { Voxels, type V3 } from "./voxel";

/** Bottom to top: each platform layer is a slab of a different block. */
export const strata: SwatchName[] = ["bedrock", "deep", "stone", "gem", "gold", "soil", "moss"];

const N = 5;
const LIFT = 1.4;
const BASE: V3 = [13, 10.5, 13];
const TARGET: V3 = [0, 3.6, 0];

const slab: V3[] = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) slab.push([x - (N - 1) / 2, 0, z - (N - 1) / 2]);

function Outline() {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(N + 0.12, 1.12, N + 0.12)), []);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#F2C94C" />
    </lineSegments>
  );
}

function Layer({
  index,
  active,
  hovered,
  onPick,
  onHover,
  still,
}: {
  index: number;
  active: number;
  hovered: number | null;
  onPick: (i: number) => void;
  onHover: (i: number | null) => void;
  still: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const on = index === active;
  const hot = index === hovered && !on;
  const y = index + (index > active ? LIFT : 0) + (on ? LIFT / 2 : 0) + (hot ? 0.15 : 0);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.position.y = still ? y : THREE.MathUtils.damp(ref.current.position.y, y, 7, dt);
  });
  const sw = strata[index];
  return (
    <group
      ref={ref}
      position={[0, index, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onPick(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(index);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      <Voxels
        positions={slab}
        swatch={sw}
        seed={index + 3}
        emissive={sw === "gem" ? "#4FD1C5" : sw === "gold" ? "#F2C94C" : undefined}
        emissiveIntensity={on ? 0.35 : sw === "gem" || sw === "gold" ? 0.12 : 0}
      />
      {on && <Outline />}
    </group>
  );
}

export default function StackScene({
  active,
  onPick,
  running,
  still,
  coarse,
}: {
  active: number;
  onPick: (i: number) => void;
  running: boolean;
  still: boolean;
  coarse: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows
      camera={{ position: BASE, fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y" }}
    >
      <FitCamera base={BASE} refAspect={1} target={TARGET} />
      <hemisphereLight args={["#CFE3FF", "#2C2F36", 1]} />
      <directionalLight position={[8, 16, 6]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-6, 4, -4]} intensity={40} color="#F2C94C" distance={18} />
      {layers.map((l, i) => (
        <Layer key={l.id} index={i} active={active} hovered={hovered} onPick={onPick} onHover={setHovered} still={still} />
      ))}
      <OrbitControls
        enabled={!coarse}
        enableZoom={false}
        enablePan={false}
        autoRotate={!still}
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.3}
        target={TARGET}
      />
    </Canvas>
  );
}
