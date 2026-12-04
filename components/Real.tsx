'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star } from './icons';

const CODE: Record<string, string> = {
  a: '{\n  "@type": "Plumber",\n  "areaServed": "Mesa, AZ",\n  "openingHours": "Mo-Su 00:00-23:59",\n  "aggregateRating": { "ratingValue": 4.9 },\n  "mapPack": 1,\n  "citations": 42 /* synced */\n}',
  b: '<title>Dentist in Scottsdale | Same-Week Visits</title>\n<meta name="description" content="…">\n<script type="application/ld+json">\n  { "@type": "Dentist", "priceRange": "$$" }\n</script>\n// LCP 1.1s · CLS 0.01 · INP 90ms',
  c: 'gbp.update({\n  category: "HVAC contractor",\n  services: ["AC repair", "Heat pump"],\n  posts: "weekly",\n  photos: 38,\n})\n// rank: phoenix → #1',
  d: 'reviews.stream("Chandler")\n  ★★★★★ "Best med spa in the Valley"\n  ★★★★★ "Booked online in 30s"\n→ avg 4.9 · +41 this quarter',
  e: 'calls.track({ source: "google-maps" })\n  09:14  (480) •••-2210  2m11s\n  10:02  (602) •••-8841  4m03s\n  11:37  (623) •••-1190  1m48s\n→ 31 calls this week ▲',
  f: 'cityPages.build([\n  "gilbert", "chandler",\n  "mesa", "queen-creek",\n])\n✓ 4 pages indexed',
};
const ITEMS = [
  { img: '/img/plumber.jpg', cls: 'a', tag: '<Plumber city="Mesa" />', name: 'Plumber', q: 'plumber near me', city: 'Mesa', when: '2:14 AM', story: 'A pipe bursts under the sink.' },
  { img: '/img/dentist.jpg', cls: 'b', tag: '<Dentist city="Scottsdale" />', name: 'Dentist', q: 'dentist open saturday', city: 'Scottsdale', when: 'Tue 9:00 AM', story: 'An empty chair on a Tuesday morning.' },
  { img: '/img/hvac.jpg', cls: 'c', tag: '<HVAC city="Phoenix" />', name: 'HVAC', q: 'ac repair phoenix', city: 'Phoenix', when: '3:40 PM · 114°F', story: 'The AC quits in July.' },
  { img: '/img/medspa.jpg', cls: 'd', tag: '<MedSpa city="Chandler" />', name: 'Med spa', q: 'botox near me', city: 'Chandler', when: 'Sat 11:20 AM', story: 'She books whoever has the best reviews.' },
  { img: '/img/mechanic.jpg', cls: 'e', tag: '<AutoRepair city="Tempe" />', name: 'Auto repair', q: 'auto repair tempe', city: 'Tempe', when: '7:05 AM', story: 'Check-engine light on the way to work.' },
  { img: '/img/electrician.jpg', cls: 'f', tag: '<Electrician city="Gilbert" />', name: 'Electrician', q: 'panel upgrade gilbert', city: 'Gilbert', when: '6:30 PM', story: 'A new EV, and a panel that cannot keep up.' },
];
const E = [0.16, 1, 0.3, 1] as const;

function useTyped(text: string, speed: number, key: string) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); let i = 0; const id = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(id); }, speed); return () => clearInterval(id); }, [text, speed, key]);
  return text.slice(0, n);
}

