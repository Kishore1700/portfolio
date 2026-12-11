"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, BookOpen, Check, FileText, Gem, LayoutList, Map as MapIcon, Play, RotateCcw, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { profile } from "@/content/portfolio";
import { Cube } from "@/components/site/Cube";
import { Avatar } from "./Panels";
import { GEM_COUNT, game, levelOf, live, openZone, resetProgress, start, toggleMute, travel, useGame } from "./store";
import { buildWorld, R, ZONES, zoneById } from "./world";
import { sfx } from "./sfx";

const chip = "border-[3px] border-[#0d0e10] bg-[#141518]/85 shadow-[inset_3px_3px_0_rgba(255,255,255,0.06),0_3px_0_#0d0e10] backdrop-blur-sm";
const iconBtn = `${chip} grid h-11 w-11 place-items-center text-cream hover:bg-panel-2 active:translate-y-[3px] active:shadow-none`;

function PlayerCard() {
  const xp = useGame((s) => s.xp);
  const lv = levelOf(xp);
  const pct = xp % 100;
  return (
    <div className={`${chip} flex items-center gap-3 p-2 pr-4`}>
      <Avatar size={44} />
      <div className="min-w-0">
        <p className="font-pixel text-base font-bold leading-none text-cream sm:text-lg">{profile.name}</p>
        <p className="mt-1 font-label text-[9px] text-gold">LV {lv} · Full-stack dev</p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="px-meter w-28 sm:w-36" role="progressbar" aria-label="Experience" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%`, transition: "width 500ms steps(8)" }} />
          </div>
          <span className="font-label text-[9px] text-dust">{pct}/100</span>
        </div>
      </div>
    </div>
  );
}

function Minimap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [big, setBig] = useState(false);
  const size = big ? 220 : 150;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const world = buildWorld();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = size * dpr;
    c.height = size * dpr;
    const g = c.getContext("2d")!;
    const k = (size / 2 - 6) / R;
    const map = (x: number, z: number) => [size / 2 + x * k, size / 2 + z * k] as const;
    let raf = 0;
    const draw = () => {
      const s = game.get();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, size, size);
      g.fillStyle = "#2F86D6";
      g.fillRect(0, 0, size, size);
      g.fillStyle = "#E3C987";
      g.beginPath(); g.arc(size / 2, size / 2, R * k, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#5DAA3E";
      g.beginPath(); g.arc(size / 2, size / 2, (R - 2.2) * k, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#A39884"; g.lineWidth = 2.2 * k;
      world.paths.forEach(([a, b, cc, d]) => { g.beginPath(); g.moveTo(...map(a, b)); g.lineTo(...map(cc, d)); g.stroke(); });
      g.fillStyle = "#A39884"; g.beginPath(); g.arc(size / 2, size / 2, 4.5 * k, 0, Math.PI * 2); g.fill();
      world.gems.forEach((p, i) => {
        if (s.gems.includes(i)) return;
        const [x, y] = map(p[0], p[2]);
        g.fillStyle = "#C8FFF8"; g.fillRect(x - 1.5, y - 1.5, 3, 3);
      });
      world.zones.forEach((z) => {
        const [x0, y0] = map(z.box.minX, z.box.minZ);
        const [x1, y1] = map(z.box.maxX, z.box.maxZ);
        g.fillStyle = z.color; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.strokeStyle = "#0d0e10"; g.lineWidth = 1.5; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
        if (s.visited.includes(z.id)) { g.fillStyle = "#0d0e10"; g.font = `bold ${big ? 11 : 9}px monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("✓", (x0 + x1) / 2, (y0 + y1) / 2); }
      });
      const [px, py] = map(live.player.x, live.player.z);
      g.save(); g.translate(px, py); g.rotate(-live.player.angle + Math.PI);
      g.fillStyle = "#FFFFFF"; g.strokeStyle = "#0d0e10"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, -6); g.lineTo(4.5, 4.5); g.lineTo(0, 2.5); g.lineTo(-4.5, 4.5); g.closePath(); g.fill(); g.stroke();
      g.restore();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [size, big]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const k = (size / 2 - 6) / R;
    const x = (e.clientX - rect.left - size / 2) / k, z = (e.clientY - rect.top - size / 2) / k;
    const hit = buildWorld().zones.find((zz) => x > zz.box.minX - 1.5 && x < zz.box.maxX + 1.5 && z > zz.box.minZ - 1.5 && z < zz.box.maxZ + 1.5);
    if (hit) travel(hit.id);
    else setBig((b) => !b);
  };

  return (
    <div className={`${chip} p-1.5`}>
      <canvas ref={ref} onClick={onClick} style={{ width: size, height: size }} className="block cursor-pointer [image-rendering:pixelated]" aria-label="Island map. Click a building to fast-travel there." role="img" />
      <p className="mt-1 text-center font-label text-[8px] text-dust">Click a zone to travel</p>
    </div>
  );
}

