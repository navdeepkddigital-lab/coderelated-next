'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import { useStore, modById, recommend } from '@/lib/store';
import { TRADES, CITIES, PHONE, PHONE_HREF, EMAIL } from '@/lib/data';
import { Arrow, Bag, Search } from './icons';
import { sound } from '@/lib/sound';

function SoundBtn() {
  const [on, setOn] = useState(false);
  useEffect(() => sound.sub(setOn), []);
  return <button className={'snd' + (on ? ' on' : '')} onClick={() => sound.toggle()} aria-label={on ? 'Turn sound off' : 'Turn sound on'} data-cursor={on ? 'Mute' : 'Sound'}><span className="bars"><i /><i /><i /><i /></span><span className="mono">{on ? 'sound on' : 'sound'}</span></button>;
}

export function Smooth() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as any).webdriver) return;
    const l = new Lenis({ lerp: 0.085, smoothWheel: true });
    (window as any).__lenis = l;
    let id = 0; const raf = (t: number) => { l.raf(t); id = requestAnimationFrame(raf); }; id = requestAnimationFrame(raf);
    const onClick = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null; if (a && a.getAttribute('href')!.length > 1) { e.preventDefault(); l.scrollTo(a.getAttribute('href')!, { offset: -20, duration: 1.6 }); } };
    document.addEventListener('click', onClick);
    return () => { cancelAnimationFrame(id); l.destroy(); document.removeEventListener('click', onClick); };
  }, []);
  return null;
}

export function Progress() {
  const { scrollYProgress } = useScroll();
  const s = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div className="prog" style={{ scaleX: s }} />;
}

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null); const [lab, setLab] = useState('');
  useEffect(() => {
    const el = ref.current!; let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, id = 0;
    const d = el.querySelector('.d') as HTMLElement, r = el.querySelector('.r') as HTMLElement;
    const mv = (e: PointerEvent) => { x = e.clientX; y = e.clientY; const t = (e.target as HTMLElement).closest('[data-cursor]') as HTMLElement | null; setLab(t ? t.dataset.cursor || '' : ''); };
    const loop = () => { rx += (x - rx) * .16; ry += (y - ry) * .16; d.style.transform = `translate(${x}px,${y}px)`; r.style.transform = `translate(${rx}px,${ry}px)`; id = requestAnimationFrame(loop); };
    const sc = () => { const t = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null; setLab(t ? t.dataset.cursor || '' : ''); };
    addEventListener('pointermove', mv); addEventListener('scroll', sc, { passive: true }); loop();
    return () => { removeEventListener('pointermove', mv); removeEventListener('scroll', sc); cancelAnimationFrame(id); };
  }, []);
  return <div ref={ref} className={'cur' + (lab ? ' lab' : '')} aria-hidden><div className="d" /><div className="r">{lab}</div></div>;
}

const BOOT = [
  ['$', 'npx coderelated init --state=arizona'],
  ['✓', '14 Arizona cities loaded'],
  ['✓', '35 local trades indexed'],
  ['✓', 'Google map pack: watching'],
  ['→', 'compiling your next customer…'],
];
/* One rolling digit for the load counter. */
function Roll({ d }: { d: number }) {
  return <span className="bx-roll"><span style={{ transform: `translateY(${-d * 10}%)` }}>{'0123456789'.split('').map(c => <i key={c}>{c}</i>)}</span></span>;
}

/* Preloader: an Arizona sunrise. The sun climbs as the site loads, the 14
   cities light up along the horizon, then the screen closes like an eyelid
   onto the horizon line and opens on the page. */
