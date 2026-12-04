'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { View } from './ArizonaMap';
import { motion, AnimatePresence } from 'framer-motion';
import { CITIES, TRADES, PHONE, PHONE_HREF, EMAIL } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Arrow, Phone, Search, Pin, Check } from './icons';

const EZ = [0.16, 1, 0.3, 1] as const;
const ArizonaMap = dynamic(() => import('./ArizonaMap'), { ssr: false });
const GEO: Record<string, [number, number]> = {
  Phoenix: [33.4484, -112.074], Scottsdale: [33.4942, -111.9261], Tempe: [33.4255, -111.94], Mesa: [33.4152, -111.8315],
  Chandler: [33.3062, -111.8413], Gilbert: [33.3528, -111.789], Glendale: [33.5387, -112.186], 'Fountain Hills': [33.6117, -111.7174],
  'Cave Creek': [33.8331, -111.9507], Carefree: [33.8223, -111.9182], Prescott: [34.54, -112.4685], Sedona: [34.8697, -111.761],
  Flagstaff: [35.1983, -111.6513], Tucson: [32.2226, -110.9747],
};
const miles = (a: [number, number], b: [number, number]) => { const R = 3958.8, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); };

function useAz() {
  const [s, setS] = useState<{ open: boolean; time: string } | null>(null);
  useEffect(() => {
    const f = () => { const az = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Phoenix' })); const m = az.getHours() * 60 + az.getMinutes(); const d = az.getDay(); setS({ open: d >= 1 && d <= 5 && m >= 540 && m < 990, time: az.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) }); };
    f(); const i = setInterval(f, 1000); return () => clearInterval(i);
  }, []);
  return s;
}

function Contact() {
  const az = useAz(); const [cp, setCp] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(EMAIL).then(() => { setCp(true); setTimeout(() => setCp(false), 1600); }).catch(() => {}); };
  return (
    <div className="fm-card fm-contact">
      <div className="fm-h mono"><span>contact</span><span className={'fm-open' + (az?.open ? ' on' : '')}><i />{az === null ? 'Arizona time' : az.open ? 'Open now' : 'Closed now'}</span></div>
      <a href={PHONE_HREF} className="fm-phone"><span>{PHONE}</span><i><Phone /></i></a>
      <div className="fm-mail"><a href={'mailto:' + EMAIL}>{EMAIL}</a><button type="button" className="mono" onClick={copy}>{cp ? <><Check />Copied</> : 'Copy'}</button></div>
      <div className="fm-hours mono"><span>Mon to Fri, 9:00 am to 4:30 pm, Arizona time</span><b>PHX {az?.time ?? '--:--'}</b></div>
      <a href="#checkout" className="fm-audit"><span><small className="mono">Not sure where to start?</small>Get a free audit</span><i><Arrow /></i></a>
    </div>
  );
}

const LINKS: [string, string, string][] = [['01', 'Who we help', '#trades'], ['02', 'Services', '#stack'], ['03', 'How we work', '#pipeline'], ['04', 'Pricing', '#pricing'], ['05', 'FAQ', '#readme']];
const OVER: View = { center: [-111.75, 34.05], zoom: 5.75, pitch: 38, bearing: -8 };

/* Full-bleed real satellite map of Arizona as the footer floor. Contact and
   sitemap float over it as glass panels; a city dock flies the camera. */
