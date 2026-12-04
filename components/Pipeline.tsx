'use client';
import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useTransform } from 'framer-motion';
import Burst from './Burst';

const JOBS = [
  { id: 'audit', n: 'Audit', d: 'We check your website, your Google listing and where you rank.', get: 'A free report of what is holding you back', t: '0:42' },
  { id: 'optimize', n: 'Optimize', d: 'We fix the problems: slow pages, missing pages and the wrong words.', get: 'A faster site with pages for what people search', t: '3w' },
  { id: 'relate', n: 'Relate', d: 'We make your name, address and phone match on Google, Maps and every directory.', get: 'One clear listing everywhere', t: '2w' },
  { id: 'grow', n: 'Grow', d: 'Every month we show you your calls, leads and rankings, and what we will do next.', get: 'A simple monthly report', t: '∞' },
];
const LOGS: string[][] = [
  ['→ scanning yourbusiness.com · 48 pages', '→ checking 11 Valley cities', '✕ Google cannot read the business details · high', '✕ Pages take 4.8 s to open on a phone · high', '! Two Google listings for one business · medium', '! No pages for Mesa, Gilbert, Chandler · medium', '· 12 directory listings with the wrong phone · low', '✓ audit complete · 5 issues found, 2 urgent'],
  ['→ electrician scottsdale   /scottsdale      14 → 3', '→ electrician near me     /                22 → 6', '→ panel upgrade scottsdale /panel-upgrade  31 → 5', '+ emergency electrician mesa  /mesa      new → 8', '+ ev charger install phoenix /ev-charger new → 11', '✓ mobile load 4.8 s → 1.9 s', '✓ site health 62 → 94'],
  ['→ Google Business Profile  wrong phone → synced', '→ Apple Maps               missing → synced', '→ Bing Places              wrong phone → synced', '→ Yelp                     wrong phone → synced', '→ Facebook · BBB · Nextdoor · TripAdvisor → synced', '✓ one consistent profile · 8 of 8 listings'],
  ['→ report · November', '✓ calls        +38%', '✓ directions   +24%', '✓ form leads   +31%', '✓ Google 3-pack · Scottsdale · #1', '→ next month: Gilbert city page, review push'],
];
const ART = [
  ['Site health', '62', '94'], ['Mobile load', '4.8 s', '1.9 s'], ['City pages', '1', '11'], ['Listings synced', '0 / 8', '8 / 8'],
];

const HASH = ['a1f3c9e', '7d02b4a', 'c5e81f0', '9b4d2e7'];
const E = [0.16, 1, 0.3, 1] as const;
const sev = (l: string) => (l[0] === '✕' ? 'high' : l[0] === '!' ? 'medium' : l[0] === '·' ? 'low' : '');

function Ring({ v }: { v: number }) {
  const C = 2 * Math.PI * 54;
  return (
    <div className="gp-ring">
      <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" className="t" /><motion.circle cx="60" cy="60" r="54" className="f" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - v / 100) }} transition={{ duration: 1.4, ease: E }} /></svg>
      <b>{v}</b><span className="mono">site health</span>
    </div>
  );
}

