/** Tiny WebAudio synth: every sound is generated, nothing is downloaded. */

let ctx: AudioContext | null = null;
let muted = false;

try {
  if (typeof window !== "undefined") muted = localStorage.getItem("pq_muted") === "1";
} catch {
  /* storage blocked */
}

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, { type = "square", vol = 0.08, delay = 0, slide }: { type?: OscillatorType; vol?: number; delay?: number; slide?: number } = {}) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  unlock: () => ac(),
  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    try {
      localStorage.setItem("pq_muted", m ? "1" : "0");
    } catch {
      /* ignore */
    }
  },
  click: () => tone(520, 0.06, { slide: 200, vol: 0.06 }),
  start: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.14, { delay: i * 0.08, vol: 0.07 })),
  jump: () => tone(260, 0.16, { slide: 620, vol: 0.05 }),
  coin: () => {
    tone(988, 0.08, { vol: 0.06 });
    tone(1319, 0.22, { delay: 0.07, vol: 0.06 });
  },
  open: () => [523, 659, 784].forEach((f, i) => tone(f, 0.12, { delay: i * 0.05, type: "triangle", vol: 0.09 })),
  close: () => tone(620, 0.1, { slide: 300, type: "triangle", vol: 0.07 }),
  achieve: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, { delay: i * 0.085, vol: 0.06 })),
  levelUp: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.18, { delay: 0.5 + i * 0.07, type: "triangle", vol: 0.09 })),
  travel: () => tone(200, 0.35, { slide: 1400, type: "sine", vol: 0.08 }),
};