export function Boot() {
  const [n, setN] = useState(0); const [pct, setPct] = useState(0); const [done, setDone] = useState(false);
  const [time, setTime] = useState('');
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' }));
    const iv = setInterval(() => setN(v => Math.min(v + 1, BOOT.length)), 380);
    const t0 = performance.now(); let id = 0;
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / 2700); const e = 1 - Math.pow(1 - p, 2.2); setPct(Math.round(e * 100)); if (p < 1) id = requestAnimationFrame(tick); else setTimeout(() => { setDone(true); document.documentElement.style.overflow = ''; }, 450); };
    id = requestAnimationFrame(tick);
    return () => { clearInterval(iv); cancelAnimationFrame(id); document.documentElement.style.overflow = ''; };
  }, []);
  const E = [0.16, 1, 0.3, 1] as const;
  const lit = Math.floor((pct / 100) * CITIES.length + .0001);
  const word = (w: string, base: number) => [...w].map((ch, k) => (
    <span className="bx-l" key={k}><motion.span initial={{ y: '110%', rotate: 8 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: .15 + (base + k) * .05, ease: E }}>{ch}</motion.span></span>
  ));
  const p3 = String(pct).padStart(3, '0');
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="bx" style={{ ['--p' as string]: pct / 100 }} initial={{ clipPath: 'inset(0% 0 0% 0)' }} exit={{ clipPath: 'inset(50% 0 50% 0)' }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}>
          <div className="bx-sky" aria-hidden />
          <div className="bx-sunbox" aria-hidden><div className="bx-sun"><i /></div></div>
          <div className="bx-ground" aria-hidden />
          <div className="bx-grain" aria-hidden />

          <div className="bx-log mono">
            <div className="bx-log-h"><i /><i /><i /><span>zsh · coderelated</span></div>
            {BOOT.slice(0, n).map((l, i) => (
              <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4, ease: E }} className={l[0] === '✓' ? 'ok' : l[0] === '$' ? 'cmd' : 'go'}>
                <span>{l[0]}</span>{l[1]}{i === n - 1 && n < BOOT.length && <em className="bx-car" />}
              </motion.p>
            ))}
          </div>
          <div className="bx-meta mono"><span><i />Phoenix, AZ</span><span>{time} MST</span><span>33.448° N · 112.074° W</span></div>

          <div className="bx-c">
            <motion.span className="bx-kick mono" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .1, ease: E }}>Local SEO &amp; web design · Arizona only</motion.span>
            <h1 className="bx-word" aria-label="Code Related"><span className="a">{word('Code', 0)}</span><span className="b">{word('Related', 4)}</span></h1>
          </div>

          <div className="bx-hz">
            <div className="bx-line"><i style={{ width: pct + '%' }} /><b style={{ left: pct + '%' }} /></div>
            <div className="bx-cities mono">
              {CITIES.map((c, i) => <span key={c} className={i < lit ? 'on' : ''}><i />{c}</span>)}
            </div>
          </div>

          <div className="bx-num" aria-label={pct + ' percent loaded'}>
            <Roll d={+p3[0]} /><Roll d={+p3[1]} /><Roll d={+p3[2]} /><small className="mono">%</small>
          </div>
          <div className="bx-foot mono">{pct < 100 ? 'Loading the Arizona map pack…' : 'Ready. Welcome in.'}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Logo() {
  return <a href="#top" className="logo" aria-label="Code Related home"><span className="b">&lt;</span>CODE<span className="s">/</span>RELATED<span className="b">&gt;</span></a>;
}

export function Nav() {
  const { cart, setCartOpen, setPalette } = useStore();
  const [lt, setLt] = useState(false);
  useEffect(() => {
    const f = () => { const els = [...document.querySelectorAll('.light')] as HTMLElement[]; setLt(els.some(e => { const r = e.getBoundingClientRect(); return r.top < 50 && r.bottom > 50; })); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [setPalette]);
  return (
    <motion.header className={'nav' + (lt ? ' lt' : '')} initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 2.6, duration: 1, ease: [0.16, 1, 0.3, 1] }}>
      <Logo />
      <nav className="tabs" aria-label="Main">
        <a href="#trades"><i />trades.tsx</a>
        <a href="#stack"><i />services.tsx</a>
        <a href="#pipeline"><i />process.yml</a>
        <a href="#pricing"><i />pricing.json</a>
        <a href="#readme"><i />README.md</a>
      </nav>
      <div className="nav-r">
        <SoundBtn />
        <button className="kbtn" onClick={() => setPalette(true)} aria-label="Search the site"><Search /><span>Search</span><kbd>⌘K</kbd></button>
        <button className="cartb" onClick={() => setCartOpen(true)} aria-label="Open your stack" data-cursor="Stack"><Bag /><span>Stack</span><b>{cart.length}</b></button>
        <a href="#checkout" className="ncta">Free audit <Arrow /></a>
      </div>
    </motion.header>
  );
}

