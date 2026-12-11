"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { certifications, education, internship, projects, skillGroups } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { useCoarsePointer, useInView, useReducedMotion } from "./hooks";
import { Cube } from "./Cube";
import { SectionHead, Stratum } from "./SectionHead";
import type { Spot } from "./three/StudioScene";

const StudioScene = dynamic(() => import("./three/StudioScene"), { ssr: false });

const spots: { id: Spot; label: string; swatch: SwatchName }[] = [
  { id: "books", label: "Education", swatch: "wood" },
  { id: "bench", label: "Internship", swatch: "gem" },
  { id: "server", label: "Certifications", swatch: "ember" },
  { id: "desk", label: "Projects", swatch: "deep" },
  { id: "board", label: "Skills", swatch: "gold" },
];

const row = "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-dashed border-panel-edge py-4 last:border-0";

function Panel({ spot }: { spot: Spot }) {
  if (spot === "books")
    return (
      <ul>
        {education.map((e) => (
          <li key={e.degree} className={row}>
            <div className="min-w-0">
              <p className="font-semibold text-cream">{e.degree}</p>
              <p className="text-sm text-dust">{e.place}</p>
            </div>
            <div className="font-label text-[11px] text-dust sm:text-right">
              <p>{e.period}</p>
              <p className="text-gold">{e.score}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  if (spot === "bench")
    return (
      <div>
        <p className="font-pixel text-2xl text-cream">{internship.company}</p>
        <p className="mt-1 text-sm text-gold">{internship.role}</p>
        <ul className="mt-5 flex flex-col gap-3">
          {internship.points.map((p) => (
            <li key={p} className="flex gap-3 leading-relaxed text-dust">
              <span aria-hidden className="mt-2 h-2 w-2 shrink-0 bg-gem" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    );
  if (spot === "server")
    return (
      <ul>
        {certifications.map((c) => (
          <li key={c.title} className={row}>
            <span className="font-medium text-cream">{c.title}</span>
            <span className="font-label text-[11px] text-gold">{c.issuer}</span>
          </li>
        ))}
      </ul>
    );
  if (spot === "desk")
    return (
      <ul>
        {projects.map((p) => (
          <li key={p.title} className={row}>
            <a href={p.link} target="_blank" rel="noreferrer" className="font-semibold text-cream underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">
              {p.title}
            </a>
            <span className="text-sm text-dust">{p.subtitle}</span>
          </li>
        ))}
      </ul>
    );
  return (
    <dl>
      {skillGroups.map((g) => (
        <div key={g.title} className={row}>
          <dt className="font-label text-[11px] text-gold">{g.title}</dt>
          <dd className="text-sm text-cream">{g.items.join(" · ")}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Studio() {
  const [spot, setSpot] = useState<Spot>("books");
  const { ref, inView } = useInView<HTMLDivElement>();
  const still = useReducedMotion();
  const coarse = useCoarsePointer();

  return (
    <Stratum id="journey" swatch="deep" dim={0.6}>
      <SectionHead
        layer="Layer 4 · The workshop"
        depth="-96 m"
        swatch="ember"
        title="A hidden workshop holds the whole journey."
        lead={coarse ? "Choose a station below." : "Click a station in the workshop, or choose from the tabs."}
      />

      <div className="mt-10 grid grid-cols-1 items-start gap-6 md:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
        <div ref={ref} className="px-panel relative aspect-[4/3] w-full !bg-[#101114] sm:aspect-[16/11]">
          <StudioScene selected={spot} onPick={setSpot} running={inView} still={still} coarse={coarse} />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div role="tablist" aria-label="Workshop stations" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {spots.map((s) => {
              const on = s.id === spot;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-selected={on}
                  aria-controls="journey-panel"
                  onClick={() => setSpot(s.id)}
                  className={`flex min-h-[48px] shrink-0 items-center gap-2 border-[3px] px-3 font-pixel text-lg transition-colors ${
                    on ? "border-gold bg-panel-2 text-gold" : "border-[#0d0e10] bg-panel text-cream hover:bg-panel-2"
                  }`}
                >
                  <Cube swatch={s.swatch} size={20} />
                  {s.label}
                </button>
              );
            })}
          </div>
          <div id="journey-panel" role="tabpanel" aria-labelledby={`tab-${spot}`} className="px-panel p-6 sm:p-8">
            <Panel spot={spot} />
          </div>
        </div>
      </div>
    </Stratum>
  );
}
