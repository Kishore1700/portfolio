"use client";

import { useSyncExternalStore } from "react";
import { sfx } from "./sfx";
import { ZONES, zoneById, type ZoneId } from "./world";

export type Toast = { id: number; title: string; sub?: string; kind: "achievement" | "xp" | "level" };

export type GameState = {
  phase: "title" | "play";
  open: ZoneId | null;
  near: ZoneId | null;
  log: boolean;
  visited: ZoneId[];
  gems: number[];
  xp: number;
  completed: boolean;
  victory: boolean;
  toasts: Toast[];
  muted: boolean;
  moved: boolean;
};

export const XP_ZONE = 50;
export const XP_GEM = 10;
export const XP_ALL_GEMS = 50;
export const GEM_COUNT = 12;

const initial: GameState = {
  phase: "title",
  open: null,
  near: null,
  log: false,
  visited: [],
  gems: [],
  xp: 0,
  completed: false,
  victory: false,
  toasts: [],
  muted: false,
  moved: false,
};

let state = initial;
const listeners = new Set<() => void>();

export const game = {
  get: () => state,
  set(patch: Partial<GameState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
    if ("visited" in patch || "gems" in patch || "xp" in patch || "completed" in patch) save();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useGame<T>(sel: (s: GameState) => T): T {
  return useSyncExternalStore(game.subscribe, () => sel(state), () => sel(initial));
}

/** Mutable, per-frame data shared between the 3D scene and the HUD (never triggers renders). */
export const live = {
  player: { x: 0, z: 9, angle: Math.PI },
  input: { keys: new Set<string>(), joy: { x: 0, y: 0 }, jump: false },
  travelTo: null as ZoneId | null,
  walkTo: null as { x: number; z: number; open?: ZoneId } | null,
  dragged: false,
};

export const levelOf = (xp: number) => 1 + Math.floor(xp / 100);

function save() {
  try {
    localStorage.setItem("pq_save", JSON.stringify({ visited: state.visited, gems: state.gems, xp: state.xp, completed: state.completed }));
  } catch {
    /* storage blocked: progress just won't persist */
  }
}

export function loadSave() {
  let muted = false;
  try {
    muted = sfx.isMuted();
    const raw = localStorage.getItem("pq_save");
    if (raw) {
      const s = JSON.parse(raw);
      const visited = (Array.isArray(s.visited) ? s.visited : []).filter((v: string) => v in zoneById);
      const gems = (Array.isArray(s.gems) ? s.gems : []).filter((n: unknown) => typeof n === "number");
      game.set({ visited, gems, xp: Number(s.xp) || 0, completed: !!s.completed, muted });
      return;
    }
  } catch {
    /* ignore */
  }
  game.set({ muted });
}

export function resetProgress() {
  game.set({ visited: [], gems: [], xp: 0, completed: false, toasts: [] });
}

let tid = 0;
export function toast(t: Omit<Toast, "id">) {
  const id = ++tid;
  game.set({ toasts: [...state.toasts.slice(-2), { ...t, id }] });
  setTimeout(() => game.set({ toasts: state.toasts.filter((x) => x.id !== id) }), t.kind === "xp" ? 1800 : 3800);
}

function gainXp(n: number) {
  const before = levelOf(state.xp);
  game.set({ xp: state.xp + n });
  const after = levelOf(state.xp);
  if (after > before) {
    toast({ kind: "level", title: `Level up! Lv ${after}`, sub: "Keep exploring" });
    sfx.levelUp();
  }
}

export function start() {
  sfx.unlock();
  sfx.start();
  game.set({ phase: "play" });
}

export function openZone(id: ZoneId) {
  if (!state.visited.includes(id)) {
    game.set({ visited: [...state.visited, id] });
    toast({ kind: "achievement", title: zoneById[id].achievement, sub: `${zoneById[id].name} discovered · +${XP_ZONE} XP` });
    sfx.achieve();
    gainXp(XP_ZONE);
  } else sfx.open();
  game.set({ open: id, log: false });
}

export function closeZone() {
  if (!state.open) return;
  sfx.close();
  const finished = state.visited.length === ZONES.length && !state.completed;
  game.set({ open: null, ...(finished ? { completed: true, victory: true } : {}) });
}

export function collectGem(i: number) {
  if (state.gems.includes(i)) return;
  const gems = [...state.gems, i];
  game.set({ gems });
  sfx.coin();
  toast({ kind: "xp", title: `+${XP_GEM} XP`, sub: `Shard ${gems.length} of ${GEM_COUNT}` });
  gainXp(XP_GEM);
  if (gems.length === GEM_COUNT) {
    toast({ kind: "achievement", title: "Shard collector", sub: `Every shard found · +${XP_ALL_GEMS} XP` });
    sfx.achieve();
    gainXp(XP_ALL_GEMS);
  }
}

export function travel(id: ZoneId, open = true) {
  sfx.travel();
  live.travelTo = id;
  game.set({ log: false, phase: "play" });
  if (open) setTimeout(() => openZone(id), 350);
}

export function toggleMute() {
  const m = !state.muted;
  sfx.setMuted(m);
  game.set({ muted: m });
  if (!m) sfx.click();
}
