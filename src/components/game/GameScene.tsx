"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { rng, type SwatchName } from "@/content/pixels";
import { Block, Voxels } from "@/components/site/three/voxel";
import { buildWorld, GROUND, R, type Box, type Placed, type V3, type World } from "./world";
import { collectGem, game, live, openZone, useGame } from "./store";
import { sfx } from "./sfx";

const GLOW: Partial<Record<SwatchName, [string, number]>> = {
  ember: ["#FF8A3D", 0.9],
  lamp: ["#FFD36B", 1.1],
  crystal: ["#4FD1C5", 0.55],
  goldblock: ["#F2C94C", 0.12],
  blossom: ["#E98BB5", 0.08],
};
const SEE_THROUGH: Partial<Record<SwatchName, number>> = { water: 0.82, glass: 0.55 };

/** Third-person orbit camera: yaw/pitch set by dragging, distance by the wheel. Movement follows the view. */
const cam = { yaw: 0.25, pitch: 0.3, dist: 13 };
const PR = 0.8;
const SCALE = 2;

function resolve(p: THREE.Vector3, boxes: Box[]) {
  for (const b of boxes) {
    const cx = Math.max(b.minX, Math.min(p.x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
    const dx = p.x - cx, dz = p.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= PR * PR) continue;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      p.x = cx + (dx / d) * PR;
      p.z = cz + (dz / d) * PR;
    } else {
      const pen = [p.x - b.minX, b.maxX - p.x, p.z - b.minZ, b.maxZ - p.z];
      const i = pen.indexOf(Math.min(...pen));
      if (i === 0) p.x = b.minX - PR;
      else if (i === 1) p.x = b.maxX + PR;
      else if (i === 2) p.z = b.minZ - PR;
      else p.z = b.maxZ + PR;
    }
  }
  const d = Math.hypot(p.x, p.z);
  const lim = R - 1.6;
  if (d > lim) {
    p.x *= lim / d;
    p.z *= lim / d;
  }
}

function damp(a: number, b: number, k: number, dt: number) {
  return THREE.MathUtils.damp(a, b, k, dt);
}
function dampAngle(a: number, b: number, k: number, dt: number) {
  const diff = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return a + diff * (1 - Math.exp(-k * dt));
}

/* ------------------------------------------------------------------ player */