export function Palette() {
  const { palette, setPalette, setTrade, setCity } = useStore();
  const [q, setQ] = useState(''); const [i, setI] = useState(0);
  const go = (h: string) => { setPalette(false); const l = (window as any).__lenis; setTimeout(() => l ? l.scrollTo(h, { offset: -20, duration: 1.6 }) : document.querySelector(h)?.scrollIntoView({ behavior: 'smooth' }), 60); };
  const items = [
    ...[['#trades', 'Find your trade', '01'], ['#problem', 'Why customers miss you', '02'], ['#story', 'From search to call', '03'], ['#stack', 'Build your growth stack', '04'], ['#pipeline', 'How we work', '05'], ['#arizona', 'Arizona cities', '06'], ['#pricing', 'Pricing', '07'], ['#readme', 'FAQ', '08'], ['#checkout', 'Get a free audit', '09']].map(([h, t, n]) => ({ g: 'Go to', t, n, run: () => go(h) })),
    ...TRADES.map(t => ({ g: 'Pick your trade', t: t.name, n: '⌁', run: () => { setTrade(t); go('#trades'); } })),
    ...CITIES.map(c => ({ g: 'Pick your city', t: c + ', AZ', n: '◎', run: () => { setCity(c); go('#story'); } })),
    { g: 'Contact', t: 'Call ' + PHONE, n: '☏', run: () => { location.href = PHONE_HREF; } },
    { g: 'Contact', t: 'Email ' + EMAIL, n: '@', run: () => { location.href = 'mailto:' + EMAIL; } },
  ];
  const f = items.filter(x => (x.t + ' ' + x.g).toLowerCase().includes(q.toLowerCase())).slice(0, 40);
  useEffect(() => { setI(0); }, [q]);
  useEffect(() => { if (!palette) setQ(''); }, [palette]);
  let last = '';
  return (
    <AnimatePresence>
      {palette && (
        <motion.div className="pal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPalette(false)}>
          <motion.div className="pal" initial={{ y: 20, scale: .97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, scale: .98 }} transition={{ duration: .35, ease: [0.16, 1, 0.3, 1] }} onClick={e => e.stopPropagation()}>
            <div className="pal-i"><Search /><input autoFocus placeholder="Search trades, cities, sections…" value={q} onChange={e => setQ(e.target.value)}
              onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(v => Math.min(v + 1, f.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(v => Math.max(v - 1, 0)); } if (e.key === 'Enter') f[i]?.run(); if (e.key === 'Escape') setPalette(false); }} /><kbd>ESC</kbd></div>
            <div className="pal-l">
              {f.length === 0 && <div className="empty">No match. Try “dentist”, “Mesa” or “pricing”.</div>}
              {f.map((x, k) => { const h = x.g !== last; last = x.g; return (<div key={x.g + x.t}>{h && <div className="pal-g">{x.g}</div>}<button className={'pal-it' + (k === i ? ' on' : '')} onMouseEnter={() => setI(k)} onClick={x.run}><i>{x.n}</i>{x.t}<em>↵</em></button></div>); })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer() {
  const { cartOpen, setCartOpen, cart, toggle, trade, city } = useStore();
  const r = recommend(cart);
  return (
    <AnimatePresence>
      {cartOpen && (<>
        <motion.div className="dr-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
        <motion.aside className="dr" initial={{ x: '110%' }} animate={{ x: 0 }} exit={{ x: '110%' }} transition={{ duration: .7, ease: [0.16, 1, 0.3, 1] }} aria-label="Your growth stack">
          <div className="dr-h"><div><small>{trade.short} · {city}, AZ</small><b>Your growth stack</b></div><button className="dr-x" onClick={() => setCartOpen(false)} aria-label="Close">✕</button></div>
          <div className="dr-l">
            {cart.length === 0 && <div className="empty">Your stack is empty. Add modules from “services.tsx”.</div>}
            {cart.map(id => { const m = modById(id); return (<div className="dr-it" key={id}><span className="g">{m.aisle}</span><div><b>{m.name}</b><small>{m.pkg}</small></div><button onClick={() => toggle(id)}>remove</button></div>); })}
          </div>
          <div className="dr-f">
            <div className="dr-row"><span>Modules</span><b>{cart.length}</b></div>
            <div className="dr-row"><span>Plan that fits</span><b>{r.plan}</b></div>
            <div className="dr-row"><span>Contract</span><b>None, month to month</b></div>
            <div className="dr-tot"><span>From</span><b>${r.price.toLocaleString()}<small>/mo</small></b></div>
            <a href="#checkout" className="btn pri" onClick={() => setCartOpen(false)}>Check out with a free audit<i><Arrow /></i></a>
          </div>
        </motion.aside>
      </>)}
    </AnimatePresence>
  );
}
