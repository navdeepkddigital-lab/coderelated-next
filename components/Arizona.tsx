'use client';
import { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useTransform } from 'framer-motion';
import { useStore } from '@/lib/store';
import { Up } from './Reveal';
import type { View } from './ArizonaMap';
const ArizonaMap = dynamic(() => import('./ArizonaMap'), { ssr: false });
import { Arrow } from './icons';

const LL: Record<string, [number, number]> = { Phoenix: [33.45, -112.07], Scottsdale: [33.49, -111.93], Tempe: [33.43, -111.94], Mesa: [33.42, -111.83], Chandler: [33.31, -111.84], Gilbert: [33.35, -111.79], Glendale: [33.54, -112.19], 'Fountain Hills': [33.61, -111.72], 'Cave Creek': [33.83, -111.95], Carefree: [33.82, -111.92], Prescott: [34.54, -112.47], Sedona: [34.87, -111.76], Flagstaff: [35.2, -111.65], Tucson: [32.22, -110.97] };
const mi = (a: [number, number], b: [number, number]) => { const r = Math.PI / 180, dA = (b[0] - a[0]) * r, dO = (b[1] - a[1]) * r; const h = Math.sin(dA / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dO / 2) ** 2; return Math.round(2 * 3958.8 * Math.asin(Math.sqrt(h))); };
const REGION = (c: string) => (['Prescott'].includes(c) ? 'Central highlands' : c === 'Sedona' ? 'Red Rock Country' : c === 'Flagstaff' ? 'Northern Arizona' : c === 'Tucson' ? 'Southern Arizona' : 'Valley of the Sun');
const SEASON: Record<string, [string, string]> = {
  'Valley of the Sun': ['Summer heat and monsoon', 'AC, roof and storm-repair searches climb from July to September.'],
  'Central highlands': ['Four real seasons', 'Winter heating and spring yard work drive the searches.'],
  'Red Rock Country': ['Tourist season', 'Visitors search for everything nearby, on their phones.'],
  'Northern Arizona': ['Snow and winter heating', 'Cold-weather repairs in winter, visitors in summer.'],
  'Southern Arizona': ['Snowbird months', 'More people in town from fall to spring, and monsoon summers.'],
};

// Scroll tour: a drone flight over real terrain, one stop at a time.
const TOUR: { c: string | null; v: View }[] = [
  { c: null, v: { center: [-111.75, 34.15], zoom: 6.1, pitch: 30, bearing: 0 } },
  { c: 'Phoenix', v: { center: [-112.07, 33.45], zoom: 10.6, pitch: 62, bearing: -18 } },
  { c: 'Scottsdale', v: { center: [-111.93, 33.5], zoom: 11.2, pitch: 64, bearing: 24 } },
  { c: 'Mesa', v: { center: [-111.83, 33.42], zoom: 11, pitch: 60, bearing: -32 } },
  { c: 'Sedona', v: { center: [-111.76, 34.86], zoom: 12, pitch: 72, bearing: 40 } },
  { c: 'Flagstaff', v: { center: [-111.65, 35.2], zoom: 11.2, pitch: 66, bearing: -10 } },
  { c: 'Prescott', v: { center: [-112.47, 34.54], zoom: 11.4, pitch: 64, bearing: 18 } },
  { c: 'Tucson', v: { center: [-110.97, 32.22], zoom: 10.8, pitch: 64, bearing: -24 } },
];
const viewFor = (c: string): View => { const t = TOUR.find(x => x.c === c); return t ? t.v : { center: [LL[c][1], LL[c][0]], zoom: 11.4, pitch: 64, bearing: 12 }; };