function Player({ world, still }: { world: World; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const tag = useRef<THREE.Group>(null);
  const pos = useRef(new THREE.Vector3(world.spawn.x, GROUND, world.spawn.z));
  const vy = useRef(0);
  const walk = useRef(0);
  const angle = useRef(Math.PI);
  const stuck = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  const { gl } = useThree();

  useEffect(() => {
    const el = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      if (game.get().phase !== "play") return;
      e.preventDefault();
      cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.014, 7, 30);
    };
    // drag anywhere on the world to look around
    let down: { x: number; y: number; id: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
      live.dragged = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || down.id !== e.pointerId || game.get().phase !== "play") return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!live.dragged && Math.hypot(dx, dy) < 6) return;
      if (!live.dragged) el.setPointerCapture(e.pointerId);
      live.dragged = true;
      cam.yaw -= dx * 0.006;
      cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.004, 0.08, 1.25);
      down.x = e.clientX;
      down.y = e.clientY;
      el.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      if (down?.id === e.pointerId) down = null;
      el.style.cursor = "";
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [gl]);

  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const s = game.get();
    const p = pos.current;
    const t = clock.elapsedTime;

    if (live.travelTo) {
      const z = world.zones.find((zz) => zz.id === live.travelTo);
      if (z) {
        p.set(z.pad.x, GROUND + 2.5, z.pad.z + 0.6);
        vy.current = 0;
        angle.current = Math.PI;
        cam.yaw = 0;
        cam.pitch = 0.28;
      }
      live.travelTo = null;
      live.walkTo = null;
    }

    const canMove = s.phase === "play" && !s.open && !s.log && !s.victory;
    const k = live.input.keys;
    let mx = 0, mz = 0, moving = false;

    if (canMove) {
      const ix = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) + live.input.joy.x;
      const iz = (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) - (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) + live.input.joy.y;
      const mag = Math.hypot(ix, iz);
      if (mag > 0.12) {
        live.walkTo = null;
        const m = Math.min(1, mag) / mag;
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
        const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
        mx = (rx * ix - fx * iz) * m;
        mz = (rz * ix - fz * iz) * m;
      } else if (live.walkTo) {
        const dx = live.walkTo.x - p.x, dz = live.walkTo.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3 || stuck.current > 0.6) {
          const open = d < 1.2 ? live.walkTo.open : undefined;
          live.walkTo = null;
          stuck.current = 0;
          if (open) openZone(open);
        } else {
          const m = Math.min(1, d / 0.8) / d;
          mx = dx * m;
          mz = dz * m;
        }
      }
    }

    const sprint = k.has("ShiftLeft") || k.has("ShiftRight");
    const speed = sprint ? 17 : 10.5;
    const mag = Math.hypot(mx, mz);
    if (mag > 0.01) {
      moving = true;
      const bx = p.x, bz = p.z;
      p.x += mx * speed * dt;
      p.z += mz * speed * dt;
      resolve(p, world.colliders);
      const progressed = Math.hypot(p.x - bx, p.z - bz);
      stuck.current = live.walkTo && progressed < speed * dt * 0.2 ? stuck.current + dt : 0;
      angle.current = dampAngle(angle.current, Math.atan2(mx, mz), 14, dt);
      walk.current += dt * (sprint ? 12 : 8.5) * Math.min(1, mag);
      if (!s.moved) game.set({ moved: true });
    } else {
      resolve(p, world.colliders);
    }

    // jump and gravity
    const grounded = p.y <= GROUND + 0.001;
    if (canMove && grounded && (k.has("Space") || live.input.jump)) {
      vy.current = 13.5;
      sfx.jump();
    }
    live.input.jump = false;
    vy.current -= 32 * dt;
    p.y += vy.current * dt;
    if (p.y < GROUND) {
      p.y = GROUND;
      vy.current = 0;
    }

    // proximity to zone pads and shards
    if (s.phase === "play") {
      let near: Placed["id"] | null = null;
      for (const z of world.zones) if (Math.hypot(p.x - z.pad.x, p.z - z.pad.z) < 3.8) near = z.id;
      if (near !== s.near) game.set({ near });
      world.gems.forEach((g, i) => {
        if (!s.gems.includes(i) && Math.hypot(p.x - g[0], p.z - g[2]) < 2.2 && p.y < 5) collectGem(i);
      });
    }

    live.player.x = p.x;
    live.player.z = p.z;
    live.player.angle = angle.current;

    // pose
    if (root.current) {
      root.current.position.copy(p);
      if (!moving && grounded && !still) root.current.position.y += Math.sin(t * 2.4) * 0.04;
      root.current.rotation.y = angle.current;
      const swing = moving && grounded ? Math.sin(walk.current) * 0.75 : 0;
      const air = grounded ? 0 : -0.6;
      if (legL.current) legL.current.rotation.x = damp(legL.current.rotation.x, swing + air * 0.3, 18, dt);
      if (legR.current) legR.current.rotation.x = damp(legR.current.rotation.x, -swing - air * 0.3, 18, dt);
      if (armL.current) armL.current.rotation.x = damp(armL.current.rotation.x, -swing + air * 2.2, 18, dt);
      if (armR.current) armR.current.rotation.x = damp(armR.current.rotation.x, swing + air * 2.2, 18, dt);
    }
    if (shadow.current) {
      shadow.current.position.set(p.x, GROUND + 0.02, p.z);
      const h = p.y - GROUND;
      shadow.current.scale.setScalar(SCALE * Math.max(0.4, 1 - h * 0.12));
    }
    if (halo.current) {
      halo.current.position.set(p.x, GROUND + 0.04, p.z);
      halo.current.rotation.z = t * 1.5;
      const k = SCALE * (1 + (still ? 0 : Math.sin(t * 4) * 0.06));
      halo.current.scale.set(k, k, 1);
      halo.current.visible = s.phase === "play";
    }
    if (tag.current) tag.current.position.set(p.x, p.y + 2.25 * SCALE + 0.6, p.z);
    if (marker.current) {
      const w = live.walkTo;
      marker.current.visible = !!w;
      if (w) {
        marker.current.position.set(w.x, GROUND + 0.03, w.z);
        marker.current.scale.setScalar(0.8 + Math.sin(t * 8) * 0.15);
      }
    }

    // camera
    if (s.phase === "title") {
      const a = t * (still ? 0 : 0.05) + 0.6;
      want.set(Math.sin(a) * 105, 64, Math.cos(a) * 105);
      camera.position.lerp(want, 1 - Math.exp(-2 * dt));
      look.lerp(new THREE.Vector3(0, 0, 0), 1 - Math.exp(-3 * dt));
    } else {
      const cp = Math.cos(cam.pitch);
      const ty = p.y + 3.4;
      want.set(p.x + Math.sin(cam.yaw) * cp * cam.dist, ty + Math.sin(cam.pitch) * cam.dist, p.z + Math.cos(cam.yaw) * cp * cam.dist);
      want.y = Math.max(want.y, GROUND + 1.2);
      camera.position.lerp(want, 1 - Math.exp(-8 * dt));
      look.lerp(new THREE.Vector3(p.x, ty, p.z), 1 - Math.exp(-12 * dt));
    }
    camera.lookAt(look);
  });

  const skin = "#E0AC7E";
  const hoodie = "#FF7A2F";
  return (
    <>
      <group ref={root}>
        <group position={[0, 0, 0]} scale={SCALE}>
          {/* legs pivot at the hip */}
          <group ref={legL} position={[-0.16, 0.72, 0]}>
            <mesh position={[0, -0.33, 0]} castShadow><boxGeometry args={[0.26, 0.66, 0.3]} /><meshStandardMaterial color="#24324F" /></mesh>
            <mesh position={[0, -0.66, 0.04]} castShadow><boxGeometry args={[0.28, 0.12, 0.38]} /><meshStandardMaterial color="#F4EFE6" /></mesh>
          </group>
          <group ref={legR} position={[0.16, 0.72, 0]}>
            <mesh position={[0, -0.33, 0]} castShadow><boxGeometry args={[0.26, 0.66, 0.3]} /><meshStandardMaterial color="#24324F" /></mesh>
            <mesh position={[0, -0.66, 0.04]} castShadow><boxGeometry args={[0.28, 0.12, 0.38]} /><meshStandardMaterial color="#F4EFE6" /></mesh>
          </group>
          {/* hoodie */}
          <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[0.66, 0.74, 0.38]} /><meshStandardMaterial color={hoodie} roughness={0.7} /></mesh>
          <mesh position={[0, 0.96, 0.2]}><boxGeometry args={[0.34, 0.18, 0.02]} /><meshStandardMaterial color="#D95A17" /></mesh>
          <mesh position={[0, 1.2, 0.195]}><boxGeometry args={[0.16, 0.16, 0.02]} /><meshStandardMaterial color="#F2C94C" emissive="#F2C94C" emissiveIntensity={0.6} /></mesh>
          {/* backpack */}
          <mesh position={[0, 1.1, -0.27]} castShadow><boxGeometry args={[0.46, 0.52, 0.18]} /><meshStandardMaterial color="#1F7A70" /></mesh>
          {/* arms pivot at the shoulder */}
          <group ref={armL} position={[-0.44, 1.4, 0]}>
            <mesh position={[0, -0.3, 0]} castShadow><boxGeometry args={[0.2, 0.56, 0.24]} /><meshStandardMaterial color={hoodie} /></mesh>
            <mesh position={[0, -0.64, 0]} castShadow><boxGeometry args={[0.18, 0.14, 0.2]} /><meshStandardMaterial color={skin} /></mesh>
          </group>
          <group ref={armR} position={[0.44, 1.4, 0]}>
            <mesh position={[0, -0.3, 0]} castShadow><boxGeometry args={[0.2, 0.56, 0.24]} /><meshStandardMaterial color={hoodie} /></mesh>
            <mesh position={[0, -0.64, 0]} castShadow><boxGeometry args={[0.18, 0.14, 0.2]} /><meshStandardMaterial color={skin} /></mesh>
          </group>
          {/* head */}
          <group position={[0, 1.76, 0]}>
            <mesh castShadow><boxGeometry args={[0.56, 0.56, 0.52]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
            <mesh position={[0, 0.24, -0.03]}><boxGeometry args={[0.6, 0.16, 0.58]} /><meshStandardMaterial color="#2A1E16" /></mesh>
            <mesh position={[0, 0.06, -0.24]}><boxGeometry args={[0.6, 0.4, 0.1]} /><meshStandardMaterial color="#2A1E16" /></mesh>
            <mesh position={[-0.12, 0.0, 0.265]}><boxGeometry args={[0.09, 0.11, 0.01]} /><meshStandardMaterial color="#14263A" /></mesh>
            <mesh position={[0.12, 0.0, 0.265]}><boxGeometry args={[0.09, 0.11, 0.01]} /><meshStandardMaterial color="#14263A" /></mesh>
            <mesh position={[0, -0.14, 0.265]}><boxGeometry args={[0.16, 0.04, 0.01]} /><meshStandardMaterial color="#9C5A3C" /></mesh>
          </group>
        </group>
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.5, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh ref={halo} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.62, 0.78, 24]} />
        <meshBasicMaterial color="#F2C94C" transparent opacity={0.95} depthWrite={false} />
      </mesh>
      <group ref={tag}>
        <PlayerTag />
      </group>
      <mesh ref={marker} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.7, 1, 4]} />
        <meshBasicMaterial color="#F2C94C" transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </>
  );
}