function Tracker() {
  const visited = useGame((s) => s.visited);
  const gems = useGame((s) => s.gems);
  const [open, setOpen] = useState(true);
  return (
    <div className={`${chip} w-56 p-3`}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between font-label text-[10px] text-gold" aria-expanded={open}>
        Main quest · {visited.length}/{ZONES.length}
        <span className="text-dust">{open ? "–" : "+"}</span>
      </button>
      {open && (
        <>
          <p className="mt-1.5 font-pixel text-sm leading-snug text-cream">Explore every zone on the island</p>
          <ul className="mt-2 space-y-1">
            {ZONES.map((z) => {
              const done = visited.includes(z.id);
              return (
                <li key={z.id}>
                  <button type="button" onClick={() => travel(z.id)} className="group flex w-full items-center gap-2 text-left text-[13px]">
                    <span className="grid h-3.5 w-3.5 shrink-0 place-items-center border-2 border-[#0d0e10]" style={{ background: done ? "#86CC5E" : z.color + "55" }}>
                      {done && <Check size={9} strokeWidth={4} className="text-[#0d0e10]" aria-hidden />}
                    </span>
                    <span className={`truncate group-hover:text-gold ${done ? "text-dust line-through decoration-2" : "text-cream"}`}>{z.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2.5 flex items-center gap-1.5 border-t-2 border-dashed border-panel-edge pt-2 font-label text-[9px] text-gem">
            <Gem size={12} aria-hidden /> Shards {gems.length}/{GEM_COUNT}
          </p>
        </>
      )}
    </div>
  );
}

function Prompt() {
  const near = useGame((s) => s.near);
  const open = useGame((s) => s.open);
  const log = useGame((s) => s.log);
  if (!near || open || log) return null;
  const z = zoneById[near];
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-30 flex justify-center px-4 sm:bottom-10">
      <button type="button" onClick={() => openZone(near)} className={`${chip} pq-pop pointer-events-auto flex items-center gap-3 px-4 py-3`}>
        <kbd className="hidden h-8 min-w-8 place-items-center border-[3px] border-[#0d0e10] bg-gold px-1.5 font-pixel text-lg font-bold text-[#0d0e10] shadow-[0_3px_0_#0d0e10] sm:grid">E</kbd>
        <span className="text-left">
          <span className="block font-pixel text-lg leading-none text-cream">Enter {z.name}</span>
          <span className="mt-1 block font-label text-[9px]" style={{ color: z.color }}>{z.kind}</span>
        </span>
      </button>
    </div>
  );
}

function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-2 px-4 sm:top-5" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`${chip} pq-toast flex items-center gap-3 px-4 py-2.5 ${t.kind === "xp" ? "!py-1.5" : ""}`}>
          {t.kind === "achievement" && <span className="grid h-9 w-9 place-items-center border-[3px] border-[#0d0e10] bg-gold text-[#0d0e10]"><Trophy size={18} aria-hidden /></span>}
          {t.kind === "level" && <span className="grid h-9 w-9 place-items-center border-[3px] border-[#0d0e10] bg-moss-light text-[#0d0e10]"><ArrowUp size={18} aria-hidden /></span>}
          {t.kind === "xp" && <Gem size={16} className="text-gem" aria-hidden />}
          <div>
            {t.kind === "achievement" && <p className="font-label text-[9px] text-gold">Achievement unlocked</p>}
            <p className={`font-pixel leading-tight text-cream ${t.kind === "xp" ? "text-base" : "text-lg"}`}>{t.title}</p>
            {t.sub && <p className="text-xs text-dust">{t.sub}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const move = (e: React.PointerEvent) => {
    const el = base.current;
    if (!el || id.current !== e.pointerId) return;
    const r = el.getBoundingClientRect();
    const max = r.width / 2;
    let x = e.clientX - (r.left + max), y = e.clientY - (r.top + max);
    const d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    setKnob({ x, y });
    live.input.joy.x = x / max;
    live.input.joy.y = y / max;
  };
  const end = () => {
    id.current = null;
    setKnob({ x: 0, y: 0 });
    live.input.joy.x = 0;
    live.input.joy.y = 0;
  };
  return (
    <div className="fixed bottom-6 left-5 z-30 flex items-end gap-4 sm:hidden">
      <div
        ref={base}
        className="relative h-28 w-28 touch-none rounded-full border-[3px] border-[#0d0e10] bg-[#141518]/55 backdrop-blur-sm"
        onPointerDown={(e) => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        aria-hidden
      >
        <span className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 border-[3px] border-[#0d0e10] bg-gold shadow-[inset_3px_3px_0_rgba(255,255,255,0.45)]" style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
      </div>
    </div>
  );
}

function JumpButton() {
  return (
    <button type="button" onPointerDown={() => (live.input.jump = true)} className={`${chip} fixed bottom-8 right-5 z-30 grid h-16 w-16 place-items-center font-pixel text-sm text-cream sm:hidden`} aria-label="Jump">
      <ArrowUp size={26} aria-hidden />
    </button>
  );
}

function Hint() {
  const moved = useGame((s) => s.moved);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!moved) return;
    const t = setTimeout(() => setGone(true), 6000);
    return () => clearTimeout(t);
  }, [moved]);
  if (gone) return null;
  const k = (s: string) => <kbd className="inline-grid h-6 min-w-6 place-items-center border-2 border-[#0d0e10] bg-panel-2 px-1 font-label text-[9px] text-cream shadow-[0_2px_0_#0d0e10]">{s}</kbd>;
  return (
    <div className={`${chip} fixed bottom-5 left-5 z-30 hidden max-w-xs flex-col gap-1.5 p-3 text-xs text-dust transition-opacity sm:flex ${moved ? "opacity-60" : ""}`}>
      <p className="flex items-center gap-1.5">{k("W")}{k("A")}{k("S")}{k("D")} or click to walk</p>
      <p className="flex items-center gap-1.5">{k("Shift")} run · {k("Space")} jump</p>
      <p className="flex items-center gap-1.5">Drag to look around · scroll to zoom</p>
      <p className="flex items-center gap-1.5">{k("E")} enter · {k("J")} quest log</p>
    </div>
  );
}

function QuestLog() {
  const log = useGame((s) => s.log);
  const visited = useGame((s) => s.visited);
  const gems = useGame((s) => s.gems);
  const xp = useGame((s) => s.xp);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (log) ref.current?.focus(); }, [log]);
  if (!log) return null;
  const close = () => { sfx.close(); game.set({ log: false }); };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#0b0c0f]/55 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={close}>
      <div role="dialog" aria-modal="true" aria-labelledby="log-title" onClick={(e) => e.stopPropagation()} className="pq-pop flex max-h-[92svh] w-full max-w-2xl flex-col border-4 border-[#0d0e10] bg-panel shadow-[0_10px_0_#0d0e10]">
        <header className="flex items-center gap-3 border-b-4 border-[#0d0e10] bg-gradient-to-r from-gold/25 to-transparent px-5 py-3">
          <BookOpen className="text-gold" aria-hidden />
          <div className="flex-1">
            <p className="font-label text-[10px] text-gold">LV {levelOf(xp)} · {xp} XP · {visited.length}/{ZONES.length} zones · {gems.length}/{GEM_COUNT} shards</p>
            <h2 id="log-title" className="font-pixel text-2xl font-bold text-cream">Quest log</h2>
          </div>
          <button ref={ref} type="button" onClick={close} className="grid min-h-[44px] min-w-[44px] place-items-center border-[3px] border-[#0d0e10] bg-panel-2 text-cream" aria-label="Close quest log"><X size={18} aria-hidden /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <p className="mb-3 text-sm text-dust">In a hurry? Jump straight to any zone.</p>
          <ul className="grid gap-2">
            {ZONES.map((z, i) => {
              const done = visited.includes(z.id);
              return (
                <li key={z.id}>
                  <button type="button" onClick={() => travel(z.id)} className="group flex w-full items-center gap-3 border-[3px] border-[#0d0e10] bg-[#16171b] p-3 text-left hover:border-gold">
                    <Cube swatch={z.swatch} size={28} hoverSpin />
                    <span className="min-w-0 flex-1">
                      <span className="block font-label text-[9px]" style={{ color: z.color }}>Zone {i + 1} · {z.kind}</span>
                      <span className="block font-pixel text-lg leading-tight text-cream">{z.name}</span>
                      <span className="block text-sm text-dust">{z.blurb}</span>
                    </span>
                    <span className={`shrink-0 border-2 px-1.5 py-0.5 font-label text-[9px] ${done ? "border-moss-light text-moss-light" : "border-panel-hi text-dust group-hover:border-gold group-hover:text-gold"}`}>{done ? "Done" : "Travel"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-panel-edge pt-4">
            <Link href="/classic" className="px-btn px-btn-dark !text-base"><LayoutList size={18} aria-hidden />Classic site</Link>
            <button type="button" onClick={() => { resetProgress(); sfx.click(); }} className="flex items-center gap-2 font-label text-[10px] text-dust hover:text-ember"><RotateCcw size={14} aria-hidden />Reset progress</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Victory() {
  const victory = useGame((s) => s.victory);
  const xp = useGame((s) => s.xp);
  const gems = useGame((s) => s.gems);
  useEffect(() => {
    if (!victory) return;
    sfx.levelUp();
    let stop = false;
    import("canvas-confetti").then(({ default: confetti }) => {
      if (stop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const colors = ["#F2C94C", "#4FD1C5", "#86CC5E", "#FF8A3D", "#B48CFF"];
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors, shapes: ["square"] });
      setTimeout(() => !stop && confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors, shapes: ["square"] }), 300);
      setTimeout(() => !stop && confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors, shapes: ["square"] }), 500);
    });
    return () => { stop = true; };
  }, [victory]);
  if (!victory) return null;
  const close = () => game.set({ victory: false });
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b0c0f]/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="win-title" className="pq-pop w-full max-w-lg border-4 border-[#0d0e10] bg-panel p-6 text-center shadow-[0_10px_0_#0d0e10] sm:p-8">
        <p className="font-label text-xs text-gold">Quest complete</p>
        <h2 id="win-title" className="mt-3 font-pixel text-4xl font-bold text-cream [text-shadow:4px_4px_0_#0d0e10] sm:text-5xl">You explored it all!</h2>
        <p className="mt-4 text-dust">
          LV {levelOf(xp)} · {xp} XP · {gems.length}/{GEM_COUNT} shards. Thanks for playing. The final boss is a conversation, and I&apos;d like to have it.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => { close(); openZone("contact"); }} className="px-btn px-btn-moss">Get in touch</button>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="px-btn"><FileText size={18} aria-hidden />Résumé</a>
          <button type="button" onClick={close} className="px-btn px-btn-dark">Keep exploring</button>
        </div>
      </div>
    </div>
  );
}