function Panel({ j }: { j: number }) {
  if (j === 0) {
    const issues = LOGS[0].filter(l => sev(l));
    return (
      <div className="gp-a">
        <Ring v={62} />
        <ul className="gp-iss">{issues.map((l, i) => <motion.li key={l} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .2 + i * .12, duration: .5, ease: E }}><span className={'sv ' + sev(l)}>{sev(l)}</span>{l.slice(2).replace(/ · (high|medium|low)$/, '')}</motion.li>)}</ul>
      </div>
    );
  }
  if (j === 1) {
    const rows = LOGS[1].filter(l => /→ \d+$|→ \d+\s*$/.test(l) || /new → \d+/.test(l)).map(l => { const m = l.match(/^[→+]\s+(.+?)\s+(\/\S*)\s+(\S+)\s+→\s+(\d+)/); return m ? { kw: m[1], pg: m[2], a: m[3], b: m[4] } : null; }).filter(Boolean) as { kw: string; pg: string; a: string; b: string }[];
    return (
      <div className="gp-b">
        <table className="gp-kw"><thead><tr><th>keyword</th><th>page</th><th>rank</th></tr></thead>
          <tbody>{rows.map((r, i) => <motion.tr key={r.kw} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + i * .1 }}><td>{r.kw}</td><td className="mono">{r.pg}</td><td className="mono"><s>{r.a}</s> <b>▲ {r.b}</b></td></motion.tr>)}</tbody></table>
        <div className="gp-bars">
          <div><span className="mono">mobile load</span><div className="br"><motion.i initial={{ width: '96%' }} animate={{ width: '38%' }} transition={{ duration: 1.4, delay: .3, ease: E }} /></div><b>4.8 s → 1.9 s</b></div>
          <div><span className="mono">site health</span><div className="br"><motion.i className="g" initial={{ width: '62%' }} animate={{ width: '94%' }} transition={{ duration: 1.4, delay: .4, ease: E }} /></div><b>62 → 94</b></div>
        </div>
      </div>
    );
  }
  if (j === 2) {
    const dirs = [['Google Business Profile', 'wrong phone'], ['Apple Maps', 'missing'], ['Bing Places', 'wrong phone'], ['Yelp', 'wrong phone'], ['Facebook · BBB · Nextdoor · TripAdvisor', 'out of date']];
    return (
      <div className="gp-c">
        {dirs.map((d, i) => (
          <motion.div key={d[0]} className="gp-dir" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .08 }}>
            <span className="lg">{d[0][0]}</span><b>{d[0]}</b>
            <motion.em className="st" initial={{ background: 'rgba(255,122,107,.14)', color: '#ff8a7a' }} animate={{ background: 'rgba(127,212,155,.14)', color: '#7fd49b' }} transition={{ delay: .5 + i * .35, duration: .4 }}>
              <motion.span initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: .5 + i * .35, duration: .2 }}>{d[1]}</motion.span>
              <motion.span className="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 + i * .35 }}>synced ✓</motion.span>
            </motion.em>
          </motion.div>
        ))}
        <p className="mono gp-sum">✓ one consistent profile · 8 of 8 listings</p>
      </div>
    );
  }
  const bars = [['Calls', 38], ['Directions', 24], ['Form leads', 31]] as const;
  return (
    <div className="gp-d">
      <span className="gp-badge mono">● Google 3-pack · Scottsdale · #1</span>
      {bars.map(([n, v], i) => <div key={n} className="gp-gr"><span>{n}</span><div className="br"><motion.i initial={{ width: 0 }} animate={{ width: `${v * 2.2}%` }} transition={{ delay: .2 + i * .15, duration: 1.2, ease: E }} /></div><b className="mono">+{v}%</b></div>)}
      <p className="mono gp-next">→ next month: Gilbert city page, review push</p>
    </div>
  );
}

export default function Pipeline() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [j, setJ] = useState(0); const [fire, setFire] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', v => { const n = Math.min(3, Math.floor(v * 4.0001)); setJ(o => { if (o !== n && n === 3) setFire(f => f + 1); return n; }); });
  const headY = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const go = (i: number) => { const el = ref.current; if (!el) return; const y = el.offsetTop + ((i + .5) / 4) * (el.offsetHeight - innerHeight); const l = (window as any).__lenis; l ? l.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); };
  return (
    <section className="sec pipe gp" id="pipeline" ref={ref} aria-labelledby="pp-h">
      <div className="gp-pin">
        <div className="wrap gp-g">
          <div className="gp-l">
            <span className="kicker"><b>05</b> process.yml · how we work</span>
            <motion.h2 id="pp-h" className="gp-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
              {['Four', 'simple', 'steps.'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
              <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .22, ease: E }}>Shipped like code.</motion.span></span>
            </motion.h2>
            <p className="gp-lead">This is what happens after you say yes. Watch the four steps run on a sample Scottsdale electrician.</p>
            <ol className="gp-git">
              <span className="gp-rail" aria-hidden><motion.i style={{ height: headY }} /></span>
              {JOBS.map((x, i) => (
                <li key={x.id} className={i === j ? 'on' : i < j ? 'done' : ''} onClick={() => go(i)}>
                  <span className="nd" aria-hidden>{i < j ? '✓' : ''}</span>
                  <div className="cm">
                    <div className="mono hd"><span className="hs">{HASH[i]}</span>{i === j && <span className="head">HEAD → main</span>}<em>{x.t}</em></div>
                    <b>{`0${i + 1} · ${x.n}`}</b>
                    <AnimatePresence initial={false}>{i === j && (
                      <motion.div className="mx" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .45, ease: E }}>
                        <p>{x.d}</p><span className="mono get">you get · {x.get}</span>
                      </motion.div>)}</AnimatePresence>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="gp-r">
            <div className="gp-card">
              <Burst fire={fire} />
              <div className="gp-tb mono"><span><i />report · scottsdale electrician</span><span>$ coderelated run {JOBS[j].id}</span><em className={j === 3 ? 'g' : ''}>{j === 3 ? 'passing' : 'running'}</em></div>
              <div className="gp-body"><AnimatePresence mode="wait"><motion.div key={j} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }} transition={{ duration: .45, ease: E }}><Panel j={j} /></motion.div></AnimatePresence></div>
              <div className="gp-arts">{ART.map(a => <div key={a[0]}><span className="mono">{a[0]}</span><s>{a[1]}</s><b>{a[2]}</b></div>)}</div>
              <p className="mono gp-note">Sample numbers from an example audit.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
