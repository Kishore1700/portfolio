import { profile, skillGroups } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { Cube } from "./Cube";
import { SectionHead, Stratum } from "./SectionHead";

const principles = [
  { t: "First principles", d: "Every route, component and table earns its place.", s: "stone" },
  { t: "Algorithmic care", d: "Data structures and query plans before frameworks.", s: "gem" },
  { t: "Full-stack range", d: "Python and Java services, Next.js and Svelte interfaces.", s: "gold" },
] as const;

const groupSwatch: SwatchName[] = ["wood", "leaf", "stone", "gem", "ember", "gold"];

export function About() {
  return (
    <Stratum id="about" swatch="soil" dim={0.5}>
      <SectionHead layer="Layer 1 · Topsoil" depth="-8 m" swatch="soil" title="Clear systems, carefully built." />

      <div className="mt-12 grid grid-cols-1 gap-5 md:mt-16 lg:grid-cols-12">
        <article className="px-panel reveal p-6 sm:p-8 lg:col-span-7">
          <p className="font-pixel text-fl-h3 text-cream">
            I study computer applications and spend most of my time building: procurement software, security tooling, computer vision,
            and the interfaces that make them easy to understand.
          </p>
          <p className="mt-6 leading-relaxed text-dust">{profile.intro}</p>
        </article>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <article className="px-panel reveal flex items-center gap-5 p-6">
            <Cube swatch="wood" size={48} />
            <div>
              <p className="font-label text-[11px] text-dust">Now studying</p>
              <p className="font-pixel text-2xl text-cream">MCA · 2025 — 2027</p>
              <p className="text-sm text-dust">Sona College of Technology</p>
            </div>
          </article>
          <article className="px-panel reveal flex items-center gap-5 p-6">
            <Cube swatch="moss" size={48} />
            <div>
              <p className="font-label text-[11px] text-dust">Home base</p>
              <p className="font-pixel text-2xl text-cream">Salem</p>
              <p className="text-sm text-dust">Tamil Nadu, India</p>
            </div>
          </article>
        </div>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-12">
          {principles.map((p, i) => (
            <li key={p.t} className="px-panel reveal flex gap-4 p-6">
              <Cube swatch={p.s} size={36} />
              <div>
                <p className="font-label text-[11px] text-gold">0{i + 1}</p>
                <p className="mt-1 font-pixel text-xl text-cream">{p.t}</p>
                <p className="mt-1 text-sm leading-relaxed text-dust">{p.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="reveal mt-20 font-pixel text-fl-h3 text-cream [text-shadow:3px_3px_0_#0d0e10]">Toolkit</h3>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g, i) => (
          <article key={g.title} className="px-panel reveal group p-6">
            <div className="flex items-center gap-4">
              <Cube swatch={groupSwatch[i % groupSwatch.length]} size={40} hoverSpin />
              <h4 className="font-pixel text-xl text-cream">{g.title}</h4>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="border-2 border-panel-edge bg-panel-2 px-2.5 py-1 text-sm text-cream">
                  {s}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Stratum>
  );
}
