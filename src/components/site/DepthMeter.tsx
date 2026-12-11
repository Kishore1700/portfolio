"use client";

import { useEffect, useState } from "react";

const MAX_DEPTH = 120;

/** A fixed gauge on wide screens showing how far down the page ("underground") you are. */
export function DepthMeter() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const depth = Math.round(p * MAX_DEPTH);
  return (
    <div aria-hidden className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex">
      <span className="font-label text-[10px] text-cream [text-shadow:2px_2px_0_#0d0e10]">Depth</span>
      <div className="relative h-56 w-3 border-2 border-[#0d0e10] bg-[linear-gradient(#86CC5E_0_8%,#7A5235_8%_30%,#6E737C_30%_62%,#2C2F36_62%_88%,#141518_88%)]">
        <span className="absolute -left-2 h-2 w-7 -translate-y-1/2 border-2 border-[#0d0e10] bg-gold transition-[top] duration-150" style={{ top: `${p * 100}%` }} />
      </div>
      <span className="min-w-[4.5rem] border-2 border-[#0d0e10] bg-panel px-2 py-1 text-center font-label text-[11px] text-gold">-{depth} m</span>
    </div>
  );
}