export default function Arizona() {
  const { city, setCity } = useStore();
  const ref = useRef<HTMLElement>(null); const trk = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trk, offset: ['start start', 'end end'] });
  const [stop, setStop] = useState(0); const [pick, setPick] = useState<string | null>(null);
  useMotionValueEvent(scrollYProgress, 'change', v => { const k = Math.min(TOUR.length - 1, Math.floor(v * TOUR.length)); setStop(o => { if (o !== k) setPick(null); return k; }); });
  const tourCity = TOUR[stop].c;
  const act = pick || tourCity || city;
  const view = useMemo(() => (pick ? viewFor(pick) : TOUR[stop].v), [pick, stop]);
  const introO = useTransform(scrollYProgress, [0, .1, .14], [1, 1, 0]);
  const dist = mi(LL.Phoenix, LL[act]); const reg = REGION(act); const [sT, sD] = SEASON[reg];
  const E = [0.16, 1, 0.3, 1] as const;
  const choose = (c: string) => { setPick(c); setCity(c); };
  return (
    <section className="sec az am" id="arizona" ref={ref} aria-labelledby="az-h">
      <div className="am-track" ref={trk} style={{ height: `calc(${TOUR.length} * 100svh)` }}>
      <div className="am-pin">
        <ArizonaMap cities={LL} view={view} active={act} onPick={choose} />
        <div className="am-shade" aria-hidden />
        <div className="wrap am-in">
          <motion.div className="am-l" style={{ opacity: introO }}>
            <span className="kicker"><b>06</b> arizona.graph · why Arizona only</span>
            <motion.h2 id="az-h" className="am-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
              <span className="wm"><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, ease: E }}>Arizona,</motion.span></span>
              <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .12, ease: E }}>and only Arizona.</motion.span></span>
            </motion.h2>
            <p className="am-lead">We only work with Arizona businesses. So we know your cities, your customers and your busy seasons, from monsoon repairs to snowbird months.</p>
            <div className="am-facts">
              <div><b>14</b><span>Arizona cities, from the Phoenix metro to Tucson, Prescott, Sedona and Flagstaff</span></div>
              <div><b>35</b><span>industries we know: home services, medical, legal and local</span></div>
              <div><b>3</b><span>parts to the work: get found, fast website, more calls</span></div>
              <div><b>0</b><span>long-term contracts. Stay because it works</span></div>
            </div>
          </motion.div>

          <div className="am-r">
            <AnimatePresence initial={false}>
              {(stop > 0 || pick) && (
                <motion.div key={act} className="am-dos" initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: .3, ease: E } }} transition={{ duration: .5, delay: .12, ease: E }}>
                  <div className="mono am-top"><span><i />{reg}</span><span>{LL[act][0].toFixed(2)}°N {Math.abs(LL[act][1]).toFixed(2)}°W</span></div>
                  <b className="am-city">{act}<em>, AZ</em></b>
                  <div className="am-row">
                    <div><span className="mono">from Phoenix</span><b>{dist}<small> mi</small></b></div>
                    <div><span className="mono">we cover it</span><b className="ok">Yes</b></div>
                  </div>
                  <div className="am-sea"><span className="mono">local season</span><b>{sT}</b><p>{sD}</p></div>
                  <a href="#checkout" className="btn pri" onClick={() => setCity(act)}>Audit my {act} business<i><Arrow /></i></a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="wrap am-bar">
          <span className="mono am-step">{stop === 0 && !pick ? 'Scroll to fly' : `Stop ${String(stop).padStart(2, '0')} / ${TOUR.length - 1}`}</span>
          <div className="am-chips">{Object.keys(LL).map(c => <button key={c} className={(c === act ? 'on ' : '') + (TOUR.some(t => t.c === c) ? 'tour' : '')} onClick={() => choose(c)}>{c}</button>)}</div>
        </div>
      </div>
      </div>
      <div className="wrap az-ph">
        {[['/img/phoenix-camelback.jpg', 'Phoenix & Scottsdale', 'Valley-wide map packs'], ['/img/sedona.jpg', 'Sedona & Prescott', 'Tourist-season searches'], ['/img/saguaro-sunset.jpg', 'Tucson', 'Snowbird months'], ['/img/desert-dusk.jpg', 'Monsoon season', 'Storm and repair spikes']].map(([src, t, s2], i) => (
          <Up key={t} d={i * .08} className="azp"><img src={src} alt={t + ', Arizona'} loading="lazy" /><div><b>{t}</b><span className="mono">{s2}</span></div></Up>
        ))}
      </div>
    </section>
  );
}
