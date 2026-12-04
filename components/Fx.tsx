'use client';
import { useEffect, useRef, useState } from 'react';

/* Fluid ribbon that follows the cursor (canvas, additive glow). */
export function FluidTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current!; const x = cv.getContext('2d')!; let W = 0, H = 0;
    const rs = () => { const d = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; rs(); addEventListener('resize', rs);
    const N = 34; const pts = Array.from({ length: N }, () => ({ x: W / 2, y: H / 2 }));
    let mx = W / 2, my = H / 2, alive = 0, id = 0;
    const mv = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; alive = 1; }; addEventListener('pointermove', mv);
    const loop = () => {
      id = requestAnimationFrame(loop); x.clearRect(0, 0, W, H); alive *= .985; if (alive < .02) return;
      pts[0].x += (mx - pts[0].x) * .45; pts[0].y += (my - pts[0].y) * .45;
      for (let i = 1; i < N; i++) { pts[i].x += (pts[i - 1].x - pts[i].x) * .42; pts[i].y += (pts[i - 1].y - pts[i].y) * .42; }
      x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
      for (let i = 1; i < N; i++) {
        const k = 1 - i / N; x.strokeStyle = `rgba(233,${118 + i * 2},58,${k * .55 * alive})`; x.lineWidth = 2 + k * 22;
        x.beginPath(); x.moveTo(pts[i - 1].x, pts[i - 1].y); x.lineTo(pts[i].x, pts[i].y); x.stroke();
      }
    };
    loop();
    return () => { cancelAnimationFrame(id); removeEventListener('resize', rs); removeEventListener('pointermove', mv); };
  }, []);
  return <canvas ref={ref} className="fluid" aria-hidden />;
}

/* VS Code style minimap: every section as a block, live viewport window, click to jump. */
const MAP: [string, string][] = [['#top', 'desk.tsx'], ['#road', 'hero.tsx'], ['#trades', 'trades.tsx'], ['.real', 'real-world.tsx'], ['#problem', 'map-pack.diff'], ['#story', 'story.tsx'], ['#stack', 'services.tsx'], ['#pipeline', 'process.yml'], ['.cine', 'arizona.mp4'], ['#arizona', 'arizona.graph'], ['#pricing', 'pricing.json'], ['#readme', 'README.md'], ['#checkout', 'checkout.ts']];
export function Minimap() {
  const [secs, setSecs] = useState<{ n: string; s: string; top: number; h: number; dark: boolean }[]>([]);
  const [vp, setVp] = useState({ t: 0, h: 0 }); const [cur, setCur] = useState(0); const [show, setShow] = useState(false);
  useEffect(() => {
    const measure = () => {
      const H = document.documentElement.scrollHeight;
      setSecs(MAP.map(([s, n]) => { const e = document.querySelector(s) as HTMLElement | null; if (!e) return null; const r = e.getBoundingClientRect(); return { n, s, top: (r.top + scrollY) / H, h: r.height / H, dark: !e.classList.contains('light') }; }).filter(Boolean) as any);
    };
    const sc = () => {
      const H = document.documentElement.scrollHeight; setVp({ t: scrollY / H, h: innerHeight / H }); { const top = document.getElementById('top'); setShow(scrollY > (top ? top.offsetHeight - innerHeight * .5 : innerHeight * .6)); }
      const mid = scrollY + innerHeight / 2; let c = 0; MAP.forEach(([s], i) => { const e = document.querySelector(s) as HTMLElement | null; if (e && e.getBoundingClientRect().top + scrollY <= mid) c = i; }); setCur(c);
    };
    const t = setTimeout(measure, 1500); measure(); sc(); addEventListener('scroll', sc, { passive: true }); addEventListener('resize', measure);
    const iv = setInterval(measure, 4000);
    return () => { clearTimeout(t); clearInterval(iv); removeEventListener('scroll', sc); removeEventListener('resize', measure); };
  }, []);
  const go = (s: string) => { const l = (window as any).__lenis; l ? l.scrollTo(s, { duration: 1.6 }) : document.querySelector(s)?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <aside className={'mm' + (show ? ' on' : '')} aria-label="Page minimap">
      <div className="mm-h mono"><span>{MAP[cur]?.[1]}</span><em>{String(cur + 1).padStart(2, '0')}/{MAP.length}</em></div>
      <div className="mm-b">
        {secs.map((x, i) => (
          <button key={x.s} className={'mm-s' + (x.dark ? ' d' : ' l') + (i === cur ? ' on' : '')} style={{ top: x.top * 100 + '%', height: Math.max(x.h * 100, 1.4) + '%' }} onClick={() => go(x.s)} aria-label={'Go to ' + x.n}>
            {Array.from({ length: Math.max(2, Math.min(9, Math.round(x.h * 60))) }).map((_, k) => <i key={k} style={{ width: 30 + ((k * 37 + i * 13) % 60) + '%', marginLeft: (k % 3) * 6 + '%' }} />)}
            <span className="mono">{x.n}</span>
          </button>
        ))}
        <div className="mm-vp" style={{ top: vp.t * 100 + '%', height: vp.h * 100 + '%' }} />
      </div>
    </aside>
  );
}