function PlayerTag() {
  const phase = useGame((s) => s.phase);
  const open = useGame((s) => s.open);
  if (phase !== "play" || open) return null;
  return (
    <Html center zIndexRange={[25, 0]} style={{ pointerEvents: "none" }}>
      <div className="flex select-none flex-col items-center">
        <span className="whitespace-nowrap border-[3px] border-[#0d0e10] bg-gold px-2 py-0.5 font-pixel text-sm font-bold text-[#0d0e10] shadow-[0_3px_0_#0d0e10]">YOU</span>
        <span className="h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-[#0d0e10]" />
      </div>
    </Html>
  );
}

/* ------------------------------------------------------------------ world bits */

function Terrain({ world }: { world: World }) {
  return (
    <>
      {(Object.keys(world.voxels) as SwatchName[]).map((s) => {
        const g = GLOW[s];
        return (
          <Voxels
            key={s}
            positions={world.voxels[s]!}
            swatch={s}
            seed={s.length * 3 + 1}
            emissive={g?.[0]}
            emissiveIntensity={g?.[1] ?? 0}
            opacity={SEE_THROUGH[s] ?? 1}
            shadows={!SEE_THROUGH[s]}
          />
        );
      })}
    </>
  );
}

function Flowers({ world }: { world: World }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    world.flowers.forEach((f, i) => {
      m.makeRotationY(i * 1.7);
      m.setPosition(f.p[0], f.p[1], f.p[2]);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(f.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [world]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, world.flowers.length]}>
      <boxGeometry args={[0.2, 0.22, 0.2]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

function Sea({ still }: { still: boolean }) {
  const foam = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (still || !foam.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 0.9) * 0.012;
    foam.current.scale.set(s, s, 1);
  });
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.25, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#2F86D6" roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.2, 0]}>
        <ringGeometry args={[R - 3, R + 7, 64]} />
        <meshBasicMaterial color="#6FD0F0" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh ref={foam} rotation-x={-Math.PI / 2} position={[0, -1.18, 0]}>
        <ringGeometry args={[R + 0.3, R + 1.1, 64]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </>
  );
}

function Clouds({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 9 }, (_, i) => {
      const cells: V3[] = [];
      const w = 3 + Math.floor(r() * 4);
      for (let x = 0; x < w; x++) for (let z = 0; z < 2 + Math.floor(r() * 3); z++) if (r() > 0.18) cells.push([x, 0, z]);
      return { cells, p: [-60 + i * 14 + r() * 6, 18 + r() * 8, -40 + r() * 60] as V3 };
    });
  }, []);
  useFrame((_, dt) => {
    if (still || !group.current) return;
    group.current.children.forEach((c) => {
      c.position.x += dt * 0.8;
      if (c.position.x > 70) c.position.x = -70;
    });
  });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={c.p} scale={[2.2, 1, 2.2]}>
          <Voxels positions={c.cells} swatch="cloud" shadows={false} opacity={0.92} />
        </group>
      ))}
    </group>
  );
}

