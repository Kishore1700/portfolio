"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { profile } from "@/content/portfolio";
import { useCoarsePointer, useReducedMotion } from "@/components/site/hooks";
import { closeZone, game, live, loadSave, openZone, start } from "./store";
import { Hud, Title } from "./Hud";
import { ZonePanel } from "./Panels";
import { ZONES } from "./world";
import { sfx } from "./sfx";

const GameScene = dynamic(() => import("./GameScene"), { ssr: false });

const CAPTURE = new Set(["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export function Game() {
  const [ready, setReady] = useState(false);
  const still = useReducedMotion();
  const coarse = useCoarsePointer();

  useEffect(() => {
    loadSave();
    const typing = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]");
    const onDown = (e: KeyboardEvent) => {
      if (typing(e.target)) return;
      const s = game.get();
      if (e.code === "Escape") {
        if (s.victory) game.set({ victory: false });
        else if (s.open) closeZone();
        else if (s.log) {
          sfx.close();
          game.set({ log: false });
        }
        return;
      }
      const onBody = document.activeElement === document.body || document.activeElement === null;
      if (s.phase === "title") {
        if (e.code === "Enter" && onBody) start();
        return;
      }
      if (s.open || s.log || s.victory) return;
      if (e.code === "KeyE" || (e.code === "Enter" && onBody)) {
        if (s.near) openZone(s.near);
        return;
      }
      if (e.code === "KeyJ") {
        sfx.click();
        game.set({ log: true });
        return;
      }
      if (CAPTURE.has(e.code)) e.preventDefault();
      live.input.keys.add(e.code);
    };
    const onUp = (e: KeyboardEvent) => live.input.keys.delete(e.code);
    const clear = () => live.input.keys.clear();
    // drop held keys whenever a window opens so the player doesn't keep walking
    const unsub = game.subscribe(() => {
      const s = game.get();
      if (s.open || s.log) clear();
    });
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      unsub();
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#4AA8EC] via-[#8FD0F7] to-[#CDEEFF]">
      <div aria-hidden className="absolute right-[12%] top-[10%] h-20 w-20 bg-[#FFF2B8] shadow-[0_0_0_12px_rgba(255,242,184,0.35),0_0_0_28px_rgba(255,242,184,0.15),0_0_120px_40px_rgba(255,242,184,0.5)] sm:h-28 sm:w-28" />
      <div className="absolute inset-0">
        <GameScene still={still} shadows={!coarse} onReady={() => setReady(true)} />
      </div>

      {/* readable summary for screen readers and crawlers; the game is an enhancement */}
      <section className="sr-only">
        <h2>{profile.name}, {profile.role}</h2>
        <p>{profile.intro}</p>
        <ul>{ZONES.map((z) => <li key={z.id}>{z.name}: {z.blurb}</li>)}</ul>
        <a href="/classic">Open the classic, non-game version of this portfolio</a>
      </section>

      <Title ready={ready} />
      <Hud />
      <ZonePanel />
    </div>
  );
}
