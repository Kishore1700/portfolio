"use client";

import dynamic from "next/dynamic";
import { ArrowDown } from "lucide-react";
import { profile } from "@/content/portfolio";
import { useCoarsePointer, useInView, useReducedMotion } from "./hooks";

const IslandScene = dynamic(() => import("./three/IslandScene"), { ssr: false });

export function Hero() {
  const { ref, inView } = useInView<HTMLElement>();
  const still = useReducedMotion();
  const coarse = useCoarsePointer();

  return (
    <section ref={ref} id="top" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-gradient-to-b from-sky-top via-[#9BD6FA] to-sky-low">
      {/* sun */}
      <div aria-hidden className="absolute right-[8%] top-[14%] -z-20 h-20 w-20 bg-[#FFF2B8] shadow-[0_0_0_10px_rgba(255,242,184,0.35),0_0_0_22px_rgba(255,242,184,0.15)] sm:h-28 sm:w-28" />
      <div aria-hidden className="absolute inset-0 -z-10">
        <IslandScene active={inView} still={still} shadows={!coarse} source={ref} />
      </div>

      <div className="mx-auto mt-auto w-full max-w-[1340px] px-5 pb-12 pt-[52svh] sm:px-8 md:pb-16 md:pt-40 lg:px-12">
        <div className="max-w-[640px]">
          <p className="reveal mb-4 inline-flex items-center gap-2 border-[3px] border-sky-ink bg-cream/85 px-3 py-1.5 font-label text-[11px] text-sky-ink">
            <span aria-hidden className="h-2.5 w-2.5 animate-pulse bg-moss-dark" />
            Open to full-time roles · {profile.location}
          </p>
          <h1 className="reveal font-pixel text-fl-hero font-bold text-sky-ink [text-shadow:4px_4px_0_rgba(255,255,255,0.55)]">
            KISHORE P M
          </h1>
          <p className="reveal mt-5 text-fl-lead font-medium text-sky-ink">
            Full-stack developer. I build backend systems, AI tools and interfaces, one block at a time. MCA candidate at Sona College of
            Technology.
          </p>
          <div className="reveal mt-8 flex flex-wrap gap-4">
            <a href="#about" className="px-btn">
              Start digging <ArrowDown size={18} aria-hidden />
            </a>
            <a href="#contact" className="px-btn px-btn-dark">
              Say hello
            </a>
          </div>
        </div>
      </div>

      {/* grass lip where the ground starts */}
      <div aria-hidden className="tex-moss h-8 ![background-size:32px_32px]" />
    </section>
  );
}
