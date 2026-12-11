import { rng, type SwatchName } from "@/content/pixels";

export type V3 = [number, number, number];
export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };

export type ZoneId = "about" | "skills" | "projects" | "arch" | "journey" | "certs" | "contact";

export type Zone = {
  id: ZoneId;
  name: string;
  kind: string;
  blurb: string;
  achievement: string;
  color: string;
  swatch: SwatchName;
  x: number;
  z: number;
};

/** The island is a disc of this radius, ground top at y = 0.5. */
export const R = 60;
export const GROUND = 0.5;

export const ZONES: Zone[] = [
  { id: "about", name: "Dev Cabin", kind: "Character sheet", blurb: "Who I am, where I'm based, what I'm looking for.", achievement: "Met the developer", color: "#F2C94C", swatch: "plank", x: 0, z: -32 },
  { id: "skills", name: "Skill Forge", kind: "Inventory", blurb: "Languages, frameworks and tools I work with.", achievement: "Inventory checked", color: "#FF8A3D", swatch: "ember", x: -31, z: -17 },
  { id: "projects", name: "Quest Hall", kind: "Quest board", blurb: "Projects I've shipped, with links to the code.", achievement: "Quest giver", color: "#B48CFF", swatch: "goldblock", x: 31, z: -17 },
  { id: "arch", name: "System Tower", kind: "Tech tree", blurb: "My flagship procurement platform, seven layers deep.", achievement: "System architect", color: "#4FD1C5", swatch: "crystal", x: -40, z: 12 },
  { id: "journey", name: "Academy", kind: "Campaign log", blurb: "Education and my IoT engineering internship.", achievement: "Lore keeper", color: "#E98BB5", swatch: "brick", x: 40, z: 12 },
  { id: "certs", name: "Trophy Hall", kind: "Achievements", blurb: "Certifications from Oracle, UiPath, NPTEL and more.", achievement: "Trophy hunter", color: "#F7D66B", swatch: "goldblock", x: -19, z: 36 },
  { id: "contact", name: "Signal Beacon", kind: "Send a signal", blurb: "Email, GitHub, résumé, or write me a message.", achievement: "Made contact", color: "#86CC5E", swatch: "moss", x: 19, z: 36 },
];

export const zoneById = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

/** Voxel set keyed by "x,y,z"; later writes win, so doors can be cut with `del`. */
class Build {
  m = new Map<string, SwatchName>();
  set(s: SwatchName, x: number, y: number, z: number) {
    this.m.set(`${x},${y},${z}`, s);
  }
  del(x: number, y: number, z: number) {
    this.m.delete(`${x},${y},${z}`);
  }
  box(s: SwatchName, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, hollow = false) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          if (hollow && x > x0 && x < x1 && z > z0 && z < z1) continue;
          this.set(s, x, y, z);
        }
  }
}

export type Floater = { p: V3; swatch: SwatchName; size: number; glow?: string; spin?: number };

type Structure = { b: Build; floaters: Floater[]; beam?: { color: string } };

function cabin(): Structure {
  const b = new Build();
  b.box("plank", -3, 3, 1, 3, -3, 2, true);
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 2], [3, 2]]) b.box("bark", x, x, 1, 4, z, z);
  b.del(0, 1, 2);
  b.del(0, 2, 2);
  b.set("glass", -2, 2, 2);
  b.set("glass", 2, 2, 2);
  b.set("glass", -3, 2, 0);
  b.set("glass", 3, 2, 0);
  for (let k = 0; k < 4; k++) b.box("clay", -4 + k, 4 - k, 4 + k, 4 + k, -4 + k, 3 - k);
  b.box("brick", 2, 2, 5, 8, -2, -2);
  b.set("lamp", -1, 3, 3);
  b.set("lamp", 1, 3, 3);
  return { b, floaters: [{ p: [0, 9.2, -0.5], swatch: "goldblock", size: 0.8, glow: "#F2C94C" }] };
}

function forge(): Structure {
  const b = new Build();
  b.box("stone", -3, 3, 1, 1, -3, 2);
  b.box("stone", -3, 3, 2, 3, -3, -3);
  b.box("stone", -3, -3, 2, 3, -3, 2);
  b.box("stone", 3, 3, 2, 3, -3, 2);
  b.box("deep", -4, 4, 4, 4, -4, 3);
  b.box("deep", -3, 3, 5, 5, -3, 2);
  b.box("brick", 1, 2, 6, 9, -2, -1);
  b.box("ember", 1, 2, 10, 10, -2, -1);
  b.box("ember", -2, 0, 2, 2, -2, -1);
  b.box("deep", -1, 1, 2, 2, 1, 1);
  b.set("lamp", -3, 4, 3);
  b.set("lamp", 3, 4, 3);
  return { b, floaters: [{ p: [-1, 4.3, 0.6], swatch: "ember", size: 0.5, glow: "#FF8A3D" }] };
}

