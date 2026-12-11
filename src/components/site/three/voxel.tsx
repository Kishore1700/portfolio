"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { pixelGrid, type SwatchName } from "@/content/pixels";

const texCache = new Map<string, THREE.CanvasTexture>();

/** Canvas texture of a generated pixel swatch, nearest-filtered so pixels stay crisp. */
export function blockTexture(name: SwatchName, seed = 7) {
  const key = `${name}:${seed}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const grid = pixelGrid(name, seed);
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  grid.forEach((row, y) => row.forEach((col, x) => {
    g.fillStyle = col;
    g.fillRect(x, y, 1, 1);
  }));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

export type V3 = [number, number, number];

/** Many unit cubes of one material, drawn as a single instanced mesh. */
export function Voxels({
  positions,
  swatch,
  seed = 7,
  emissive,
  emissiveIntensity = 0,
  opacity = 1,
  shadows = true,
}: {
  positions: V3[];
  swatch: SwatchName;
  seed?: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  shadows?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useMemo(() => blockTexture(swatch, seed), [swatch, seed]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    positions.forEach((p, i) => {
      m.setPosition(p[0], p[1], p[2]);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions]);
  return (
    <instancedMesh key={positions.length} ref={ref} args={[undefined, undefined, positions.length]} castShadow={shadows} receiveShadow={shadows}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        map={map}
        roughness={0.9}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissiveIntensity}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </instancedMesh>
  );
}

/** One textured cube (for things that move on their own). */
export function Block({ swatch, seed = 7, size = 1, emissive, emissiveIntensity = 0 }: { swatch: SwatchName; seed?: number; size?: number; emissive?: string; emissiveIntensity?: number }) {
  const map = useMemo(() => blockTexture(swatch, seed), [swatch, seed]);
  return (
    <mesh castShadow scale={size}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial map={map} roughness={0.85} emissive={emissive ?? "#000000"} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}
