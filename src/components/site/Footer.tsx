import { profile } from "@/content/portfolio";

export function Footer() {
  return (
    <footer className="relative isolate border-t-4 border-[#0d0e10]">
      <div aria-hidden className="tex-bedrock absolute inset-0 -z-10 ![background-size:48px_48px]" />
      <div className="mx-auto flex max-w-[1340px] flex-wrap items-center justify-between gap-6 px-5 py-10 sm:px-8 lg:px-12">
        <p className="font-pixel text-xl text-cream">{profile.name}</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-6 font-pixel text-lg text-dust">
          <a href="#top" className="hover:text-gold">Back to the surface ↑</a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-gold">GitHub</a>
          <a href={`mailto:${profile.email}`} className="hover:text-gold">Email</a>
        </nav>
        <p className="w-full font-label text-[11px] text-dust">
          © {new Date().getFullYear()} {profile.name} · Every block generated in code with Next.js and Three.js
        </p>
      </div>
    </footer>
  );
}