export function Title({ ready }: { ready: boolean }) {
  const phase = useGame((s) => s.phase);
  const visited = useGame((s) => s.visited);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (ready && phase === "title") btn.current?.focus(); }, [ready, phase]);
  if (phase !== "title") return null;
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#0b0c0f]/10 via-transparent to-[#0b0c0f]/70 px-5 text-center">
      <p className="pq-rise mb-4 inline-flex items-center gap-2 border-[3px] border-[#0d0e10] bg-cream/90 px-3 py-1.5 font-label text-[10px] text-sky-ink">
        <span className="h-2.5 w-2.5 animate-pulse bg-moss-dark" /> A playable portfolio
      </p>
      <h1 className="pq-rise font-pixel text-fl-hero font-bold text-cream [text-shadow:0_5px_0_#0d0e10,0_0_40px_rgba(20,38,58,0.5)]" style={{ animationDelay: "80ms" }}>
        KISHORE P M
      </h1>
      <p className="pq-rise mt-3 font-pixel text-xl text-sky-ink [text-shadow:0_2px_0_rgba(255,255,255,0.6)] sm:text-3xl" style={{ animationDelay: "160ms" }}>
        Full-stack developer · Portfolio Island
      </p>
      <div className="pq-rise mt-9 flex flex-col items-center gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
        <button ref={btn} type="button" disabled={!ready} onClick={start} className="px-btn !min-h-[60px] !px-8 !text-2xl disabled:opacity-60">
          <Play size={22} aria-hidden /> {!ready ? "Loading world…" : visited.length ? "Continue" : "Press start"}
        </button>
        <Link href="/classic" className="px-btn px-btn-dark !min-h-[60px] !text-lg"><LayoutList size={20} aria-hidden />Classic site</Link>
      </div>
      <p className="pq-blink mt-6 font-label text-[10px] text-cream [text-shadow:0_2px_0_#0d0e10]">{ready ? "Press Enter to play" : " "}</p>
    </div>
  );
}

export function Hud() {
  const phase = useGame((s) => s.phase);
  const muted = useGame((s) => s.muted);
  if (phase !== "play") return null;
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:p-5">
        <div className="pointer-events-auto flex flex-col gap-3">
          <PlayerCard />
          <div className="hidden md:block"><Tracker /></div>
        </div>
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="hidden sm:block"><Minimap /></div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { sfx.click(); game.set({ log: true }); }} className={iconBtn} aria-label="Open quest log (J)" title="Quest log (J)"><BookOpen size={20} aria-hidden /></button>
            <button type="button" onClick={toggleMute} className={iconBtn} aria-label={muted ? "Unmute sound" : "Mute sound"} title={muted ? "Unmute" : "Mute"}>{muted ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}</button>
            <Link href="/classic" className={`${iconBtn} sm:hidden`} aria-label="Classic site"><MapIcon size={20} aria-hidden /></Link>
          </div>
        </div>
      </div>
      <Prompt />
      <Hint />
      <Joystick />
      <JumpButton />
      <QuestLog />
      <Victory />
      <Toasts />
    </>
  );
}