function Floaters({ world, still }: { world: World; still: boolean }) {
  const items = useMemo(() => world.zones.flatMap((z) => z.floaters), [world]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = items[i].p[1] + Math.sin(t * 1.6 + i) * 0.2;
      g.rotation.y = t * (items[i].spin ?? 0.9) + i;
      g.rotation.x = 0.5;
      g.rotation.z = 0.3;
    });
  });
  return (
    <>
      {items.map((f, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g; }} position={f.p}>
          <Block swatch={f.swatch} size={f.size} emissive={f.glow} emissiveIntensity={0.5} />
        </group>
      ))}
    </>
  );
}

function Beams({ world, still }: { world: World; still: boolean }) {
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const beams = world.zones.filter((z) => z.beam);
  useFrame(({ clock }) => {
    mats.current.forEach((m, i) => {
      if (m) m.opacity = still ? 0.22 : 0.18 + Math.sin(clock.elapsedTime * 2 + i) * 0.06;
    });
  });
  return (
    <>
      {beams.map((z, i) => (
        <mesh key={z.id} position={[z.x, z.top + 22, z.z]}>
          <cylinderGeometry args={[0.45, 0.45, 44, 12, 1, true]} />
          <meshBasicMaterial ref={(m) => { mats.current[i] = m; }} color={z.beam!.color} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

function Pads({ world, still }: { world: World; still: boolean }) {
  const near = useGame((s) => s.near);
  const visited = useGame((s) => s.visited);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime;
    rings.current.forEach((r, i) => {
      if (!r) return;
      r.rotation.z = t * 0.8;
      const on = world.zones[i].id === near;
      const s = on ? 1.15 + Math.sin(t * 6) * 0.05 : 1 + Math.sin(t * 2 + i) * 0.04;
      r.scale.set(s, s, 1);
    });
  });
  return (
    <>
      {world.zones.map((z, i) => {
        const on = z.id === near;
        const seen = visited.includes(z.id);
        return (
          <group key={z.id} position={[z.pad.x, GROUND + 0.04, z.pad.z]}>
            <mesh ref={(m) => { rings.current[i] = m; }} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[2.4, 2.9, 6]} />
              <meshBasicMaterial color={z.color} transparent opacity={on ? 1 : 0.75} depthWrite={false} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[2.6, 2.6, 4.4, 6, 1, true]} />
              <meshBasicMaterial color={z.color} transparent opacity={on ? 0.22 : 0.1} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {!still && <Sparkles count={on ? 26 : 12} scale={[3.2, 2.6, 3.2]} position={[0, 1.3, 0]} size={on ? 5 : 3} speed={0.5} color={seen ? "#FFFFFF" : z.color} />}
          </group>
        );
      })}
    </>
  );
}

function Labels({ world }: { world: World }) {
  const visited = useGame((s) => s.visited);
  const phase = useGame((s) => s.phase);
  const open = useGame((s) => s.open);
  if (phase !== "play" || open) return null;
  return (
    <>
      {world.zones.map((z) => {
        const seen = visited.includes(z.id);
        return (
          <Html key={z.id} position={[z.x, z.top + 2.6, z.z]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
            <div className="flex select-none flex-col items-center gap-1 whitespace-nowrap">
              <span
                className={`grid h-7 w-7 place-items-center border-[3px] border-[#0d0e10] font-pixel text-base font-bold text-[#0d0e10] ${seen ? "" : "animate-bob"}`}
                style={{ background: seen ? "#86CC5E" : z.color }}
              >
                {seen ? "✓" : "!"}
              </span>
              <span className="border-[3px] border-[#0d0e10] bg-[#141518]/85 px-2 py-0.5 font-pixel text-sm text-cream shadow-[0_3px_0_#0d0e10]">{z.name}</span>
            </div>
          </Html>
        );
      })}
    </>
  );
}

function Hitboxes({ world }: { world: World }) {
  const go = (z: Placed) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const s = game.get();
    if (live.dragged || s.phase !== "play" || s.open || s.log) return;
    sfx.click();
    live.walkTo = { x: z.pad.x, z: z.pad.z, open: z.id };
  };
  return (
    <>
      {world.zones.map((z) => {
        const b = z.box;
        return (
          <mesh
            key={z.id}
            position={[(b.minX + b.maxX) / 2, z.top / 2 + 0.5, (b.minZ + b.maxZ) / 2]}
            onClick={go(z)}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "")}
          >
            <boxGeometry args={[b.maxX - b.minX, z.top + 1, b.maxZ - b.minZ]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        );
      })}
    </>
  );
}

