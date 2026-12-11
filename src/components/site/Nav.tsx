"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { profile } from "@/content/portfolio";
import { Cube } from "./Cube";

const links = [
  { href: "#about", label: "About", swatch: "soil" },
  { href: "#architecture", label: "Architecture", swatch: "stone" },
  { href: "#work", label: "Work", swatch: "gold" },
  { href: "#journey", label: "Journey", swatch: "gem" },
  { href: "#contact", label: "Contact", swatch: "bedrock" },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), {
      rootMargin: "-45% 0px -50% 0px",
    });
    links.forEach((l) => {
      const el = document.getElementById(l.href.slice(1));
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
        <div className="px-panel mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 !bg-panel/90 pl-4 pr-2 backdrop-blur">
          <a href="#top" className="flex items-center gap-3 font-pixel text-xl font-bold tracking-wide text-cream">
            <Cube swatch="moss" size={22} />
            {profile.short.toUpperCase()}
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const on = current === l.href.slice(1);
              return (
                <a
                  key={l.href}
                  href={l.href}
                  aria-current={on ? "true" : undefined}
                  className={`px-3 py-2 font-pixel text-lg transition-colors ${on ? "bg-panel-2 text-gold" : "text-dust hover:text-cream"}`}
                >
                  {l.label}
                </a>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <a href="/" className="px-btn px-btn-moss !min-h-[40px] !text-base">
              ▶ Play
            </a>
            <a href={profile.resume} className="px-btn hidden !min-h-[40px] !text-base sm:inline-flex">
              Résumé
            </a>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center bg-panel-2 text-cream lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-bedrock/95 px-5 pb-10 pt-28 backdrop-blur lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="px-panel flex items-center gap-4 px-5 py-4 font-pixel text-3xl text-cream">
                <Cube swatch={l.swatch} size={30} />
                {l.label}
              </a>
            ))}
          </nav>
          <a href={profile.resume} className="px-btn mt-8 w-full !text-xl">
            Download résumé
          </a>
        </div>
      )}
    </>
  );
}
