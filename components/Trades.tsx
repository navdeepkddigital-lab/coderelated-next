'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useVelocity, useTransform } from 'framer-motion';
import { AISLES, TRADES, CITIES, Trade } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Arrow, Check, Search } from './icons';

function symbols(list: Trade[]) {
  const used = new Set<string>(); const m: Record<string, string> = {};
  list.forEach(t => {
    const w = t.name.replace(/[^A-Za-z ]/g, '');
    const cands = [w.slice(0, 2), w[0] + (w.split(' ')[1] || 'x')[0], ...w.slice(1).split('').filter(c => /[a-z]/.test(c)).map(c => w[0] + c)];
    const s = cands.map(c => c[0].toUpperCase() + c.slice(1).toLowerCase()).find(c => !used.has(c)) || w.slice(0, 2);
    used.add(s); m[t.id] = s;
  });
  return m;
}
const PH: Record<string, string> = { hvac: 'hvac', plumb: 'plumber', remodel: 'plumber-hands', restore: 'plumber-hands', kitchen: 'plumber-hands', floor: 'plumber-hands', elec: 'electrician', security: 'electrician', garage: 'mechanic', dent: 'dentist', medspa: 'medspa', plastic: 'medspa', derm: 'medspa', auto: 'mechanic' };
const photoFor = (t: Trade) => '/img/' + (PH[t.id] || ({ home: 'hvac', med: 'dentist-2', legal: 'night-office', local: 'mechanic' } as Record<string, string>)[t.aisle]) + '.jpg';
const E = [0.16, 1, 0.3, 1] as const;

/* Types the query into the fake Google bar each time the trade or city changes. */
function TypeQ({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= text.length) clearInterval(id); }, 38); return () => clearInterval(id); }, [text]);
  return <>{text.slice(0, n)}<i className="tz-caret" /></>;
}