function Ground() {
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    const s = game.get();
    if (live.dragged || s.phase !== "play" || s.open || s.log) return;
    live.walkTo = { x: e.point.x, z: e.point.z };
  };
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, GROUND + 0.01, 0]} onClick={onClick}>
      <circleGeometry args={[R, 48]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
    </mesh>
  );
}

function Gems({ world, still }: { world: World; still: boolean }) {
  const got = useGame((s) => s.gems);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y = t * 2 + i;
      g.position.y = world.gems[i][1] + Math.sin(t * 2.5 + i) * 0.18;
    });
  });
  return (
    <>
      {world.gems.map((p, i) =>
        got.includes(i) ? null : (
          <group key={i} position={p}>
            <group ref={(g) => { refs.current[i] = g; }}>
              <mesh castShadow>
                <octahedronGeometry args={[0.6, 0]} />
                <meshStandardMaterial color="#6FE0D6" emissive="#4FD1C5" emissiveIntensity={0.9} roughness={0.2} metalness={0.3} flatShading />
              </mesh>
            </group>
            {!still && <Sparkles count={8} scale={1.6} size={3} speed={0.6} color="#C8FFF8" />}
          </group>
        )
      )}
    </>
  );
}

function Sun({ shadows }: { shadows: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    const l = light.current;
    if (!l) return;
    scene.add(l.target);
    return () => {
      scene.remove(l.target);
    };
  }, [scene]);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const s = game.get();
    const x = s.phase === "play" ? live.player.x : 0, z = s.phase === "play" ? live.player.z : 0;
    l.position.set(x + 26, 42, z + 16);
    l.target.position.set(x, 0, z);
    l.target.updateMatrixWorld();
  });
  const ext = 34;
  return (
    <directionalLight
      ref={light}
      intensity={2.3}
      color="#FFF1D6"
      castShadow={shadows}
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-ext}
      shadow-camera-right={ext}
      shadow-camera-top={ext}
      shadow-camera-bottom={-ext}
      shadow-camera-far={140}
      shadow-bias={-0.0006}
    />
  );
}

function Scene({ still, shadows }: { still: boolean; shadows: boolean }) {
  const world = useMemo(buildWorld, []);
  return (
    <>
      <hemisphereLight args={["#DDF3FF", "#6B5A3A", 1.05]} />
      <Sun shadows={shadows} />
      <Terrain world={world} />
      <Flowers world={world} />
      <Floaters world={world} still={still} />
      <Beams world={world} still={still} />
      <Pads world={world} still={still} />
      <Gems world={world} still={still} />
      <Labels world={world} />
      <Hitboxes world={world} />
      <Ground />
      <Sea still={still} />
      <Clouds still={still} />
      <Player world={world} still={still} />
    </>
  );
}

export default function GameScene({ still, shadows, onReady }: { still: boolean; shadows: boolean; onReady?: () => void }) {
  return (
    <Canvas
      dpr={[1, shadows ? 2 : 1.5]}
      shadows={shadows}
      camera={{ position: [90, 64, 90], fov: 55, near: 0.3, far: 700 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => onReady?.()}
      style={{ touchAction: "none" }}
    >
      <fog attach="fog" args={["#CDEEFF", 70, 260]} />
      <Scene still={still} shadows={shadows} />
    </Canvas>
  );
}