function hall(): Structure {
  const b = new Build();
  b.box("quartz", -4, 4, 1, 1, -3, 3);
  for (const x of [-4, -1, 1, 4]) for (const z of [-3, 3]) b.box("quartz", x, x, 2, 4, z, z);
  b.box("quartz", -4, 4, 2, 4, -3, -3);
  b.box("goldblock", -5, 5, 5, 5, -4, 4);
  b.box("goldblock", -4, 4, 6, 6, -3, 3);
  b.box("goldblock", -2, 2, 7, 7, -2, 2);
  b.box("obsidian", -3, -3, 2, 2, 0, 0);
  b.box("obsidian", -1, -1, 2, 2, 0, 0);
  b.box("obsidian", 1, 1, 2, 2, 0, 0);
  b.box("obsidian", 3, 3, 2, 2, 0, 0);
  b.set("crystal", 0, 8, 0);
  const g = ["#B48CFF", "#4FD1C5", "#F2C94C", "#FF8A3D"];
  return {
    b,
    floaters: [-3, -1, 1, 3].map((x, i) => ({ p: [x, 3.4, 0] as V3, swatch: (["obsidian", "crystal", "goldblock", "ember"] as SwatchName[])[i], size: 0.55, glow: g[i] })),
  };
}

const strata: SwatchName[] = ["bedrock", "deep", "stone", "crystal", "goldblock", "soil", "moss"];
function tower(): Structure {
  const b = new Build();
  strata.forEach((s, i) => {
    const y = 1 + i * 2;
    b.box(s, -2, 2, y, y + 1, -2, 2, true);
    b.set("glass", 0, y + 1, 2);
    b.set("glass", -2, y + 1, 0);
    b.set("glass", 2, y + 1, 0);
  });
  b.del(0, 1, 2);
  b.del(0, 2, 2);
  b.box("quartz", -3, 3, 15, 15, -3, 3);
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) b.set("lamp", x, 16, z);
  return { b, floaters: [{ p: [0, 18, 0], swatch: "crystal", size: 1.2, glow: "#4FD1C5", spin: 1.4 }], beam: { color: "#4FD1C5" } };
}

function academy(): Structure {
  const b = new Build();
  b.box("brick", -4, 4, 1, 4, -3, 1, true);
  b.box("quartz", -4, 4, 1, 1, 2, 3);
  for (const x of [-4, -2, 2, 4]) b.box("quartz", x, x, 2, 4, 3, 3);
  for (let k = 0; k < 4; k++) b.box(k === 3 ? "goldblock" : "quartz", -5 + k, 5 - k, 5 + k, 5 + k, -4, 4);
  b.del(0, 1, 1);
  b.del(0, 2, 1);
  for (const x of [-3, -1, 1, 3]) b.set("glass", x, 3, 1);
  b.set("lamp", -3, 2, 3);
  b.set("lamp", 3, 2, 3);
  return { b, floaters: [{ p: [0, 10.2, 0], swatch: "blossom", size: 0.7, glow: "#E98BB5" }] };
}

function trophies(): Structure {
  const b = new Build();
  b.box("obsidian", -4, 4, 1, 1, -3, 2);
  b.box("quartz", -3, 3, 2, 2, -3, -2);
  const spots: [number, number][] = [[-3, 0], [-1.5, -2], [0, -2], [1.5, -2], [3, 0]];
  spots.forEach(([x, z]) => b.box("goldblock", Math.round(x), Math.round(x), 2, 3, Math.round(z), Math.round(z)));
  for (const [x, z] of [[-4, -3], [4, -3], [-4, 2], [4, 2]]) {
    b.box("quartz", x, x, 2, 3, z, z);
    b.set("lamp", x, 4, z);
  }
  return {
    b,
    floaters: spots.map(([x, z], i) => ({ p: [Math.round(x), 4.6, Math.round(z)] as V3, swatch: i % 2 ? "crystal" : "goldblock", size: 0.6, glow: i % 2 ? "#4FD1C5" : "#F2C94C" })),
  };
}

