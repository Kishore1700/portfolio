"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, FileText, Github, Mail, MapPin, Trophy, X } from "lucide-react";
import { certifications, education, internship, layers, profile, projects, skillGroups } from "@/content/portfolio";
import type { SwatchName } from "@/content/pixels";
import { Cube } from "@/components/site/Cube";
import { closeZone, levelOf, openZone, useGame } from "./store";
import { ZONES, zoneById, type ZoneId } from "./world";

const tag = "border-2 border-[#0d0e10] bg-panel-2 px-2 py-0.5 font-label text-[10px] text-cream";

function Stat({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-panel-edge py-2.5 last:border-0">
      <dt className="font-label text-[10px] uppercase text-dust">{k}</dt>
      <dd className="text-right font-medium text-cream">{v}</dd>
    </div>
  );
}

function About() {
  const xp = useGame((s) => s.xp);
  return (
    <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex flex-col items-center gap-4 border-[3px] border-[#0d0e10] bg-gradient-to-b from-[#5FB7F2] to-[#CDEEFF] p-5">
        <Avatar size={120} />
        <div className="text-center">
          <p className="font-pixel text-2xl font-bold text-sky-ink">{profile.name}</p>
          <p className="font-label text-[10px] text-sky-ink">LV {levelOf(xp)} · {profile.role}</p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="font-label text-[11px] text-gold">Bio</p>
        <p className="mt-2 text-lg leading-relaxed text-cream">{profile.intro}</p>
        <dl className="mt-5">
          <Stat k="Class" v={profile.role} />
          <Stat k="Guild" v="Sona College of Technology · MCA" />
          <Stat k="Home base" v={<span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden />{profile.location}</span>} />
          <Stat k="Status" v={<span className="inline-flex items-center gap-2 text-moss-light"><span className="h-2.5 w-2.5 animate-pulse bg-moss-light" />Open to full-time roles</span>} />
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={profile.resume} className="px-btn" target="_blank" rel="noreferrer"><FileText size={18} aria-hidden />Résumé</a>
          <a href={profile.github} className="px-btn px-btn-dark" target="_blank" rel="noreferrer"><Github size={18} aria-hidden />GitHub</a>
        </div>
      </div>
    </div>
  );
}

const bagSwatch: SwatchName[] = ["goldblock", "crystal", "stone", "obsidian", "ember", "plank"];

function Skills() {
  const [hover, setHover] = useState<string | null>(null);
  const total = skillGroups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div>
      <p className="font-label text-[11px] text-dust">
        {total} items across {skillGroups.length} bags {hover && <span className="text-gold">· {hover}</span>}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {skillGroups.map((g, gi) => (
          <section key={g.title} className="border-[3px] border-[#0d0e10] bg-[#16171b] p-3">
            <h3 className="mb-3 flex items-center gap-2 font-pixel text-lg text-cream">
              <Cube swatch={bagSwatch[gi]} size={18} />
              {g.title}
            </h3>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-3">
              {g.items.map((it) => (
                <li
                  key={it}
                  onMouseEnter={() => setHover(it)}
                  onMouseLeave={() => setHover(null)}
                  className="group flex aspect-square flex-col items-center justify-center gap-1.5 border-[3px] border-[#0d0e10] bg-panel-2 p-1 text-center shadow-[inset_3px_3px_0_rgba(255,255,255,0.06),inset_-3px_-3px_0_rgba(0,0,0,0.35)] transition-colors hover:border-gold hover:bg-[#33363f]"
                >
                  <span className="font-pixel text-xl font-bold leading-none text-gold transition-transform group-hover:-translate-y-0.5">{it.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}</span>
                  <span className="text-[11px] leading-tight text-dust group-hover:text-cream">{it}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

const questColors = ["#B48CFF", "#4FD1C5", "#F2C94C", "#FF8A3D"];

function Projects() {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {projects.map((p, i) => (
        <li key={p.title} className="relative flex flex-col border-[3px] border-[#0d0e10] bg-[#16171b] p-5" style={{ boxShadow: `inset 0 4px 0 ${questColors[i]}` }}>
          <span className="absolute right-3 top-4 rotate-6 border-2 border-moss-light px-1.5 py-0.5 font-label text-[9px] text-moss-light">Completed</span>
          <p className="font-label text-[10px]" style={{ color: questColors[i] }}>Quest {i + 1} · {p.tier}</p>
          <h3 className="mt-2 font-pixel text-2xl font-bold text-cream">{p.title}</h3>
          <p className="text-sm text-dust">{p.subtitle}</p>
          <p className="mt-3 flex-1 leading-relaxed text-cream/90">{p.desc}</p>
          <p className="mt-4 font-label text-[10px] text-dust">Loot</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {p.tags.map((t) => <li key={t} className={tag}>{t}</li>)}
          </ul>
          <a href={p.link} target="_blank" rel="noreferrer" className="px-btn px-btn-dark mt-5 self-start !min-h-[40px] !text-base">
            View the code <ArrowUpRight size={16} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

const strata: SwatchName[] = ["bedrock", "deep", "stone", "crystal", "goldblock", "soil", "moss"];

function Arch() {
  const [on, setOn] = useState(0);
  const l = layers[on];
  return (
    <div>
      <p className="text-dust">My flagship procurement platform, built as seven layers. Pick a floor of the tower.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-[230px_minmax(0,1fr)]">
        <div role="group" aria-label="Platform layers" className="flex flex-col-reverse gap-1.5">
          {layers.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={i === on}
              onClick={() => setOn(i)}
              className={`flex min-h-[42px] items-center gap-2.5 border-[3px] px-2.5 text-left font-pixel transition-all ${i === on ? "translate-x-2 border-gem bg-panel-2 text-gem" : "border-[#0d0e10] bg-[#16171b] text-cream hover:bg-panel-2"}`}
            >
              <Cube swatch={strata[i]} size={18} />
              <span className="font-label text-[10px] text-dust">{x.id}</span>
              {x.name}
            </button>
          ))}
        </div>
        <div key={l.id} className="border-[3px] border-[#0d0e10] bg-[#16171b] p-5" aria-live="polite">
          <p className="font-label text-[10px] text-gem">Floor {on + 1} of 7 · unlocked</p>
          <h3 className="mt-2 font-pixel text-2xl leading-snug text-cream">{l.title}</h3>
          <p className="mt-3 leading-relaxed text-dust">{l.desc}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">{l.tags.map((t) => <li key={t} className={tag}>{t}</li>)}</ul>
          <div className="mt-6 flex items-center gap-2">
            {layers.map((x, i) => (
              <span key={x.id} className={`h-2.5 flex-1 ${i <= on ? "bg-gem" : "bg-panel-edge"}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Journey() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section>
        <h3 className="font-label text-[11px] text-[#E98BB5]">Main story · Education</h3>
        <ol className="relative mt-3 border-l-[3px] border-dashed border-panel-edge pl-5">
          {education.map((e, i) => (
            <li key={e.degree} className="relative pb-5 last:pb-0">
              <span className="absolute -left-[29px] top-1 grid h-4 w-4 place-items-center border-[3px] border-[#0d0e10]" style={{ background: i === 0 ? "#E98BB5" : "#454953" }} />
              <p className="font-label text-[10px] text-dust">Chapter {education.length - i} · {e.period}</p>
              <p className="mt-1 font-semibold text-cream">{e.degree}</p>
              <p className="text-sm text-dust">{e.place}</p>
              <p className="mt-1 inline-block border-2 border-gold/60 px-1.5 font-label text-[10px] text-gold">{e.score}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="border-[3px] border-[#0d0e10] bg-[#16171b] p-5">
        <h3 className="font-label text-[11px] text-gem">Side quest · Internship</h3>
        <p className="mt-2 font-pixel text-2xl text-cream">{internship.company}</p>
        <p className="text-sm text-dust">{internship.role}</p>
        <ul className="mt-4 space-y-3">
          {internship.points.map((pt) => (
            <li key={pt} className="flex gap-3 leading-relaxed text-cream/90">
              <Check size={18} className="mt-0.5 shrink-0 text-moss-light" aria-hidden />
              {pt}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Certs() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {certifications.map((c, i) => (
        <li key={c.title} className="flex items-center gap-4 border-[3px] border-[#0d0e10] bg-[#16171b] p-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center border-[3px] border-[#0d0e10] bg-gradient-to-br from-[#F7D66B] to-[#B8902A] text-[#3a2a05] shadow-[inset_3px_3px_0_rgba(255,255,255,0.4)]">
            <Trophy size={26} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="font-label text-[10px] text-gold">Achievement {i + 1} · Unlocked</p>
            <p className="mt-1 font-semibold leading-snug text-cream">{c.title}</p>
            <p className="text-sm text-dust">{c.issuer}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Fill in your name, email and message to send the signal.");
      return;
    }
    setError(null);
    const subject = encodeURIComponent(`Portfolio enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };
  const field = "mt-1.5 block w-full border-[3px] border-[#0d0e10] bg-panel-2 px-3 py-2.5 text-base text-cream focus:border-moss-light focus:outline-none";
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-3">
        <button type="button" onClick={copy} className="flex flex-col gap-3 border-[3px] border-[#0d0e10] bg-gold p-4 text-left text-bedrock shadow-[inset_3px_3px_0_rgba(255,255,255,0.4),0_4px_0_#0d0e10] active:translate-y-1 active:shadow-none">
          <span className="flex items-center justify-between font-label text-[10px]">
            {copied ? "Copied to clipboard" : "Copy my email"}
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          </span>
          <span className="break-all font-pixel text-lg font-bold">{profile.email}</span>
        </button>
        <div className="grid grid-cols-2 gap-3">
          <a href={profile.github} target="_blank" rel="noreferrer" className="px-btn px-btn-dark"><Github size={18} aria-hidden />GitHub</a>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="px-btn px-btn-dark"><FileText size={18} aria-hidden />Résumé</a>
        </div>
        <p className="text-sm text-dust">Open to full-time roles and internships in full-stack, backend and creative engineering.</p>
      </div>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3 border-[3px] border-[#0d0e10] bg-[#16171b] p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-cream">Your name<input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
          <label className="text-sm text-cream">Your email<input type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
        </div>
        <label className="text-sm text-cream">Message<textarea rows={4} className={`${field} resize-y`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        {error && <p role="alert" className="border-[3px] border-ember bg-ember/10 px-3 py-2 text-sm text-[#FFC9A6]">{error}</p>}
        <button type="submit" className="px-btn px-btn-moss self-start"><Mail size={18} aria-hidden />Send the signal</button>
        <p className="text-xs text-dust">Opens as a draft in your own email app.</p>
      </form>
    </div>
  );
}

const bodies: Record<ZoneId, () => React.ReactElement> = { about: About, skills: Skills, projects: Projects, arch: Arch, journey: Journey, certs: Certs, contact: Contact };

export function Avatar({ size = 48 }: { size?: number }) {
  // 8×8 pixel portrait of the player character
  const px = [
    "HHHHHHHH",
    "HHHHHHHH",
    "HSSSSSSH",
    "SSESSESS",
    "SSSSSSSS",
    "SSSMMSSS",
    "TTTTTTTT",
    "TTTGTTTT",
  ];
  const col: Record<string, string> = { H: "#2A1E16", S: "#E0AC7E", E: "#14263A", M: "#9C5A3C", T: "#FF7A2F", G: "#F2C94C" };
  return (
    <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden className="border-[3px] border-[#0d0e10] bg-[#CDEEFF]">
      {px.flatMap((row, y) => row.split("").map((c, x) => <rect key={`${x}${y}`} x={x} y={y} width={1} height={1} fill={col[c]} />))}
    </svg>
  );
}

export function ZonePanel() {
  const open = useGame((s) => s.open);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
      bodyRef.current?.scrollTo(0, 0);
    }
  }, [open]);
  if (!open) return null;
  const z = zoneById[open];
  const idx = ZONES.findIndex((x) => x.id === open);
  const Body = bodies[open];
  const prev = ZONES[(idx + ZONES.length - 1) % ZONES.length];
  const next = ZONES[(idx + 1) % ZONES.length];
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#0b0c0f]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={closeZone}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="zone-title"
        onClick={(e) => e.stopPropagation()}
        className="pq-pop flex max-h-[92svh] w-full max-w-4xl flex-col border-4 border-[#0d0e10] bg-panel shadow-[0_10px_0_#0d0e10,0_30px_80px_rgba(0,0,0,0.6)] sm:max-h-[86svh]"
      >
        <header className="flex items-center gap-3 border-b-4 border-[#0d0e10] px-4 py-3 sm:px-6" style={{ background: `linear-gradient(90deg, ${z.color}33, transparent 70%)` }}>
          <Cube swatch={z.swatch} size={30} spin />
          <div className="min-w-0 flex-1">
            <p className="font-label text-[10px]" style={{ color: z.color }}>Zone {idx + 1} of {ZONES.length} · {z.kind}</p>
            <h2 id="zone-title" className="truncate font-pixel text-2xl font-bold text-cream sm:text-3xl">{z.name}</h2>
          </div>
          <button ref={closeRef} type="button" onClick={closeZone} className="flex min-h-[44px] items-center gap-2 border-[3px] border-[#0d0e10] bg-panel-2 px-3 font-label text-[10px] text-cream hover:bg-[#3a3d46]" aria-label="Close panel">
            <span className="hidden sm:inline">Esc</span>
            <X size={18} aria-hidden />
          </button>
        </header>
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          <Body />
        </div>
        <footer className="flex items-center justify-between gap-2 border-t-4 border-[#0d0e10] bg-[#16171b] px-3 py-2.5 sm:px-6">
          <button type="button" onClick={() => openZone(prev.id)} className="flex min-h-[40px] items-center gap-1 px-2 font-pixel text-cream hover:text-gold">
            <ChevronLeft size={18} aria-hidden /> <span className="max-w-[9rem] truncate">{prev.name}</span>
          </button>
          <button type="button" onClick={() => openZone(next.id)} className="flex min-h-[40px] items-center gap-1 px-2 font-pixel text-cream hover:text-gold">
            <span className="max-w-[9rem] truncate">{next.name}</span> <ChevronRight size={18} aria-hidden />
          </button>
        </footer>
      </div>
    </div>
  );
}
