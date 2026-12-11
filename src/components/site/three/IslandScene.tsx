"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rng } from "@/content/pixels";
import { Block, Voxels, type V3 } from "./voxel";

type Island = Record<"moss" | "soil" | "stone" | "gold" | "water" | "sand" | "bark" | "leaf", V3[]> & { top: Map<string, number> };

/** A floating island: rolling moss on top, soil, then stone tapering to a point. */
function buildIsland(): Island {
  const r = rng(42);
  const out: Island = { moss: [], soil: [], stone: [], gold: [], water: [], sand: [], bark: [], leaf: [], top: new Map() };
  const R = 6.6;
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      const d = Math.hypot(x, z);
      if (d > R + (r() - 0.5) * 0.9) continue;
      const pond = Math.hypot(x - 2.6, z + 0.8) < 1.7;
      const shore = !pond && Math.hypot(x - 2.6, z + 0.8) < 2.6;
      let h = Math.round(1.2 + 1.8 * Math.cos(((d / R) * Math.PI) / 2) * (0.75 + 0.25 * Math.sin(x * 0.8 + z * 0.4)));
      if (pond) h = 1;
      if (shore) h = Math.min(h, 2);
      const bottom = -Math.floor((R - d) * 1.05) - 1;
      out.top.set(`${x},${z}`, h);
      for (let y = bottom; y <= h; y++) {
        const p: V3 = [x, y, z];
        if (y === h) (pond ? out.water : shore ? out.sand : out.moss).push(p);
        else if (y >= h - 2) out.soil.push(p);
        else (r() < 0.07 ? out.gold : out.stone).push(p);
      }
    }
  }
  // trees: a trunk and a two-tier canopy
  const trees: [number, number, number][] = [[-3, -2, 4], [-1, 3, 3], [-4, 2, 3], [1, -4, 3]];
  for (const [x, z, t] of trees) {
    const h = out.top.get(`${x},${z}`) ?? 2;
    for (let i = 1; i <= t; i++) out.bark.push([x, h + i, z]);
    const cy = h + t;
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (dx || dz) out.leaf.push([x + dx, cy, z + dz]);
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) out.leaf.push([x + dx, cy + 1, z + dz]);
      }
    out.leaf.push([x, cy + 2, z]);
  }
  return out;
}

/** An original little builder robot whose head follows the pointer. */
function Bot({ at, still }: { at: V3; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ pointer, clock }, dt) => {
    const t = clock.elapsedTime;
    if (root.current && !still) root.current.position.y = at[1] + Math.abs(Math.sin(t * 2.2)) * 0.12;
    if (head.current) {
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, still ? 0.6 : 0.6 + pointer.x * 0.9, 5, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, still ? 0 : -pointer.y * 0.35, 5, dt);
    }
    if (tip.current && !still) tip.current.emissiveIntensity = 1.2 + Math.sin(t * 4) * 0.8;
  });
  return (
    <group ref={root} position={at} rotation={[0, 0.5, 0]}>
      {/* legs */}
      <mesh position={[-0.16, 0.18, 0]} castShadow><boxGeometry args={[0.22, 0.36, 0.26]} /><meshStandardMaterial color="#3A3D45" /></mesh>
      <mesh position={[0.16, 0.18, 0]} castShadow><boxGeometry args={[0.22, 0.36, 0.26]} /><meshStandardMaterial color="#3A3D45" /></mesh>
      {/* body with a gold chest light */}
      <mesh position={[0, 0.72, 0]} castShadow><boxGeometry args={[0.74, 0.72, 0.46]} /><meshStandardMaterial color="#E8E2D4" roughness={0.6} /></mesh>
      <mesh position={[0, 0.76, 0.235]}><boxGeometry args={[0.3, 0.2, 0.02]} /><meshStandardMaterial color="#F2C94C" emissive="#F2C94C" emissiveIntensity={0.8} /></mesh>
      {/* arms */}
      <mesh position={[-0.47, 0.7, 0]} castShadow><boxGeometry args={[0.18, 0.6, 0.22]} /><meshStandardMaterial color="#D2CBBB" /></mesh>
      <mesh position={[0.47, 0.7, 0]} castShadow><boxGeometry args={[0.18, 0.6, 0.22]} /><meshStandardMaterial color="#D2CBBB" /></mesh>
      {/* head */}
      <group ref={head} position={[0, 1.38, 0]}>
        <mesh castShadow><boxGeometry args={[0.66, 0.56, 0.56]} /><meshStandardMaterial color="#E8E2D4" roughness={0.6} /></mesh>
        <mesh position={[0, 0.02, 0.285]}><boxGeometry args={[0.52, 0.28, 0.02]} /><meshStandardMaterial color="#14263A" /></mesh>
        <mesh position={[-0.12, 0.02, 0.3]}><boxGeometry args={[0.1, 0.1, 0.01]} /><meshStandardMaterial color="#4FD1C5" emissive="#4FD1C5" emissiveIntensity={1.5} /></mesh>
        <mesh position={[0.12, 0.02, 0.3]}><boxGeometry args={[0.1, 0.1, 0.01]} /><meshStandardMaterial color="#4FD1C5" emissive="#4FD1C5" emissiveIntensity={1.5} /></mesh>
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.06, 0.28, 0.06]} /><meshStandardMaterial color="#3A3D45" /></mesh>
        <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.14, 0.14, 0.14]} /><meshStandardMaterial ref={tip} color="#F2C94C" emissive="#F2C94C" emissiveIntensity={1.2} /></mesh>
      </group>
    </group>
  );
}

