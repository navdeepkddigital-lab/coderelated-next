'use client';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CITIES, PHONE, PHONE_HREF } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Arrow, Phone, Pin, Star } from './icons';

type Tok = { t: string; c?: string };
function codeFor(trade: string, city: string): Tok[] {
  return [
    { t: 'import', c: 'k' }, { t: ' { arizona } ' }, { t: 'from', c: 'k' }, { t: " '@coderelated/local'", c: 's' }, { t: '\n\n' },
    { t: 'const', c: 'k' }, { t: ' you ', c: 'v' }, { t: '= ' }, { t: 'await', c: 'k' }, { t: ' arizona.' }, { t: 'rank', c: 'f' }, { t: '({\n' },
    { t: '  trade: ' }, { t: `'${trade}'`, c: 's' }, { t: ',\n' },
    { t: '  city:  ' }, { t: `'${city}'`, c: 's' }, { t: ',\n' },
    { t: '  goal:  ' }, { t: "'top 3 on Google Maps'", c: 's' }, { t: ',\n' },
    { t: '})\n\n' },
    { t: '// you.calls → more every month', c: 'cm' },
  ];
}
function Typed({ toks, n }: { toks: Tok[]; n: number }) {
  let left = n; const out: JSX.Element[] = [];
  toks.forEach((k, i) => { if (left <= 0) return; const s = k.t.slice(0, left); left -= k.t.length; out.push(<span key={i} className={k.c}>{s}</span>); });
  return <>{out}</>;
}

export function Compile() {
  const { trade } = useStore();
  const [ci, setCi] = useState(0); const city = CITIES[ci];
  const toks = useMemo(() => codeFor(trade.short, city), [trade, city]);
  const total = toks.reduce((a, b) => a + b.t.length, 0);
  const [n, setN] = useState(0); const [ran, setRan] = useState(false);
  useEffect(() => {
    setN(0); setRan(false); let k = 0;
    const start = setTimeout(() => {
      const iv = setInterval(() => { k += 3; setN(k); if (k >= total) { clearInterval(iv); setTimeout(() => setRan(true), 350); } }, 22);
      (window as any).__heroIv = iv;
    }, 300);
    const next = setTimeout(() => setCi(v => (v + 1) % CITIES.length), 300 + total / 3 * 22 + 4800);
    return () => { clearTimeout(start); clearTimeout(next); clearInterval((window as any).__heroIv); };
  }, [ci, total]);
  const comp = ['Desert Ridge', 'Valley', 'Saguaro'].map(p => `${p} ${trade.short.replace(/^\w/, c => c.toUpperCase())}`);
  const rows = ran ? ['you', 0, 1, 2] : [0, 1, 2, 'you'];
  const lines = toks.reduce((a, b) => a + b.t, '').split('\n').length;
  const [time, setTime] = useState('');
  useEffect(() => { const f = () => setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' })); f(); const i = setInterval(f, 15000); return () => clearInterval(i); }, []);
  const E = [0.16, 1, 0.3, 1] as const;
  return (
    <section className="compile" aria-labelledby="cp-h">
      <div className="wrap cp-hd">
        <span className="kicker"><b>00</b> rank.ts · how it works</span>
        <h2 className="h2" id="cp-h">Your ranking, <span className="ser o">compiled.</span></h2>
        <p className="lead">We treat local search like code. Your trade and city go in. A top-three spot on Google Maps comes out. Watch it run for {city}.</p>
      </div>
      <motion.div className="wrap ide-w" initial={{ opacity: 0, y: 120, rotateX: 18 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: E }}>
        <div className="ide">
          <div className="ide-tb"><i /><i /><i /><div className="ide-tabs"><span className="on">rank.ts</span><span>preview ↗</span></div><em className="mono">{trade.name} · {city}</em></div>
          <div className="ide-g">
            <div className="code mono" aria-label="Code example">
              <div className="ln">{Array.from({ length: lines }).map((_, i) => <span key={i}>{i + 1}</span>)}</div>
              <pre><Typed toks={toks} n={n} /><i className="caret sm" /></pre>
            </div>
            <div className="prev">
              <div className="pv-q"><span className="mono">⌕</span>{trade.query} in {city.toLowerCase()}<em>Near {city}, AZ</em></div>
              <div className="pv-map" aria-hidden>
                <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice"><rect width="400" height="140" fill="#17171B" /><path d="M-10 96C90 66 170 126 410 46" stroke="#26262c" strokeWidth="14" fill="none" /><path d="M150-10 180 150" stroke="#222227" strokeWidth="9" /><path d="M-10 30 410 20" stroke="#222227" strokeWidth="6" /><path d="M260-10 240 150" stroke="#1f1f24" strokeWidth="5" /><path d="M-10 96C90 66 170 126 410 46" stroke="rgba(233,118,58,.35)" strokeWidth="2" fill="none" /></svg>
                <span className="pp" style={{ left: '22%', top: '40%' }}><Pin c="#5b5b63" /></span><span className="pp" style={{ left: '70%', top: '30%' }}><Pin c="#5b5b63" /></span><span className="pp" style={{ left: '58%', top: '70%' }}><Pin c="#5b5b63" /></span>
                <motion.span className="pp me" animate={ran ? { left: '44%', top: '52%', scale: 1.25 } : { left: '88%', top: '78%', scale: .8 }} transition={{ duration: 1, ease: E }}><Pin c="#E9763A" /></motion.span>
              </div>
              <div className="pv-l">
                {rows.map((r, i) => (
                  <motion.div layout key={String(r)} transition={{ duration: .9, ease: E }} className={'pv-r' + (r === 'you' ? ' me' : '')}>
                    <span className="nn">{r === 'you' ? (ran ? 1 : 7) : i + 1}</span>
                    <span className="tt"><b>{r === 'you' ? 'Your Business' : comp[r as number]}</b><small><span className="st"><Star /></span>{r === 'you' ? (ran ? '4.9 · Open now' : 'Not in the top 3') : ['4.6 · Open now', '4.4 · Closes 6 PM', '4.3 · Open now'][r as number]}</small></span>
                    <span className="cl">Call</span>
                  </motion.div>
                ))}
              </div>
              <div className={'pv-st mono' + (ran ? ' ok' : '')}>{ran ? `✓ compiled · Your Business is #1 in the ${city} map pack` : n > 0 ? '● compiling…' : '○ waiting for input'}</div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="tick" aria-hidden><div className="tick-tr">{[0, 1].map(k => <div key={k} className="tick-g">{CITIES.map(c => <span key={c}>{c}<b className="mono">&lt;/&gt;</b></span>)}<span>Arizona businesses only<b className="mono">&lt;/&gt;</b></span><span>Local SEO from $875 a month<b className="mono">&lt;/&gt;</b></span></div>)}</div></div>
    </section>
  );
}
