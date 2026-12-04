// Tiny generated sound system (no audio files). Off by default; user turns it on from the nav.
let ctx: AudioContext | null = null; let on = false; let last = 0;
const listeners = new Set<(v: boolean) => void>();
export const sound = {
  get on() { return on; },
  toggle() { on = !on; if (on && !ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); ctx?.resume(); listeners.forEach(f => f(on)); if (on) this.tick(); },
  sub(f: (v: boolean) => void) { listeners.add(f); return () => { listeners.delete(f); }; },
  blip(freq: number, dur: number, type: OscillatorType, vol: number) {
    if (!on || !ctx) return; const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .6, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  },
  key() {
    if (!on || !ctx) return; const t = ctx.currentTime; const n = Math.floor(ctx.sampleRate * .03);
    const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = .45; s.connect(f).connect(g).connect(ctx.destination); s.start(t);
    this.blip(150 + Math.random() * 40, .05, 'sine', .08);
  },
  tick() { const n = performance.now(); if (n - last < 60) return; last = n; this.blip(1400, .04, 'sine', .035); },
  ring() { if (!on || !ctx) return; [0, .22, .9, 1.12].forEach(o => setTimeout(() => { this.blip(880, .18, 'sine', .07); this.blip(1320, .18, 'sine', .04); }, o * 1000)); },
};
