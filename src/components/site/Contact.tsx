"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, FileText, Github } from "lucide-react";
import { profile } from "@/content/portfolio";
import { Cube } from "./Cube";
import { SectionHead, Stratum } from "./SectionHead";

export function Contact() {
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

  // No backend: compose the message in the visitor's own email app.
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email and message.");
      return;
    }
    setError(null);
    const subject = encodeURIComponent(`Portfolio enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const field = "mt-2 block w-full border-[3px] border-[#0d0e10] bg-panel-2 px-4 py-3 text-base text-cream transition-colors focus:border-gold focus:outline-none";

  return (
    <Stratum id="contact" swatch="bedrock" dim={0.25}>
      <SectionHead layer="Bedrock" depth="-120 m" swatch="bedrock" title="You dug all the way down. Let’s build something." />

      <div className="mt-12 grid grid-cols-1 gap-6 md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="reveal flex flex-col gap-5">
          <button type="button" onClick={copy} className="px-panel group flex flex-col gap-6 !bg-gold p-6 text-left text-bedrock sm:p-8">
            <span className="flex items-center justify-between font-label text-xs">
              {copied ? "Copied to clipboard" : "Copy my email"}
              {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
            </span>
            <span className="break-all font-pixel text-xl font-bold sm:text-2xl">{profile.email}</span>
          </button>
          <div className="grid grid-cols-2 gap-5">
            <a href={profile.github} target="_blank" rel="noreferrer" className="px-panel group flex min-h-[120px] flex-col justify-between p-5 text-cream hover:!bg-panel-2">
              <Github size={22} aria-hidden />
              <span className="flex items-center justify-between font-pixel text-xl">
                GitHub <ArrowUpRight size={18} aria-hidden />
              </span>
            </a>
            <a href={profile.resume} className="px-panel group flex min-h-[120px] flex-col justify-between p-5 text-cream hover:!bg-panel-2">
              <FileText size={22} aria-hidden />
              <span className="flex items-center justify-between font-pixel text-xl">
                Résumé <ArrowUpRight size={18} aria-hidden />
              </span>
            </a>
          </div>
          <div className="px-panel hidden items-center gap-4 p-5 sm:flex">
            <Cube swatch="gem" size={40} spin />
            <p className="text-sm text-dust">Open to full-time roles and internships in full-stack, backend and creative engineering.</p>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="px-panel reveal flex flex-col gap-5 p-6 sm:p-8">
          <p className="font-pixel text-2xl text-cream">Send a message</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-cream">
              Your name
              <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" required />
            </label>
            <label className="text-sm font-medium text-cream">
              Your email
              <input type="email" inputMode="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
            </label>
          </div>
          <label className="text-sm font-medium text-cream">
            Message
            <textarea rows={5} className={`${field} resize-y`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </label>
          {error && (
            <p role="alert" className="border-[3px] border-ember bg-ember/10 px-4 py-3 text-sm text-[#FFC9A6]">
              {error}
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-dust">Opens as a draft in your own email app.</p>
            <button type="submit" className="px-btn px-btn-moss">
              Write the email <ArrowUpRight size={18} aria-hidden />
            </button>
          </div>
        </form>
      </div>
    </Stratum>
  );
}