export default function Trades() {
  const { trade, setTrade, picked, city, setCity } = useStore();
  const [aisle, setAisle] = useState('all'); const [q, setQ] = useState('');
  const sym = useMemo(() => symbols(TRADES), []);
  const shown = (t: Trade) => (aisle === 'all' || t.aisle === aisle) && (!q || t.name.toLowerCase().includes(q.toLowerCase()));
  const ai = AISLES.find(a => a.id === trade.aisle)!;
  const count = TRADES.filter(shown).length;

  // cursor-follow photo preview, tilted by horizontal velocity
  const list = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 28 }), sy = useSpring(my, { stiffness: 260, damping: 28 });
  const vx = useVelocity(sx); const rot = useSpring(useTransform(vx, [-2000, 2000], [-14, 14]), { stiffness: 200, damping: 20 });
  const [hov, setHov] = useState<Trade | null>(null);
  const onMove = (e: React.PointerEvent) => { const b = list.current!.getBoundingClientRect(); mx.set(e.clientX - b.left); my.set(e.clientY - b.top); };
  const idx = TRADES.indexOf(trade);

  return (
    <section className="sec light trades tz" id="trades" aria-labelledby="tr-h">
      <div className="wrap">
        <header className="tz-hd">
          <span className="kicker"><b>01</b> trades.tsx · who we help</span>
          <motion.h2 id="tr-h" className="tz-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
            {['The', 'Arizona', 'trade', 'store.'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
            <span className="wm ser-l"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .3, ease: E }}>Pick yours. The page rebuilds.</motion.span></span>
          </motion.h2>
          <p className="tz-lead">We work with 35 kinds of local Arizona businesses. Pick yours and every example on this page, from the Google search to the phone call, switches to your trade.</p>
        </header>

        <div className="tz-g">
          {/* ---------- index ---------- */}
          <div className="tz-l">
            <div className="tz-bar">
              <div className="tz-tabs" role="tablist">
                {[{ id: 'all', name: 'All', n: 35 }, ...AISLES.map(a => ({ id: a.id, name: a.name, n: TRADES.filter(t => t.aisle === a.id).length }))].map(a => (
                  <button key={a.id} role="tab" aria-selected={aisle === a.id} className={aisle === a.id ? 'on' : ''} onClick={() => setAisle(a.id)}>
                    {aisle === a.id && <motion.i layoutId="tz-tab" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span>{a.name}<em>{a.n}</em></span>
                  </button>
                ))}
              </div>
              <label className="tz-q"><Search /><input placeholder="Find your trade" value={q} onChange={e => setQ(e.target.value)} /><em className="mono">{count}/35</em></label>
            </div>

            <div className={'tz-list' + (AISLES.filter(a => TRADES.some(t => t.aisle === a.id && shown(t))).length === 1 ? ' one' : '')} ref={list} onPointerMove={onMove} onPointerLeave={() => setHov(null)}>
              {AISLES.filter(a => TRADES.some(t => t.aisle === a.id && shown(t))).map(a => (
                <motion.div layout key={a.id} className={'tz-aisle ' + a.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5, ease: E }}>
                  <div className="tz-ah mono"><i className={'dot ' + a.id} />{a.code} · {a.name}<em>{a.note}</em></div>
                  {TRADES.map((t, i) => t.aisle !== a.id || !shown(t) ? null : (
                    <motion.button layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4, ease: E }} key={t.id} className={'tz-row' + (t.id === trade.id && picked ? ' sel' : '') + (shown(t) ? '' : ' off')} onClick={() => setTrade(t)} onPointerEnter={() => setHov(t)} data-cursor="Select" aria-pressed={t.id === trade.id && picked}>
                      <span className="no mono">{String(i + 1).padStart(2, '0')}</span>
                      <span className="nm">{t.name}</span>
                      <span className="qy mono">“{t.query} near me” <Arrow /></span>
                      {t.id === trade.id && picked && <motion.span layoutId="tz-ck" className="ck"><Check /></motion.span>}
                    </motion.button>
                  ))}
                </motion.div>
              ))}
              {count === 0 && <p className="tz-none mono">No trade matches “{q}”. Tell us yours below and we will build it.</p>}
              <a href="#checkout" className="tz-row more"><span className="no mono">+</span><span className="nm">Not listed? Tell us yours</span><span className="qy mono">free audit <Arrow /></span></a>

              <motion.div className="tz-float" aria-hidden style={{ x: sx, y: sy, rotate: rot }} animate={{ scale: hov ? 1 : 0, opacity: hov ? 1 : 0 }} transition={{ duration: .35, ease: E }}>
                <AnimatePresence mode="popLayout">
                  {hov && <motion.div key={hov.id} className="tz-fi" style={{ backgroundImage: `url(${photoFor(hov)})` }} initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45, ease: E }}><span className="mono">{sym[hov.id]} · {hov.tag}</span></motion.div>}
                </AnimatePresence>
              </motion.div>
            </div>
            <p className="tz-note mono">{picked ? `✓ ${trade.name} selected. The rest of this page now shows your kind of business.` : '○ No trade picked yet, so examples rotate through different trades.'}</p>
          </div>

          {/* ---------- spec card ---------- */}
          <aside className="tz-r">
            <div className="tz-card" data-tilt>
              <div className="tz-ph">
                <AnimatePresence mode="popLayout">
                  <motion.div key={trade.id} className="tz-img" style={{ backgroundImage: `url(${photoFor(trade)})` }} initial={{ opacity: 0, scale: 1.12, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1.02, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: .9, ease: E }} />
                </AnimatePresence>
                <div className="tz-g-bar"><b className="g">G</b><span><TypeQ text={`${trade.query} near me`} /></span><em className="mono">{city}, AZ</em></div>
                <span className="tz-idx mono">No. {String(idx + 1).padStart(2, '0')} / 35</span>
              </div>
              <div className="tz-body">
                <div className="tz-meta mono"><span><i className={'dot ' + trade.aisle} />{ai.code} · {ai.name}</span><span>{trade.tag}</span></div>
                <div className="tz-name">
                  <AnimatePresence mode="wait">
                    <motion.div key={trade.id} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: .5, ease: E }}>
                      <span className="tz-sym">{sym[trade.id]}</span>
                      <h3>{trade.name}</h3>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <ol className="tz-flow">
                  <li><span className="mono">01</span><div><b>“{trade.query} near me”</b><small>They search in {city}</small></div></li>
                  <li><span className="mono">02</span><div><b>Your Business, #1</b><small>Top of the Google map pack</small></div></li>
                  <li><span className="mono">03</span><div><b>New call from Google Maps</b><small>Booked, today</small></div></li>
                </ol>
                <div className="tz-act">
                  <label className="tz-city"><span className="mono">city =</span>
                    <select value={city} onChange={e => setCity(e.target.value)} aria-label="Your Arizona city">{CITIES.map(c => <option key={c}>{c}</option>)}</select>
                  </label>
                  <a href="#checkout" className="btn pri">Get a free audit for my {trade.short}<i><Arrow /></i></a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
