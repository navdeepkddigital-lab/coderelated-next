'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform, useMotionValueEvent, MotionValue } from 'framer-motion';
import { PHONE, PHONE_HREF, CITIES, TRADES } from '@/lib/data';
import { Arrow, Phone } from '../icons';

const DeskScene = dynamic(() => import('./DeskScene'), { ssr: false });
const E = [0.16, 1, 0.3, 1] as const;
const CO = [
  { side: 'l', top: '24%', tag: "trade: 'plumber'", t: 'Your Google profile', d: 'Set up and tuned so you show up for “plumber near me”.' },
  { side: 'l', top: '46%', tag: "city: 'Phoenix'", t: 'Your city pages', d: 'A page for every Arizona city you serve.' },
  { side: 'l', top: '68%', tag: 'npm run rank', t: 'Your speed', d: 'A fast, mobile-first site, so people stay and call.' },
  { side: 'r', top: '58%', tag: 'map pack · #1', t: 'The result is a phone that rings.', d: 'New customers, straight from Google Maps.', ser: true },
];
const D = 2.6; // after the boot screen
const CMD = 'rank dentist mesa';

/* Live Phoenix clock + open/closed state from the real office hours (Mon–Fri 9:00–4:30, Arizona time). */
function OfficeClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const id = setInterval(() => setNow(new Date()), 1000 * 20); return () => clearInterval(id); }, []);
  if (!now) return <span className="hx-clock mono"><i />Phoenix, AZ</span>;
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit', weekday: 'short', hour12: true }).formatToParts(now);
  const g = (t: string) => f.find(x => x.type === t)?.value || '';
  const az = new Date(now.toLocaleString('en-US', { timeZone: 'America/Phoenix' }));
  const m = az.getHours() * 60 + az.getMinutes(); const wd = az.getDay();
  const open = wd >= 1 && wd <= 5 && m >= 540 && m < 990;
  return (
    <span className={'hx-clock mono' + (open ? ' open' : '')}>
      <i />Phoenix {g('hour')}:{g('minute')} {g('dayPeriod')}<s />{open ? 'Open now, a real person answers' : 'Closed now, we call back next business morning'}
    </span>
  );
}

/* Keycaps for the try-it command. Each cap lights when the visitor types that letter. */
function TryKeys({ live }: { live: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const on = (e: Event) => { const ch = (e as CustomEvent).detail as string; setN(k => (k < CMD.length && CMD[k] === ch ? k + 1 : ch === CMD[0] ? 1 : k)); };
    const enter = (e: KeyboardEvent) => { if (e.key === 'Enter') setTimeout(() => setN(0), 1200); };
    addEventListener('deskkey', on); addEventListener('keydown', enter);
    return () => { removeEventListener('deskkey', on); removeEventListener('keydown', enter); };
  }, []);
  return (
    <div className="hx-try" aria-label={`This keyboard works. Type ${CMD} and press enter.`}>
      <span className={'mono hx-try-l' + (live ? ' live' : '')}>{live ? '● Live terminal, you are typing' : 'This keyboard works. Try it'}</span>
      <div className="hx-caps" aria-hidden>
        {CMD.split('').map((c, i) => c === ' ' ? <span key={i} className="gap" /> : <kbd key={i} className={i < n ? 'on' : ''}>{c}</kbd>)}
        <kbd className={'ent' + (n === CMD.length ? ' ready' : '')}>↵</kbd>
      </div>
    </div>
  );
}

