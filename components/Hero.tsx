'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, useSpring, useMotionValue, useVelocity } from 'framer-motion';
import { CITIES, PHONE, PHONE_HREF } from '@/lib/data';
import { useStore } from '@/lib/store';
import IPhone from './IPhone';
import { MapsScreen } from './MapsScreen';
import Odo from './Odo';
import { Arrow, Phone, Star } from './icons';

const THUMB: Record<string, string> = { home: '/img/plumber.jpg', med: '/img/dentist.jpg', legal: '/img/night-office.jpg', local: '/img/mechanic.jpg' };

/* Real coordinates for the 14 cities we serve. Used for the route HUD:
   distance from Phoenix (great-circle miles) and the live lat/long readout. */
const GEO: Record<string, [number, number]> = {
  Phoenix: [33.4484, -112.074], Scottsdale: [33.4942, -111.9261], Tempe: [33.4255, -111.94], Mesa: [33.4152, -111.8315],
  Chandler: [33.3062, -111.8413], Gilbert: [33.3528, -111.789], Glendale: [33.5387, -112.186], 'Fountain Hills': [33.6117, -111.7174],
  'Cave Creek': [33.8331, -111.9507], Carefree: [33.8223, -111.9182], Prescott: [34.54, -112.4685], Sedona: [34.8697, -111.761],
  Flagstaff: [35.1983, -111.6513], Tucson: [32.2226, -110.9747],
};
const miles = (a: [number, number], b: [number, number]) => {
  const R = 3958.8, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const E = [0.16, 1, 0.3, 1] as const;
const N = CITIES.length;
const START = .16; // the first part of the scroll is the hero lifting off and the cabin assembling

export default function Hero() {
  const { trade } = useStore();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress, scrollY } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Scroll speed is the car's speed: drives the speedometer and the video playback rate.
  const vel = useVelocity(scrollY);
  const mphRaw = useTransform(vel, v => Math.min(78, Math.abs(v) / 28));
  const mph = useSpring(mphRaw, { stiffness: 40, damping: 26 });
  const [speed, setSpeed] = useState(0);
  const vids = useRef<HTMLVideoElement[]>([]);
  useMotionValueEvent(mph, 'change', v => {
    const sp = Math.max(0, v); const s = Math.round(sp); setSpeed(p => (p === s ? p : s));
    const rate = Math.max(.35, Math.min(2.6, .35 + sp / 34));
    vids.current.forEach(el => { if (el && Math.abs(el.playbackRate - rate) > .05) el.playbackRate = rate; });
  });
  const needle = useTransform(mph, [0, 80], [-120, 120], { clamp: true });
  const [ci, setCi] = useState(0);
  const [ranked, setRanked] = useState(false);
  useMotionValueEvent(scrollYProgress, 'change', v => {
    const u = Math.max(0, (v - START) / (1 - START));
    const f = Math.min(N - .001, Math.max(0, u * N));
    const i = Math.floor(f); if (i !== ci) setCi(i);
    const r = f - i > .42; if (r !== ranked) setRanked(r);
  });
  const city = CITIES[ci];
  const dist = useMemo(() => CITIES.map(c => Math.round(miles(GEO.Phoenix, GEO[c]))), []);
  const [la, lo] = GEO[city];

  // scroll-linked motion
  const bgS = useTransform(scrollYProgress, [0, 1], [1.04, 1.22]);
  const bgX = useTransform(scrollYProgress, [0, 1], ['0%', '-4%']);
  const car = useSpring(useTransform(scrollYProgress, [START, 1], [0, 100]), { stiffness: 120, damping: 24 });
  // cabin assembles while the hero lifts away
  const asm = useSpring(useTransform(scrollYProgress, [.02, .15], [0, 1]), { stiffness: 90, damping: 22 });
  const frameS = useTransform(asm, [0, 1], [1.4, 1]);
  const frameO = useTransform(asm, [0, .4], [0, 1]);
  const dashY = useTransform(asm, [0, 1], ['105%', '0%']);
  const mirY = useTransform(asm, [0, 1], [-220, 0]);
  const uiO = useTransform(scrollYProgress, [.1, .16], [0, 1]);
  const uiY = useTransform(scrollYProgress, [.1, .16], [40, 0]);
  const carL = useTransform(car, v => `${v}%`);

  // phone follows the pointer in 3D
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 18 }), sry = useSpring(ry, { stiffness: 120, damping: 18 });
  const onMove = (e: React.PointerEvent) => { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); ry.set(((e.clientX - b.left) / b.width - .5) * 8); rx.set(-((e.clientY - b.top) / b.height - .5) * 6); };

  const [time, setTime] = useState('');
  useEffect(() => { const f = () => setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' })); f(); const i = setInterval(f, 15000); return () => clearInterval(i); }, []);

  const go = (i: number) => {
    const el = ref.current; if (!el) return;
    const y = el.offsetTop + (START + (1 - START) * (i + .62) / N) * (el.offsetHeight - innerHeight);
    const l = (window as any).__lenis; l ? l.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <section className="hero rt" id="road" ref={ref} aria-labelledby="road-h">
      <div className="rt-pin" onPointerMove={onMove}>
        <motion.div className="hero-ph" style={{ scale: bgS, x: bgX }} aria-hidden>
          <video ref={el => { if (el) vids.current[0] = el; }} src="/video/arizona-road.mp4" poster="/img/arizona-road-poster.jpg" autoPlay muted loop playsInline preload="auto" />
        </motion.div>
        <div className="hero-sh" aria-hidden /><div className="hero-gr" aria-hidden /><div className="rt-glow" aria-hidden />

        {/* Cabin: windshield frame, glass glare, rear-view mirror and dashboard */}
        <div className="cab" aria-hidden>
          <motion.div className="cab-fw" style={{ scale: frameS, opacity: frameO }}>
          <svg className="cab-frame" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pl" x1="0" x2="1"><stop offset="0" stopColor="#050403" /><stop offset=".8" stopColor="#0d0b09" /><stop offset="1" stopColor="#1a1512" /></linearGradient>
              <linearGradient id="pr" x1="1" x2="0"><stop offset="0" stopColor="#050403" /><stop offset=".8" stopColor="#0d0b09" /><stop offset="1" stopColor="#1a1512" /></linearGradient>
              <linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040303" /><stop offset="1" stopColor="#0f0c0a" /></linearGradient>
            </defs>
            <path d="M0 0 H100 V4 C72 8.5 28 8.5 0 4 Z" fill="url(#rf)" />
            <path d="M0 0 L5.5 4.6 L0.6 86 L0 86 Z" fill="url(#pl)" />
            <path d="M100 0 L94.5 4.6 L99.4 86 L100 86 Z" fill="url(#pr)" />
          </svg>
          <div className="cab-glare" />
          <div className="cab-dust" />
          </motion.div>
          <motion.div className="cab-mirror" style={{ y: mirY, x: '-50%', rotate: -1.5 }}><div className="cab-stem" /><div className="cab-glass"><video ref={el => { if (el) vids.current[1] = el; }} src="/video/arizona-road.mp4" autoPlay muted loop playsInline preload="auto" /></div></motion.div>
          <motion.svg className="cab-dash" viewBox="0 0 1600 220" preserveAspectRatio="none" style={{ y: dashY }}>
            <defs>
              <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1714" /><stop offset=".25" stopColor="#0e0c0a" /><stop offset="1" stopColor="#050403" /></linearGradient>
              <linearGradient id="dh" x1="0" x2="1"><stop offset="0" stopColor="rgba(255,190,140,0)" /><stop offset=".5" stopColor="rgba(255,190,140,.35)" /><stop offset="1" stopColor="rgba(255,190,140,0)" /></linearGradient>
            </defs>
            <path d="M0 70 C380 18 1220 18 1600 70 L1600 220 L0 220 Z" fill="url(#dg)" />
            <path d="M0 70 C380 18 1220 18 1600 70" fill="none" stroke="url(#dh)" strokeWidth="1.5" />
            <path d="M120 120 C520 92 1080 92 1480 120" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="1" />
          </motion.svg>
          <div className="cab-refl" />
        </div>

        <motion.div className="wrap hero-in rt-in" style={{ opacity: uiO, y: uiY }}>
          <div className="hero-l">
            <motion.div className="rt-meta mono" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1 }}>
              <span className="hm-c"><i />Live in Arizona · {time || '--:--'} MST</span>
              <span className="rt-stop">Stop <b>{String(ci + 1).padStart(2, '0')}</b> / {N}</span>
            </motion.div>
            <motion.h2 id="road-h" className="hero-h rt-h" initial="h" whileInView="s" viewport={{ once: true, amount: .3 }}>
              <span className="l1">{['Be', 'the', 'one', 'they', 'call'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '110%' }, s: { y: 0 } }} transition={{ delay: i * .07, duration: 1.3, ease: E }}>{w}</motion.span></span>)}</span>
              <span className="l2">
                <span className="by">when they search in</span>
                <span className="cw" aria-live="polite">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={city} className="city ser">
                      {city.split('').map((ch, i) => (
                        <motion.span key={i} className="cl" initial={{ y: '60%', opacity: 0, filter: 'blur(12px)', rotateX: -70 }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)', rotateX: 0 }} exit={{ y: '-40%', opacity: 0, filter: 'blur(10px)', transition: { duration: .35, delay: i * .015 } }} transition={{ duration: .8, delay: i * .03, ease: E }}>{ch === ' ' ? ' ' : ch}</motion.span>
                      ))}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </motion.h2>
            <p className="lead">We help Arizona businesses show up at the top of Google and Google Maps. When people nearby search for what you do, they find you first and <em className="ser">call you.</em></p>
            <div className="ctas">
              <a href="#checkout" className="btn pri" data-cursor="Audit">Get my free {city} audit<i><Arrow /></i></a>
              <a href={PHONE_HREF} className="btn glass"><Phone />{PHONE}</a>
            </div>
            <div className="hero-proof"><div><b>14</b><span>Arizona cities</span></div><div><b>35</b><span>local trades</span></div><div><b>$875</b><span>a month, no contracts</span></div></div>
          </div>

          <div className="hero-r">
            <motion.div className="hr-stage" style={{ rotateX: srx, rotateY: sry }}>
              <IPhone className="hr-ph">
                <MapsScreen query={`${trade.query} near me`} city={city} trade={trade.short} ranked={ranked} thumb={THUMB[trade.aisle]} />
              </IPhone>
              <div className="hr-shadow" aria-hidden />
              <div className="rt-mount" aria-hidden><i className="a l" /><i className="a r" /><i className="stem" /><i className="vent" /></div>
              <AnimatePresence>
                {ranked && (
                  <motion.div key={'n1' + city} className="ios n1" initial={{ opacity: 0, y: -24, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .6, ease: E }}>
                    <span className="ic ph"><Phone /></span>
                    <div><b>Incoming call <em>now</em></b><span>New customer · from Google Maps · {city}</span></div>
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {ranked && (
                  <motion.div key={'n2' + city} className="ios n2" initial={{ opacity: 0, y: 24, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .6, delay: .35, ease: E }}>
                    <span className="ic gb">G</span>
                    <div><b>Google Business Profile <em>2m</em></b><span className="st"><Star /><Star /><Star /><Star /><Star /> New review in {city}</span></div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="rank-pill mono"><span>map pack · {city}</span><b className={ranked ? 'ok' : ''}>{ranked ? '#1' : '#7'}</b></div>
            </motion.div>
          </div>
        </motion.div>

        {/* Route HUD: the scroll is a drive across Arizona */}
        <motion.div className="rt-hud wrap" style={{ opacity: uiO }}>
          <div className="rt-gauges">
            <div className="rt-spd" aria-label={`${speed} miles per hour`}>
              <svg viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="42" className="trk" pathLength={360} />
                {Array.from({ length: 17 }).map((_, i) => { const a = (-120 + i * 15) * Math.PI / 180; return <line key={i} x1={50 + Math.sin(a) * 36} y1={50 - Math.cos(a) * 36} x2={50 + Math.sin(a) * (i % 4 === 0 ? 30 : 33)} y2={50 - Math.cos(a) * (i % 4 === 0 ? 30 : 33)} className={i % 4 === 0 ? 'mj' : ''} />; })}
                <motion.g style={{ rotate: needle, originX: '50px', originY: '50px' }}><line x1="50" y1="50" x2="50" y2="18" className="nd" /></motion.g>
                <circle cx="50" cy="50" r="4" className="hub" />
              </svg>
              <b>{speed}</b><span className="mono">mph</span>
            </div>
            <div className="rt-odo">
              <span className="mono">mi from Phoenix</span>
              <b><Odo value={String(dist[ci]).padStart(3, '0')} /></b>
            </div>
          </div>
          <div className="rt-track" role="tablist" aria-label="Arizona cities we serve">
            <div className="rt-line"><motion.i style={{ width: carL }} /></div>
            <motion.span className="rt-car" style={{ left: carL }} aria-hidden><i /></motion.span>
            {CITIES.map((c, i) => (
              <button key={c} role="tab" aria-selected={i === ci} className={'rt-dot' + (i < ci ? ' past' : '') + (i === ci ? ' on' : '')} style={{ left: `${((i + .5) / N) * 100}%` }} onClick={() => go(i)}>
                <i /><span className="mono">{c}</span>
              </button>
            ))}
          </div>
          <div className="rt-geo mono">
            <span>{la.toFixed(2)}°N {Math.abs(lo).toFixed(2)}°W</span>
            <b className={ranked ? 'ok' : ''}>{ranked ? '● #1 in the map pack' : '○ ranking…'}</b>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
