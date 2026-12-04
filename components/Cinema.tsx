'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

/* Golden-hour viewfinder. The frame opens out to the full desert; a camera HUD sits on top,
   and live searches from across Arizona start popping up over the landscape. */
const PINGS = [
  { q: 'dentist near me', c: 'Mesa', t: 'just now', x: 56, y: 22 },
  { q: 'ac repair', c: 'Phoenix', t: '2s ago', x: 78, y: 18 },
  { q: 'plumber open now', c: 'Tucson', t: '5s ago', x: 66, y: 40 },
  { q: 'roof repair', c: 'Flagstaff', t: '8s ago', x: 86, y: 50 },
  { q: 'med spa', c: 'Scottsdale', t: '11s ago', x: 48, y: 48 },
  { q: 'electrician', c: 'Gilbert', t: '14s ago', x: 72, y: 64 },
  { q: 'auto repair', c: 'Tempe', t: '19s ago', x: 58, y: 62 },
];

export default function Cinema() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const clip = useTransform(p, [0, .45], ['inset(30% 30% 14% 30% round 36px)', 'inset(0% 0% 0% 0% round 0px)']);
  const sc = useTransform(p, [0, .45, 1], [1.35, 1.05, 1]);
  const t1 = useTransform(p, [0, .12, .3], [1, 1, 0]);
  const t1y = useTransform(p, [0, .3], ['0%', '-40%']);
  const t2 = useTransform(p, [.42, .55, .9, .98], [0, 1, 1, 0]);
  const t2y = useTransform(p, [.42, .6], ['30px', '0px']);
  const cnt = useTransform(p, [.5, .8], [0, 14]);
  const sh = useTransform(p, [.3, .55], [0, 1]);
  const hud = useTransform(p, [.38, .5], [0, 1]);
  const [n, setN] = useState(0);
  useMotionValueEvent(p, 'change', v => { const k = Math.max(0, Math.min(PINGS.length, Math.floor((v - .46) / .055))); setN(o => (o === k ? o : k)); });
  const [time, setTime] = useState('');
  useEffect(() => { const f = () => setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit', second: '2-digit' })); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);

  return (
    <section className="cine cn" ref={ref} aria-label="Arizona, from Flagstaff to Tucson">
      <div className="cine-pin">
        <motion.p className="cine-t1 cn-t1" style={{ opacity: t1, y: t1y }}>From <em className="ser">Flagstaff</em> to <em className="ser">Tucson</em>,<br />someone is searching right now.</motion.p>
        <motion.div className="cine-img" style={{ clipPath: clip }}>
          <motion.img src="/img/saguaro-sunset.jpg" alt="Saguaro cactus at sunset in the Sonoran Desert, Arizona" style={{ scale: sc }} />
          <motion.div className="cine-sh" style={{ opacity: sh }} />

          {/* camera HUD */}
          <motion.div className="cn-hud" style={{ opacity: hud }} aria-hidden>
            <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
            <span className="mono rec"><b />REC · AZ golden hour</span>
            <span className="mono clk">{time || '--:--'} MST</span>
            <span className="mono geo">33.45°N 112.07°W · Sonoran Desert</span>
            <span className="mono fr">ƒ/2.8 · 1/500 · ISO 100</span>
          </motion.div>

          {/* live searches over the landscape */}
          <div className="cn-pings" aria-live="polite">
            {PINGS.map((g, i) => (
              <motion.div key={g.q} className="cn-ping" style={{ left: `${g.x}%`, top: `${g.y}%` }} initial={false} animate={i < n ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: .9 }} transition={{ duration: .6, ease: [0.16, 1, 0.3, 1] }}>
                <span className="dot" aria-hidden><i /></span>
                <span className="chip"><b>“{g.q}”</b><small className="mono">{g.c} · {g.t}</small></span>
              </motion.div>
            ))}
          </div>

          <motion.div className="cine-t2 cn-t2" style={{ opacity: t2, y: t2y }}>
            <span className="mono">// arizona.only = true</span>
            <h2>One state.<br /><span className="ser">Every search in it.</span></h2>
            <div className="cine-row">
              <div><motion.b>{useTransform(cnt, v => String(Math.round(v)).padStart(2, '0'))}</motion.b><span>Arizona cities</span></div>
              <div><b>35</b><span>local trades</span></div>
              <div><b>1</b><span>goal: more calls</span></div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