function beacon(): Structure {
  const b = new Build();
  b.box("stone", -2, 2, 1, 1, -2, 2);
  b.box("stone", -1, 1, 2, 2, -1, 1);
  b.set("crystal", 0, 3, 0);
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) b.set("lamp", x, 2, z);
  // a mailbox by the steps
  b.box("bark", 3, 3, 1, 2, 2, 2);
  b.set("clay", 3, 3, 2);
  return { b, floaters: [{ p: [0, 4.6, 0], swatch: "crystal", size: 0.9, glow: "#86CC5E", spin: 1.2 }], beam: { color: "#86CC5E" } };
}

const builders: Record<ZoneId, () => Structure> = {
  about: cabin,
  skills: forge,
  projects: hall,
  arch: tower,
  journey: academy,
  certs: trophies,
  contact: beacon,
};

export type Placed = Zone & { box: Box; top: number; pad: { x: number; z: number }; floaters: Floater[]; beam?: { color: string } };

export type World = {
  voxels: Partial<Record<SwatchName, V3[]>>;
  zones: Placed[];
  colliders: Box[];
  gems: V3[];
  flowers: { p: V3; c: string }[];
  paths: [number, number, number, number][];
  spawn: { x: number; z: number };
};

function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

let cached: World | null = null;

export function buildWorld(): World {
  if (cached) return cached;
  const r = rng(77);
  const w = new Build();
  const colliders: Box[] = [];

  // --- structures
  const zones: Placed[] = ZONES.map((z) => {
    const s = builders[z.id]();
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, top = 0;
    s.b.m.forEach((sw, k) => {
      const [x, y, zz] = k.split(",").map(Number);
      w.set(sw, x + z.x, y, zz + z.z);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, zz); maxZ = Math.max(maxZ, zz);
      top = Math.max(top, y);
    });
    const box = { minX: z.x + minX - 0.5, maxX: z.x + maxX + 0.5, minZ: z.z + minZ - 0.5, maxZ: z.z + maxZ + 0.5 };
    colliders.push(box);
    return {
      ...z,
      box,
      top,
      pad: { x: z.x, z: box.maxZ + 3.4 },
      floaters: s.floaters.map((f) => ({ ...f, p: [f.p[0] + z.x, f.p[1], f.p[2] + z.z] as V3 })),
      beam: s.beam,
    };
  });

  // --- paths from the plaza to each pad
  const paths: [number, number, number, number][] = zones.map((z) => [0, 0, z.pad.x, z.pad.z]);
  const onPath = (x: number, z: number) => paths.some(([a, b, c, d]) => segDist(x, z, a, b, c, d) < 2.1);
  const pathDist = (x: number, z: number) => Math.min(...paths.map(([a, b, c, d]) => segDist(x, z, a, b, c, d)));
  const nearPad = (x: number, z: number, rad: number) => zones.some((zn) => Math.hypot(x - zn.pad.x, z - zn.pad.z) < rad);
  const inBox = (x: number, z: number, pad = 0) => colliders.some((b) => x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad);

  // --- terrain: grass top, sand rim, a short cliff that dips into the sea
  const tops = new Set<string>();
  for (let x = -R - 1; x <= R + 1; x++)
    for (let z = -R - 1; z <= R + 1; z++) {
      const d = Math.hypot(x, z);
      if (d > R + Math.sin(x * 0.7 + z * 0.3) * 0.8) continue;
      tops.add(`${x},${z}`);
    }
  tops.forEach((k) => {
    const [x, z] = k.split(",").map(Number);
    const d = Math.hypot(x, z);
    let s: SwatchName = "moss";
    if (d > R - 2.2) s = "sand";
    else if (d < 9.6) s = "path";
    else if (onPath(x, z) || nearPad(x, z, 3)) s = "path";
    w.set(s, x, 0, z);
    const edge = !tops.has(`${x + 1},${z}`) || !tops.has(`${x - 1},${z}`) || !tops.has(`${x},${z + 1}`) || !tops.has(`${x},${z - 1}`);
    if (edge) {
      w.set(s === "sand" ? "sand" : "soil", x, -1, z);
      w.set("stone", x, -2, z);
    }
  });

  // --- plaza fountain
  w.box("quartz", -3, 3, 1, 1, -3, 3, true);
  w.box("water", -2, 2, 1, 1, -2, 2);
  w.box("quartz", 0, 0, 1, 3, 0, 0);
  w.set("water", 0, 4, 0);
  colliders.push({ minX: -3.5, maxX: 3.5, minZ: -3.5, maxZ: 3.5 });
  for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    w.box("bark", x, x, 1, 2, z, z);
    w.set("lamp", x, 3, z);
    colliders.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 });
  }

  // --- trees: sparse, well back from paths, the plaza and buildings
  const free = (x: number, z: number, pad: number) =>
    Math.hypot(x, z) < R - 4 && Math.hypot(x, z) > 15 && pathDist(x, z) > 4 && !nearPad(x, z, 7) && !inBox(x, z, pad);
  const trees: [number, number][] = [];
  for (let i = 0; i < 30000 && trees.length < 85; i++) {
    const x = Math.round((r() * 2 - 1) * R), z = Math.round((r() * 2 - 1) * R);
    if (!free(x, z, 4) || trees.some(([a, b]) => Math.hypot(a - x, b - z) < 8.5)) continue;
    trees.push([x, z]);
  }
  trees.forEach(([x, z], i) => {
    const kind = i % 5 === 0 ? "blossom" : i % 3 === 0 ? "pine" : "leaf";
    const h = 4 + Math.floor(r() * 3);
    for (let y = 1; y <= h; y++) w.set("bark", x, y, z);
    if (kind === "pine") {
      for (let k = 0; k < 5; k++) {
        const rad = 3 - Math.floor(k / 1.6);
        for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++) if (Math.abs(dx) + Math.abs(dz) <= rad + 0.5) w.set("pine", x + dx, h - 2 + k, z + dz);
      }
      w.set("pine", x, h + 3, z);
    } else {
      for (let dx = -2; dx <= 2; dx++)
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          w.set(kind, x + dx, h, z + dz);
          if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) w.set(kind, x + dx, h + 1, z + dz);
        }
      w.set(kind, x, h + 2, z);
    }
    colliders.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 });
  });

  // --- rocks and bushes fill the open meadows
  const props: [number, number][] = [];
  const clear = (x: number, z: number, gap: number) =>
    free(x, z, 3) && !trees.some(([a, b]) => Math.hypot(a - x, b - z) < gap) && !props.some(([a, b]) => Math.hypot(a - x, b - z) < gap);
  for (let i = 0; i < 20000 && props.length < 34; i++) {
    const x = Math.round((r() * 2 - 1) * R), z = Math.round((r() * 2 - 1) * R);
    if (!clear(x, z, 6)) continue;
    props.push([x, z]);
    w.box("stone", x, x + 1, 1, 1, z, z + 1);
    if (r() > 0.4) w.set(r() > 0.5 ? "moss" : "stone", x, 2, z);
    colliders.push({ minX: x - 0.5, maxX: x + 1.5, minZ: z - 0.5, maxZ: z + 1.5 });
  }
  for (let i = 0; i < 20000 && props.length < 34 + 70; i++) {
    const x = Math.round((r() * 2 - 1) * R), z = Math.round((r() * 2 - 1) * R);
    if (!clear(x, z, 4.5)) continue;
    props.push([x, z]);
    w.set(r() > 0.75 ? "blossom" : "leaf", x, 1, z);
  }

  // --- XP shards
  const gems: V3[] = [];
  for (let i = 0; i < 6000 && gems.length < 12; i++) {
    const a = r() * Math.PI * 2, d = 12 + r() * (R - 18);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (inBox(x, z, 1.2) || [...trees, ...props].some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 3) || gems.some((g) => Math.hypot(g[0] - x, g[2] - z) < 15)) continue;
    gems.push([x, 1.6, z]);
  }

  // --- flowers
  const flowerColors = ["#FF6B6B", "#FFD93D", "#FFFFFF", "#B48CFF", "#FF9ECF", "#7FD15A", "#6CC64A", "#8FDB66"];
  const flowers: { p: V3; c: string }[] = [];
  for (let i = 0; i < 12000 && flowers.length < 1100; i++) {
    const x = (r() * 2 - 1) * R, z = (r() * 2 - 1) * R;
    const d = Math.hypot(x, z);
    if (d > R - 3 || d < 10 || onPath(x, z) || nearPad(x, z, 2.6) || inBox(x, z, 0.6)) continue;
    flowers.push({ p: [x, 0.62, z], c: flowerColors[Math.floor(r() * flowerColors.length)] });
  }

  const voxels: Partial<Record<SwatchName, V3[]>> = {};
  w.m.forEach((s, k) => {
    (voxels[s] ??= []).push(k.split(",").map(Number) as V3);
  });

  cached = { voxels, zones, colliders, gems, flowers, paths, spawn: { x: 0, z: 12 } };
  return cached;
}