function Words({ text, base = 0, cls = '' }: { text: string; base?: number; cls?: string }) {
  return <>{text.split(' ').map((w, i) => (
    <span className="hx-w" key={i}>
      <motion.span className={cls} initial={{ y: '70%', opacity: 0, filter: 'blur(14px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} transition={{ delay: D + base + i * .07, duration: 1.4, ease: E }}>{w}</motion.span>
    </span>
  ))}</>;
}

/* The screen becomes the road: in the last part of the dive, a canvas that mirrors the
   next section's road video grows from the monitor's screen to the full viewport. When the hero
   un-pins, it lifts like a curtain off the road trip section, which is already underneath on the same frame. */
function RoadPortal({ progress }: { progress: MotionValue<number> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const op = useTransform(progress, [.78, .86], [0, 1]);
  const clip = useTransform(progress, [.78, 1], ['inset(13% 15% 21% 15% round 20px)', 'inset(0% 0% 0% 0% round 0px)']);
  const sc = useTransform(progress, [.78, 1], [1.08, 1]);
  const blur = useTransform(progress, [.8, .88, 1], [1, .6, 0]);
  const px = useTransform(progress, [.66, .76, .84, .9], [0, .55, .4, 0]);
  const pxS = useTransform(progress, [.66, .9], ['3px 3px', '42px 42px']);
  const flash = useTransform(progress, [.82, .87, .95], [0, .55, 0]);
  const ca = useTransform(progress, [.8, .9, 1], [6, 3, 0]);
  const caSh = useTransform(ca, v => `${v}px 0 0 rgba(255,60,40,.35), ${-v}px 0 0 rgba(40,120,255,.35)`);
  useEffect(() => {
    let id = 0;
    const draw = () => {
      id = requestAnimationFrame(draw);
      const c = cv.current; if (!c || op.get() <= 0) return;
      const v = document.querySelector('#road .hero-ph video') as HTMLVideoElement | null;
      const w = c.clientWidth, h = c.clientHeight; if (c.width !== w) { c.width = w; c.height = h; }
      const x = c.getContext('2d')!;
      if (!v || v.readyState < 2) { x.fillStyle = '#1a120c'; x.fillRect(0, 0, w, h); return; }
      const k = Math.max(w / v.videoWidth, h / v.videoHeight) * 1.04;
      const dw = v.videoWidth * k, dh = v.videoHeight * k;
      x.globalAlpha = 1; x.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh);
      // radial zoom blur while punching through the glass
      const zb = blur.get();
      if (zb > .01) for (let i = 1; i <= 5; i++) { const s = 1 + zb * i * .035; x.globalAlpha = .16; x.drawImage(v, (w - dw * s) / 2, (h - dh * s) / 2, dw * s, dh * s); }
      x.globalAlpha = 1;
    };
    draw(); return () => cancelAnimationFrame(id);
  }, [op]);
  return (
    <>
      {/* macro view of the display's RGB subpixels as the camera reaches the glass */}
      <motion.div className="desk-px" style={{ opacity: px, backgroundSize: pxS }} aria-hidden />
      <motion.div className="desk-road" style={{ opacity: op, clipPath: clip, boxShadow: caSh }} aria-hidden>
        <motion.canvas ref={cv} style={{ scale: sc }} />
        <div className="hero-sh" /><div className="hero-gr" />
      </motion.div>
      <motion.div className="desk-flash" style={{ opacity: flash }} aria-hidden />
    </>
  );
}

export default function DeskHero() {
  const ref = useRef<HTMLElement>(null);
  const prog = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', v => { prog.current = v; });
  const op = useTransform(scrollYProgress, [0, .18], [1, 0]);
  const ty = useTransform(scrollYProgress, [0, .18], [0, -60]);
  const blur = useTransform(scrollYProgress, [0, .18], ['blur(0px)', 'blur(10px)']);
  const op2 = useTransform(scrollYProgress, [.3, .42, .6, .7], [0, 1, 1, 0]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const coOp = useTransform(scrollYProgress, [.2, .26, .64, .7], [0, 1, 1, 0]);
  const coVis = useTransform(coOp, v => (v < .01 ? 'hidden' : 'visible'));
  const [typing, setTyping] = useState(false);
  const onTyping = useCallback(() => setTyping(true), []);

  return (
    <section className="desk hx" id="top" ref={ref} aria-labelledby="h1">
      <div className="desk-pin">
        <DeskScene progress={prog} onTyping={onTyping} />
        <motion.div className="hx-shade" aria-hidden style={{ opacity: op }} />
        <div className="hx-grain" aria-hidden />

        <motion.div className="hx-ov wrap" style={{ opacity: op, y: ty, filter: blur }}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D, duration: 1, ease: E }}><OfficeClock /></motion.div>

          <h1 id="h1" className="hx-h">
            <span className="hx-l1"><Words text="We write the code" /></span>
            <span className="hx-l2"><Words text="that gets you found on Google." base={.3} cls="ser" /></span>
          </h1>

          <motion.p className="hx-p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + .7, duration: 1.2, ease: E }}>
            Local SEO and fast websites for Arizona businesses. When people nearby search for what you do, they find you first and call you.
          </motion.p>

          <motion.div className="hx-cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + .85, duration: 1.2, ease: E }}>
            <a href="#checkout" className="btn pri" data-cursor="Audit">Get my free Arizona audit<i><Arrow /></i></a>
            <a href={PHONE_HREF} className="hx-call"><span className="ic"><Phone /></span><span><b>{PHONE}</b><em className="mono">Mon–Fri · 9:00–4:30 AZ</em></span></a>
          </motion.div>

          <motion.ul className="hx-facts mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: D + 1.1, duration: 1.2 }}>
            <li><b>{CITIES.length}</b> Arizona cities</li>
            <li><b>{TRADES.length}</b> trades</li>
            <li><b>0</b> contracts</li>
            <li className="hx-scroll"><span className="trk"><motion.i style={{ height: bar }} /></span><span>Scroll<br />into the screen</span></li>
          </motion.ul>
        </motion.div>

        <motion.div className="hx-try-w" style={{ opacity: op }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: D + 1.4, duration: 1 }}>
          <TryKeys live={typing} />
        </motion.div>

        <motion.div id="co-wrap" className="co-wrap" style={{ opacity: coOp, visibility: coVis }}>
          <svg className="co-svg" aria-hidden>
            <defs><linearGradient id="co-g" x1="0" x2="1"><stop offset="0" stopColor="rgba(255,255,255,.55)" /><stop offset="1" stopColor="#E9763A" /></linearGradient></defs>
            {CO.map((_, i) => <path key={i} id={'co-l' + i} pathLength={1} />)}
          </svg>
          {CO.map((_, i) => <span key={i} id={'co-p' + i} className="co-pin"><i>{String(i + 1).padStart(2, '0')}</i></span>)}
          <div id="co-head" className="co-head"><span className="mono">// rank.ts is running</span><p>Every line on that screen is a job we do for you.</p></div>
          {CO.map((c, i) => (
            <div key={i} id={'co-c' + i} className={'co-chip ' + c.side} style={{ top: c.top }}>
              <span className="mono">{String(i + 1).padStart(2, '0')} · {c.tag}</span>
              <b className={c.ser ? 'ser' : ''}>{c.t}</b>
              <em>{c.d}</em>
            </div>
          ))}
        </motion.div>
        <motion.div className="desk-mid" style={{ opacity: op2 }}>
          <span className="mono">// rank.ts is running</span>
          <p>Every line on that screen is a job we do for you: your Google profile, your city pages, your speed. <em className="ser">The result is a phone that rings.</em></p>
        </motion.div>

        <RoadPortal progress={scrollYProgress} />
      </div>
    </section>
  );
}
