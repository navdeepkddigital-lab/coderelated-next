'use client';
import { useRef, useState } from 'react';
import { motion, useScroll, useMotionValueEvent, useTransform } from 'framer-motion';
import { useStore } from '@/lib/store';
import { CITIES } from '@/lib/data';
import { Phone, Pin, Star } from './icons';
import Odo from './Odo';

const E = [0.16, 1, 0.3, 1] as const;

/* Storyboard: four frames, four minutes. A giant clock rolls from 10:11 to 10:14 while the
   frame for the current step steps forward and the playhead runs underneath. */
export default function Story() {
  const { trade, city, setCity } = useStore();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [s, setS] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', v => { const n = Math.min(3, Math.floor(v * 4.0001)); setS(o => (o === n ? o : n)); });
  const head = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const T = trade.short.replace(/^\w/, c => c.toUpperCase());
  const steps = [
    ['They need help in ' + city, `Someone nearby is looking for a ${trade.short}.`],
    ['They search on Google', `“${trade.query} in ${city.toLowerCase()}”`],
    ['Google shows three', 'Only these three get seen.'],
    ['You get the call', 'You are first, so they tap Call.'],
  ];

  const screens = [
    <div key="a" className="scr lock"><div className="lk-t">10:11</div><div className="lk-d">Saturday · {city}, AZ</div><div className="lk-n"><b>Reminder</b><span>Find a {trade.short} today</span></div></div>,
    <div key="b" className="scr srch"><div className="sr-l">Search</div><div className="sr-b"><span>⌕</span><em style={{ width: '100%' }}>{trade.query} in {city.toLowerCase()}</em></div>{['near me', 'open now', 'best rated'].map(x => <div className="sr-s" key={x}><span>⌕</span>{trade.query} {x}</div>)}</div>,
    <div key="c" className="scr maps">
      <div className="mp-m"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><rect width="300" height="200" fill="#EDE8E0" /><path d="M-10 140C80 100 160 170 310 80" stroke="#fff" strokeWidth="16" fill="none" /><path d="M120-10 150 210" stroke="#fff" strokeWidth="10" /><path d="M-10 40 310 30" stroke="#fff" strokeWidth="7" /><path d="M0 200Q60 170 130 200Z" fill="#DCE6D2" /></svg>
        <span className="mpn" style={{ left: '28%', top: '42%' }}><Pin c="#9a948b" /></span><span className="mpn" style={{ left: '72%', top: '36%' }}><Pin c="#9a948b" /></span><span className="mpn me" style={{ left: '50%', top: '62%' }}><Pin c="#E9763A" /></span></div>
      <div className="mp-sh">
        <div className="mp-r me"><b>1</b><span><strong>Your Business</strong><small><i><Star /></i>4.9 · Open now</small></span><em>Call</em></div>
        <div className="mp-r"><b>2</b><span><strong>Desert Ridge {T}</strong><small><i><Star /></i>4.6</small></span></div>
        <div className="mp-r"><b>3</b><span><strong>Valley {T} Co.</strong><small><i><Star /></i>4.4</small></span></div>
      </div>
    </div>,
    <div key="d" className="scr sb-call"><span className="sb-ring" /><span className="sb-ring r2" /><div className="cl-av">YB</div><b>Calling Your Business</b><small>{city}, AZ · from Google Maps</small><div className="cl-bt"><span className="r">✕</span><span className="g"><Phone /></span></div></div>,
  ];

  return (
    <section className="story sb" id="story" ref={ref} aria-labelledby="st-h">
      <div className="st-pin">
        <div className="st-bg" aria-hidden><video src="/video/desert-flyover.mp4" poster="/img/phoenix-aerial.jpg" autoPlay muted loop playsInline /></div>
        <div className="sb-clock" aria-hidden><Odo value={`10:1${s + 1}`} /></div>
        <div className="wrap sb-in">
          <div className="sb-hd">
            <div>
              <span className="kicker"><b>03</b> story.tsx · from search to call</span>
              <h2 className="sb-h" id="st-h">One search. <span className="ser">One new customer.</span></h2>
            </div>
            <div className="sb-city">
              <span className="mono">city =</span>
              <div className="sb-pills">{CITIES.slice(0, 6).map(c => <button key={c} className={c === city ? 'on' : ''} onClick={() => setCity(c)}>{c}</button>)}</div>
              <a href="#checkout" className="sb-cta">Free audit for {city} businesses →</a>
            </div>
          </div>

          <ol className="sb-frames">
            {steps.map((x, i) => (
              <motion.li key={i} className={'sb-f' + (i === s ? ' on' : i < s ? ' done' : '')} animate={{ y: i === s ? -6 : 0, scale: i === s ? 1.04 : .94 }} transition={{ type: 'spring', stiffness: 160, damping: 22 }}>
                <div className="sb-scr"><div className="ph-s">{screens[i]}</div>{i === s && <span className="sb-glow" aria-hidden />}</div>
                <div className="sb-cap">
                  <span className="mono">10:1{i + 1} · // 0{i + 1}</span>
                  <b>{x[0]}</b><small>{x[1]}</small>
                </div>
              </motion.li>
            ))}
          </ol>
          <div className="sb-track" aria-hidden>
            <motion.i style={{ width: head }} />
            {[0, 1, 2, 3].map(i => <span key={i} className={i <= s ? 'on' : ''} style={{ left: `${12.5 + i * 25}%` }} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
