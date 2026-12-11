import type { SwatchName } from "@/content/pixels";
import { Cube } from "./Cube";

export function SectionHead({ layer, swatch, depth, title, lead }: { layer: string; swatch: SwatchName; depth: string; title: string; lead?: string }) {
  return (
    <div className="reveal grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,380px)] md:items-end">
      <div>
        <p className="flex flex-wrap items-center gap-3 font-label text-xs text-gold [text-shadow:2px_2px_0_#0d0e10]">
          <Cube swatch={swatch} size={24} />
          {layer}
          <span className="text-dust">· {depth}</span>
        </p>
        <h2 className="mt-5 max-w-[900px] font-pixel text-fl-h2 font-bold text-cream [text-shadow:4px_4px_0_#0d0e10]">{title}</h2>
      </div>
      {lead && <p className="text-cream/90 [text-shadow:1px_1px_0_#0d0e10] md:pb-2">{lead}</p>}
    </div>
  );
}

/** A full-width band of earth: tiled block texture, dimmed so panels on it stay readable. */
export function Stratum({ id, swatch, dim = 0.55, children, className = "" }: { id?: string; swatch: SwatchName; dim?: number; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative isolate scroll-mt-24 ${className}`}>
      <div aria-hidden className={`tex-${swatch} absolute inset-0 -z-20`} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#0d0e10]" style={{ opacity: dim }} />
      <div className="mx-auto max-w-[1340px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">{children}</div>
    </section>
  );
}