function Floaters({ still }: { still: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const items = useMemo(
    () => [
      { swatch: "gold" as const, p: [-7.5, 4, 3] as V3, s: 0.7, ph: 0 },
      { swatch: "gem" as const, p: [7.5, 2.5, -3] as V3, s: 0.6, ph: 2 },
      { swatch: "gold" as const, p: [5.5, 6, 5] as V3, s: 0.45, ph: 4 },
    ],
    []
  );
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = items[i].p[1] + Math.sin(t * 1.2 + items[i].ph) * 0.35;
      g.rotation.y = t * 0.6 + i;
      g.rotation.x = 0.4;
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g; }} position={it.p}>
          <Block swatch={it.swatch} size={it.s} emissive={it.swatch === "gem" ? "#4FD1C5" : "#F2C94C"} emissiveIntensity={0.25} />
        </group>
      ))}
    </>
  );
}

function Clouds({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 5 }, (_, i) => {
      const cells: V3[] = [];
      const w = 3 + Math.floor(r() * 3);
      for (let x = 0; x < w; x++) for (let z = 0; z < 2 + Math.floor(r() * 2); z++) if (r() > 0.15) cells.push([x, 0, z]);
      return { cells, p: [-22 + i * 10 + r() * 3, 8 + r() * 4, -10 + r() * 14] as V3 };
    });
  }, []);
  useFrame((_, dt) => {
    if (still || !group.current) return;
    group.current.children.forEach((c) => {
      c.position.x += dt * 0.6;
      if (c.position.x > 26) c.position.x = -26;
    });
  });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={c.p} scale={[1.2, 0.6, 1.2]}>
          <Voxels positions={c.cells} swatch="cloud" shadows={false} opacity={0.95} />
        </group>
      ))}
    </group>
  );
}

const DIR = new THREE.Vector3(1, 0.62, 1).normalize();
const RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const TAN = Math.tan(THREE.MathUtils.degToRad(17.5));

/** Frames the island beside the headline on wide screens, above it on tall ones. */
function Rig({ still, island }: { still: boolean; island: React.RefObject<THREE.Group | null> }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const wide = aspect > 1.1;
  const dist = wide ? 26 : Math.max(26, 8.2 / (TAN * aspect));
  const halfW = dist * TAN * aspect;
  const halfH = dist * TAN;
  const shift = wide ? Math.min(halfW * 0.45, halfW - 7.5) : 0;
  const lift = wide ? -0.5 : halfH * 0.3;
  const base = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, pointer }, dt) => {
    if (island.current) island.current.position.copy(RIGHT).multiplyScalar(shift).setY(lift);
    base.copy(DIR).multiplyScalar(dist);
    if (!still) {
      base.addScaledVector(RIGHT, pointer.x * 1.2);
      base.y += pointer.y * 0.8;
    }
    camera.position.x = THREE.MathUtils.damp(camera.position.x, base.x, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, base.y, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, base.z, 3, dt);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Scene({ still, shadows }: { still: boolean; shadows: boolean }) {
  const isl = useMemo(buildIsland, []);
  const island = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!still && spin.current) spin.current.rotation.y += dt * 0.06;
  });
  const botAt: V3 = [0, (isl.top.get("0,0") ?? 3) + 0.5, 0];
  return (
    <>
      <hemisphereLight args={["#CDEEFF", "#5E3E27", 1.1]} />
      <directionalLight
        position={[12, 18, 8]}
        intensity={2.2}
        color="#FFF4DC"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <group ref={island}>
        <group ref={spin}>
          {(["moss", "soil", "stone", "gold", "sand", "bark", "leaf"] as const).map((k) => (
            <Voxels key={k} positions={isl[k]} swatch={k} seed={k.length * 3} />
          ))}
          <Voxels positions={isl.water} swatch="water" opacity={0.85} shadows={false} />
          <Bot at={botAt} still={still} />
        </group>
        <Floaters still={still} />
      </group>
      <Clouds still={still} />
      <Rig still={still} island={island} />
    </>
  );
}

export default function IslandScene({ active, still, shadows, source }: { active: boolean; still: boolean; shadows: boolean; source?: React.RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows={shadows}
      camera={{ position: [16, 10, 16], fov: 35, near: 0.5, far: 200 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y" }}
      eventSource={source?.current ?? undefined}
      eventPrefix="client"
    >
      <Scene still={still} shadows={shadows} />
    </Canvas>
  );
}
