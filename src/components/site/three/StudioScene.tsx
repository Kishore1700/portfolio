"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { SwatchName } from "@/content/pixels";
import { FitCamera } from "./common";
import { Voxels, type V3 } from "./voxel";

export type Spot = "desk" | "server" | "books" | "bench" | "board";

type Cell = [number, number, number, SwatchName];

const BASE: V3 = [12, 10, 12];
const TARGET: V3 = [0, 0.8, 0];

// An underground workshop, 9 × 9 blocks, one station per part of the journey.
const floor: Cell[] = [];
for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) floor.push([x, -1, z, (x + z) % 2 ? "stone" : "deep"]);
const walls: Cell[] = [];
for (let i = -4; i <= 4; i++)
  for (let y = 0; y <= 2; y++) {
    walls.push([i, y, -5, y === 2 && i % 3 === 0 ? "gem" : "stone"]);
    walls.push([-5, y, i, y === 1 && i % 4 === 0 ? "gold" : "stone"]);
  }

const stations: Record<Spot, Cell[]> = {
  books: [
    [-4, 0, -1, "wood"], [-4, 1, -1, "wood"], [-4, 2, -1, "wood"],
    [-4, 0, 0, "wood"], [-4, 1, 0, "wood"], [-4, 2, 0, "wood"],
    [-4, 0, 1, "wood"], [-4, 1, 1, "wood"], [-4, 2, 1, "wood"],
  ],
  desk: [
    [-1, 0, -4, "wood"], [0, 0, -4, "wood"], [1, 0, -4, "wood"],
    [0, 1, -4, "deep"],
  ],
  server: [
    [3, 0, -4, "ember"], [3, 1, -4, "ember"], [3, 2, -4, "ember"],
    [4, 0, -4, "ember"], [4, 1, -4, "ember"],
  ],
  bench: [
    [2, 0, 2, "wood"], [3, 0, 2, "wood"],
    [2, 1, 2, "gem"],
  ],
  board: [
    [-2, 0, 3, "gold"], [-1, 0, 3, "gem"], [-2, 1, 3, "gold"], [-2, 0, 2, "sand"],
  ],
};

/** Groups cells by texture so each texture draws as one instanced mesh. */
function bySwatch(cells: Cell[]) {
  const m = new Map<SwatchName, V3[]>();
  cells.forEach(([x, y, z, s]) => m.set(s, [...(m.get(s) ?? []), [x, y, z]]));
  return [...m.entries()];
}

function Outline({ cells }: { cells: Cell[] }) {
  const geo = useMemo(() => {
    const box = new THREE.Box3();
    cells.forEach(([x, y, z]) => box.expandByPoint(new THREE.Vector3(x - 0.5, y - 0.5, z - 0.5)).expandByPoint(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5)));
    const size = box.getSize(new THREE.Vector3()).addScalar(0.1);
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z));
    const c = box.getCenter(new THREE.Vector3());
    g.translate(c.x, c.y, c.z);
    return g;
  }, [cells]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#F2C94C" />
    </lineSegments>
  );
}

function Station({ id, selected, onPick, still }: { id: Spot; selected: Spot; onPick: (s: Spot) => void; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const [hot, setHot] = useState(false);
  const on = id === selected;
  const groups = useMemo(() => bySwatch(stations[id]), [id]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const y = on ? 0.3 : hot ? 0.12 : 0;
    ref.current.position.y = still ? y : THREE.MathUtils.damp(ref.current.position.y, y, 8, dt);
  });
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onPick(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHot(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHot(false);
        document.body.style.cursor = "";
      }}
    >
      {groups.map(([s, pos]) => (
        <Voxels
          key={s}
          positions={pos}
          swatch={s}
          seed={11}
          emissive={s === "ember" ? "#FF8A3D" : s === "gem" ? "#4FD1C5" : s === "gold" ? "#F2C94C" : undefined}
          emissiveIntensity={s === "ember" || s === "gem" || s === "gold" ? 0.35 : 0}
        />
      ))}
      {on && <Outline cells={stations[id]} />}
    </group>
  );
}

export default function StudioScene({
  selected,
  onPick,
  running,
  still,
  coarse,
}: {
  selected: Spot;
  onPick: (s: Spot) => void;
  running: boolean;
  still: boolean;
  coarse: boolean;
}) {
  const room = useMemo(() => bySwatch([...floor, ...walls]), []);
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows
      camera={{ position: BASE, fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y" }}
    >
      <FitCamera base={BASE} refAspect={1.2} target={TARGET} />
      <hemisphereLight args={["#AFC8FF", "#1C1D21", 0.7]} />
      <directionalLight position={[8, 14, 10]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
      {/* lantern glow */}
      <pointLight position={[0, 3.2, 0]} intensity={30} distance={12} color="#FFB867" castShadow />
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color="#FFD08A" emissive="#FFB867" emissiveIntensity={2.5} />
      </mesh>
      {room.map(([s, pos]) => (
        <Voxels key={s} positions={pos} swatch={s} seed={5} emissive={s === "gem" ? "#4FD1C5" : s === "gold" ? "#F2C94C" : undefined} emissiveIntensity={s === "gem" || s === "gold" ? 0.3 : 0} />
      ))}
      {(Object.keys(stations) as Spot[]).map((k) => (
        <Station key={k} id={k} selected={selected} onPick={onPick} still={still} />
      ))}
      <OrbitControls
        enabled={!coarse}
        enableZoom={false}
        enablePan={false}
        minAzimuthAngle={0.2}
        maxAzimuthAngle={1.35}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.6}
        target={TARGET}
      />
    </Canvas>
  );
}