/* Curtain reveal for light sections + magnetic footer letters. */
export function Curtains() {
  useEffect(() => {
    const els = [...document.querySelectorAll('.light')] as HTMLElement[];
    const sc = () => els.forEach(e => { const r = e.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .9))); const i = (1 - p) * 7; e.style.clipPath = `inset(0 ${i}% 0 ${i}% round ${40 + (1 - p) * 60}px ${40 + (1 - p) * 60}px 0 0)`; });
    sc(); addEventListener('scroll', sc, { passive: true });
    const big = document.querySelector('.ft-big') as HTMLElement | null; let spans: HTMLElement[] = [];
    if (big && !big.dataset.split) {
      big.dataset.split = '1';
      big.querySelectorAll(':scope > span').forEach(sp => { if (sp.classList.contains('b')) { spans.push(sp as HTMLElement); return; } const txt = sp.textContent || ''; sp.textContent = ''; [...txt].forEach(ch => { const c = document.createElement('span'); c.className = 'ml'; c.textContent = ch; sp.appendChild(c); spans.push(c); }); });
    }
    const mv = (e: PointerEvent) => spans.forEach(s => { const r = s.getBoundingClientRect(); const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY; const d = Math.hypot(dx, dy); const f = Math.max(0, 1 - d / 260); s.style.transform = `translate(${dx / (d || 1) * f * 40}px, ${dy / (d || 1) * f * 40}px) rotate(${dx * f * .05}deg)`; s.style.color = f > .3 ? '#E9763A' : ''; });
    big?.parentElement?.addEventListener('pointermove', mv);
    big?.parentElement?.addEventListener('pointerleave', () => spans.forEach(s => { s.style.transform = ''; s.style.color = ''; }));
    return () => { removeEventListener('scroll', sc); big?.parentElement?.removeEventListener('pointermove', mv); };
  }, []);
  return null;
}

/* Scroll-scrubbed text fill: every section lead paragraph lights up word by word as it crosses the viewport. */
export function ScrollFill() {
  useEffect(() => {
    let words: HTMLElement[][] = []; let els: HTMLElement[] = [];
    const split = () => {
      els = [...document.querySelectorAll('.sec-hd .lead')] as HTMLElement[];
      words = els.map(el => {
        if (!el.dataset.fill) { el.dataset.fill = '1'; el.innerHTML = el.textContent!.split(/(\s+)/).map(w => /\s+/.test(w) ? w : `<span class="fw">${w}</span>`).join(''); }
        return [...el.querySelectorAll('.fw')] as HTMLElement[];
      });
    };
    const sc = () => els.forEach((el, i) => {
      const r = el.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .45)));
      const n = words[i].length; words[i].forEach((w, k) => { const on = p * n > k; if (on !== w.classList.contains('on')) w.classList.toggle('on', on); });
    });
    const t = setTimeout(() => { split(); sc(); }, 600);
    addEventListener('scroll', sc, { passive: true });
    return () => { clearTimeout(t); removeEventListener('scroll', sc); };
  }, []);
  return null;
}
