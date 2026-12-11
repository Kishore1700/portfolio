"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { layers } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { useCoarsePointer, useInView, useReducedMotion } from "./hooks";
import { Cube } from "./Cube";
import { SectionHead, Stratum } from "./SectionHead";

const StackScene = dynamic(() => import("./three/StackScene"), { ssr: false });
// keep in step with `strata` in three/StackScene.tsx
const strata: SwatchName[] = ["bedrock", "deep", "stone", "gem", "gold", "soil", "moss"];

export function Architecture() {
  const [active, setActive] = useState(3);
  const { ref, inView } = useInView<HTMLDivElement>();
  const still = useReducedMotion();
  const coarse = useCoarsePointer();
  const l = layers[active];

  return (
    <Stratum id="architecture" swatch="stone" dim={0.55}>
      <SectionHead
        layer="Layer 2 · Stone"
        depth="-32 m"
        swatch="stone"
        title="Seven layers, one dependable system."
        lead={
          coarse
            ? "My flagship procurement platform, built in strata. Tap a layer to lift it out."
            : "My flagship procurement platform, built in strata. Drag to turn it; pick a layer to lift it out."
        }
      />

      <div className="mt-10 grid grid-cols-1 items-center gap-8 md:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
        <div ref={ref} className="relative aspect-square max-h-[640px] w-full lg:cursor-grab lg:active:cursor-grabbing">
          <StackScene active={active} onPick={setActive} running={inView} still={still} coarse={coarse} />
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div
            role="group"
            aria-label="Platform layers"
            className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col-reverse lg:overflow-visible lg:px-0"
          >
            {layers.map((x, i) => {
              const on = i === active;
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(i)}
                  className={`flex min-h-[48px] shrink-0 items-center gap-3 border-[3px] px-3 text-left font-pixel text-lg transition-colors ${
                    on ? "border-gold bg-panel-2 text-gold" : "border-[#0d0e10] bg-panel/90 text-cream hover:bg-panel-2"
                  }`}
                >
                  <Cube swatch={strata[i]} size={22} />
                  <span className="font-label text-[11px] text-dust">{x.id}</span>
                  <span className="whitespace-nowrap">{x.name}</span>
                </button>
              );
            })}
          </div>

          <div key={l.id} aria-live="polite" className="px-panel p-6 sm:p-8">
            <p className="font-label text-[11px] text-gold">Layer {l.id.slice(1)} of 7</p>
            <h3 className="mt-3 font-pixel text-2xl leading-snug text-cream sm:text-3xl">{l.title}</h3>
            <p className="mt-3 leading-relaxed text-dust">{l.desc}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {l.tags.map((t) => (
                <li key={t} className="border-2 border-panel-edge bg-panel-2 px-2.5 py-1 text-sm text-cream">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Stratum>
  );
}