function Console({ i, go }: { i: number; go: (k: number) => void }) {
  const it = ITEMS[i];
  const q = useTyped(it.q, 45, it.cls);
  const code = useTyped(CODE[it.cls], 9, it.cls);
  const done = code.length >= CODE[it.cls].length;
  return (
    <div className="rw-con">
      <div className="rw-top mono">
        <span className="live"><i />Searching now</span>
        <AnimatePresence mode="wait"><motion.span key={it.cls} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>{it.when} · {it.city}, AZ</motion.span></AnimatePresence>
      </div>
      <div className="rw-g"><b>G</b><span>{q}<i className="tz-caret" /></span></div>
      <div className="rw-code">
        <div className="rw-ch mono"><span>x-ray · {it.tag}</span><em>{done ? '✓ shipped' : 'writing…'}</em></div>
        <pre className="mono">{code}<i className="rw-cur" /></pre>
      </div>
      <motion.div className="rw-res" key={'r' + it.cls} initial={{ opacity: 0, y: 12 }} animate={{ opacity: done ? 1 : .35, y: 0 }} transition={{ duration: .5, ease: E }}>
        <span className="rw-pin">1</span>
        <div><b>Your Business · {it.name}</b><small><em><Star /><Star /><Star /><Star /><Star /></em> 4.9 · Top 3 in {it.city}</small></div>
        <span className="rw-call">Call</span>
      </motion.div>
      <div className="rw-idx" role="tablist" aria-label="Businesses">
        {ITEMS.map((x, k) => <button key={x.cls} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => go(k)}><span className="mono">{String(k + 1).padStart(2, '0')}</span>{x.name}</button>)}
      </div>
    </div>
  );
}

function Card({ it, k, on, setRef }: { it: typeof ITEMS[number]; k: number; on: boolean; setRef: (el: HTMLElement | null) => void }) {
  const fr = useRef<HTMLDivElement>(null);
  const mv = (e: React.PointerEvent) => { const r = fr.current!.getBoundingClientRect(); fr.current!.style.setProperty('--mx', e.clientX - r.left + 'px'); fr.current!.style.setProperty('--my', e.clientY - r.top + 'px'); };
  return (
    <figure ref={setRef} data-k={k} className={'rw-card' + (on ? ' on' : '')}>
      <div className="rw-fr" ref={fr} onPointerMove={mv} onPointerLeave={() => fr.current!.style.setProperty('--mx', '-999px')} data-cursor="X-ray">
        <motion.img src={it.img} alt="" loading="lazy" initial={{ scale: 1.15 }} whileInView={{ scale: 1.02 }} viewport={{ amount: .4 }} transition={{ duration: 1.6, ease: E }} />
        <div className="rw-lens" aria-hidden><pre className="mono">{CODE[it.cls]}</pre></div>
        <span className="rw-sweep" aria-hidden />
        <span className="rw-tag mono">{it.tag}</span>
        <figcaption>
          <span className="mono">{String(k + 1).padStart(2, '0')} · {it.when} · {it.city}</span>
          <p>{it.story}</p>
        </figcaption>
      </div>
    </figure>
  );
}

export default function Real() {
  const [i, setI] = useState(0);
  const cards = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setI(Number((e.target as HTMLElement).dataset.k)); }), { rootMargin: '-45% 0px -45% 0px' });
    cards.current.forEach(c => c && io.observe(c)); return () => io.disconnect();
  }, []);
  const go = (k: number) => { const el = cards.current[k]; if (!el) return; const y = el.getBoundingClientRect().top + scrollY - innerHeight / 2 + el.offsetHeight / 2; const l = (window as any).__lenis; l ? l.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); };

  return (
    <section className="sec real rw" aria-labelledby="rl-h">
      <div className="wrap">
        <header className="rw-hd">
          <span className="kicker"><b>01.5</b> real-world.tsx · who it is for</span>
          <motion.h2 id="rl-h" className="rw-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
            {['Behind', 'every', 'search,'].map((w, k) => <span className="wm" key={k}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: k * .06, ease: E }}>{w}</motion.span></span>)}
            <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .25, ease: E }}>a real Arizona business.</motion.span></span>
          </motion.h2>
          <p className="rw-lead">Plumbers at 2 a.m. Dentists with an empty Tuesday. Med spas, mechanics and electricians who are great at the job but invisible on the map. We write the code that puts them in front of the customer who is searching right now.</p>
        </header>
        <div className="rw-g2">
          <aside className="rw-l"><Console i={i} go={go} /></aside>
          <div className="rw-r">{ITEMS.map((it, k) => <Card key={it.cls} it={it} k={k} on={k === i} setRef={el => { cards.current[k] = el; }} />)}</div>
        </div>
        <p className="rl-note mono">Photos show the kinds of trades we work with. Search phrases and times are examples. Hover a photo to x-ray the code behind it.</p>
      </div>
    </section>
  );
}
