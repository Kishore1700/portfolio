import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { Cube } from "./Cube";
import { SectionHead, Stratum } from "./SectionHead";

const finds: SwatchName[] = ["gem", "gold", "wood", "sand"];

export function Work() {
  return (
    <Stratum id="work" swatch="deep" dim={0.35}>
      <SectionHead
        layer="Layer 3 · Deep rock"
        depth="-64 m"
        swatch="gold"
        title="Treasure found along the way."
        lead="Security, computer vision and learning platforms, each with its source on GitHub."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 md:mt-16 md:grid-cols-2">
        {projects.map((p, i) => (
          <article key={p.title} className="px-panel reveal group flex flex-col p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <p className="border-2 border-panel-edge bg-panel-2 px-2.5 py-1 font-label text-[11px] text-dust">{p.tier}</p>
              <Cube swatch={finds[i % finds.length]} size={56} hoverSpin className="-mt-1" />
            </div>
            <h3 className="mt-8 font-pixel text-[clamp(1.875rem,3.6vw,2.75rem)] font-bold leading-none text-cream">{p.title}</h3>
            <p className="mt-2 text-gold">{p.subtitle}</p>
            <p className="mt-4 flex-1 leading-relaxed text-dust">{p.desc}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <li key={t} className="border-2 border-panel-edge px-2.5 py-1 text-sm text-cream">
                  {t}
                </li>
              ))}
            </ul>
            <a href={p.link} target="_blank" rel="noreferrer" className="px-btn px-btn-dark mt-7 self-start !text-base">
              View source <ArrowUpRight size={16} aria-hidden />
              <span className="sr-only">for {p.title} on GitHub</span>
            </a>
          </article>
        ))}
      </div>
    </Stratum>
  );
}