function FooterMap() {
  const { city, setCity } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [act, setAct] = useState<string | null>(null);
  const [view, setView] = useState<View>(OVER);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  const pick = (c: string) => {
    if (c === act) { setAct(null); setView(OVER); return; }
    const [la, lo] = GEO[c]; const k = CITIES.indexOf(c);
    setAct(c); setCity(c);
    setView({ center: [lo, la], zoom: c === 'Phoenix' ? 9.6 : 10.6, pitch: 62, bearing: (k * 37) % 120 - 60 });
  };
  const on = act ?? city;
  const [la, lo] = GEO[on];
  return (
    <div className="fm" ref={ref}>
      <div className="fm-map">{live && <ArizonaMap cities={GEO} view={view} active={act ?? ''} onPick={pick} />}</div>
      <div className="fm-shade" aria-hidden />
      <div className="fm-ui wrap">
        <div className="fm-row">
          <Contact />
          <nav className="fm-card fm-links" aria-label="Sitemap">
            <div className="fm-h mono"><span>sitemap</span><span>5 pages</span></div>
            <ul>{LINKS.map(([n, l, h]) => <li key={h}><a href={h}><em className="mono">{n}</em><b>{l}</b><Arrow /></a></li>)}</ul>
          </nav>
        </div>
        <div className="fm-dock">
          <div className="fm-hud mono">
            <span className="t"><i />{act ? 'Flying to' : 'Serving'} {act ?? 'all of Arizona'}</span>
            <span>{act ? (act === 'Phoenix' ? 'Home base · Phoenix office' : miles(GEO.Phoenix, GEO[act]) + ' mi from our Phoenix office') : '14 cities · one team in Phoenix'}</span>
            <span>{la.toFixed(3)}° N · {Math.abs(lo).toFixed(3)}° W</span>
            {act && <button type="button" onClick={() => pick(act)}>Reset view ↺</button>}
          </div>
          <div className="fm-cities">
            {CITIES.map(c => <button type="button" key={c} className={c === act ? 'on' : ''} onClick={() => pick(c)}>{c === act && <motion.i layoutId="fm-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}<span>{c}</span></button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToTop() {
  const [p, setP] = useState(0);
  useEffect(() => { const f = () => setP(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const c = 2 * Math.PI * 9;
  return (
    <button type="button" className="fwm-top mono" onClick={() => { const l = (window as unknown as { __lenis?: { scrollTo: (t: number) => void } }).__lenis; if (l) l.scrollTo(0); else scrollTo({ top: 0, behavior: 'smooth' }); }}>
      Back to top
      <span><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="9" className="bg" /><circle cx="11" cy="11" r="9" className="fg" strokeDasharray={c} strokeDashoffset={c * (1 - p)} /></svg><Arrow /></span>
    </button>
  );
}

/* Big closing wordmark: "Code" in clean sans, "Related" in serif italic.
   Letters rise in on view; a warm light follows the cursor across it. */
function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const L = (w: string, base: number, still = false) => [...w].map((ch, k) => (
    <span className="wl" key={k}>{still ? <span>{ch}</span> : <motion.span variants={{ h: { y: '110%', rotate: 6 }, s: { y: 0, rotate: 0 } }} transition={{ duration: 1.2, delay: (base + k) * .045, ease: EZ }}>{ch}</motion.span>}</span>
  ));
  return (
    <motion.div className="fwm" ref={ref} initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}
      onPointerMove={e => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty('--x', e.clientX - r.left + 'px'); ref.current!.style.setProperty('--y', e.clientY - r.top + 'px'); ref.current!.classList.add('hot'); }}
      onPointerLeave={() => ref.current?.classList.remove('hot')} aria-label="Code Related">
      <div className="fwm-sun" aria-hidden />
      <div className="fwm-word" aria-hidden>
        <span className="a">{L('Code', 0)}</span><span className="b">{L('Related', 4)}</span>
      </div>
      <div className="fwm-word fwm-heat" aria-hidden>
        <span className="a">{L('Code', 0, true)}</span><span className="b">{L('Related', 4, true)}</span>
      </div>
      <div className="fwm-line" aria-hidden><i /></div>
    </motion.div>
  );
}

/* A live-looking Arizona search: types a real trade query, then shows the
   visitor's business landing in the top spot above blurred competitors. */
function SearchFeed() {
  const { trade, city } = useStore();
  const [i, setI] = useState(0); const [n, setN] = useState(0); const [show, setShow] = useState(false);
  const items = [{ t: trade, c: city }, ...TRADES.filter(t => t.id !== trade.id).map((t, k) => ({ t, c: CITIES[(k * 5 + 3) % CITIES.length] }))];
  const cur = items[i % items.length];
  const text = `${cur.t.query} ${cur.c.toLowerCase()}`;
  useEffect(() => {
    if (n < text.length) { const id = setTimeout(() => setN(v => v + 1), 55 + Math.random() * 50); return () => clearTimeout(id); }
    const a = setTimeout(() => setShow(true), 350);
    const b = setTimeout(() => { setShow(false); setN(0); setI(v => v + 1); }, 4200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [n, text.length]);
  return (
    <div className="fe-feed">
      <div className="fe-bar"><Search /><span className="q">{text.slice(0, n)}<i className="fe-car" /></span><em className="mono">{cur.c}, AZ</em></div>
      <div className="fe-res">
        <AnimatePresence mode="wait" initial={false}>
          {show ? (
            <motion.div key={'t' + i} className="fe-top" initial={{ scale: .96, opacity: 0, filter: 'blur(6px)' }} animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: .5, ease: EZ }}>
              <span className="fe-pin"><Pin c="#fff" /></span>
              <div><b>Your {cur.t.short}</b><small className="mono">{cur.c}, Arizona · Open now · #1 in the map pack</small></div>
              <span className="fe-callb mono"><Phone />Call</span>
            </motion.div>
          ) : (
            <motion.div key={'s' + i} className="fe-ghost load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .3 }}><i /><span><em style={{ width: 160 }} /><em style={{ width: 240 }} /></span></motion.div>
          )}
        </AnimatePresence>
        {[0, 1].map(k => <div key={k} className={'fe-ghost' + (show ? '' : ' load')}><i /><span><em style={{ width: 120 + k * 40 }} /><em style={{ width: 200 - k * 30 }} /></span></div>)}
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="ft" aria-label="Site footer">
      <div className="wrap">
        <div className="ft-cta fe">
          <div className="fe-glow" aria-hidden />
          <span className="fe-live mono"><i />Right now in Arizona, someone is searching for what you do.</span>
          <SearchFeed />
          <motion.h2 className="fe-h" initial="h" whileInView="s" viewport={{ once: true, amount: .5 }}>
            {['Make', 'sure', 'they'].map((w, k) => <span className="wm" key={k}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: k * .06, ease: EZ }}>{w}</motion.span></span>)}
            <span className="wm"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .22, ease: EZ }}>find you.</motion.span></span>
          </motion.h2>
          <div className="fe-ctas">
            <a href="#checkout" className="btn pri">Get my free audit<i><Arrow /></i></a>
            <a href={PHONE_HREF} className="fe-ph mono"><Phone />or call {PHONE}</a>
          </div>
        </div>
      </div>
      <FooterMap />
      <Wordmark />
      <div className="wrap fwm-bar">
        <span className="mono">© {new Date().getFullYear()} Code Related</span>
        <span className="fwm-mid mono"><i />Arizona SEO &amp; web design · Phoenix, AZ</span>
        <ToTop />
      </div>
    </footer>
  );
}
