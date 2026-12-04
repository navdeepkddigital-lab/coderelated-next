'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { FAQ, PHONE, PHONE_HREF, EMAIL } from '@/lib/data';
import { Phone, Arrow, Check } from './icons';

const E = [0.16, 1, 0.3, 1] as const;
type Msg = { id: number; who: 'me' | 'cr'; q: number; t: string };

const azNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Phoenix' }));
const stamp = () => azNow().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/* Typing bubble first, then the answer arrives word by word with a soft blur-in. */
function Answer({ text, onDone }: { text: string; onDone: () => void }) {
  const words = text.split(' ');
  const [n, setN] = useState(0); const [typing, setTyping] = useState(true);
  useEffect(() => { const a = setTimeout(() => setTyping(false), 850); return () => clearTimeout(a); }, []);
  useEffect(() => {
    if (typing) return;
    if (n >= words.length) { onDone(); return; }
    const id = setTimeout(() => setN(v => v + 1), 26);
    return () => clearTimeout(id);
  }, [typing, n, words.length, onDone]);
  if (typing) return <span className="fq-dots" aria-label="typing"><i /><i /><i /></span>;
  return <>{words.slice(0, n).map((w, i) => <span className="fq-w" key={i}>{w} </span>)}<span className="fq-caret" /></>;
}

function useOffice() {
  const [s, setS] = useState<{ open: boolean; time: string } | null>(null);
  useEffect(() => {
    const f = () => { const az = azNow(); const m = az.getHours() * 60 + az.getMinutes(); const d = az.getDay(); setS({ open: d >= 1 && d <= 5 && m >= 540 && m < 990, time: az.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) }); };
    f(); const i = setInterval(f, 1000); return () => clearInterval(i);
  }, []);
  return s;
}

/* Small ring that fills as more questions get answered. */
function Ring({ v, max }: { v: number; max: number }) {
  const r = 15, c = 2 * Math.PI * r;
  return (
    <span className="fq-ring" title={`${v} of ${max} answered`}>
      <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r={r} className="bg" /><motion.circle cx="18" cy="18" r={r} className="fg" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - v / max) }} transition={{ duration: .9, ease: E }} /></svg>
      <b className="mono">{v}<small>/{max}</small></b>
    </span>
  );
}

export default function Readme() {
  const cats = ['All', ...Array.from(new Set(FAQ.map(f => f.c)))];
  const count = (c: string) => c === 'All' ? FAQ.length : FAQ.filter(f => f.c === c).length;
  const [cat, setCat] = useState('All');
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 1, who: 'me', q: 0, t: '' }, { id: 2, who: 'cr', q: 0, t: '' }]);
  const [busy, setBusy] = useState(false); const [done, setDone] = useState<Record<number, boolean>>({ 2: true });
  const [vote, setVote] = useState<Record<number, boolean>>({});
  const box = useRef<HTMLDivElement>(null);
  const office = useOffice();
  const asked = new Set(msgs.filter(m => m.who === 'me').map(m => m.q));
  const list = FAQ.map((f, i) => ({ ...f, i })).filter(f => (cat === 'All' || f.c === cat));
  const last = msgs[msgs.length - 1];
  const related = last && last.who === 'cr' && done[last.id] ? FAQ.map((f, i) => ({ ...f, i })).filter(f => f.c === FAQ[last.q].c && !asked.has(f.i)).slice(0, 2) : [];

  useEffect(() => { const t = stamp(); setMsgs(m => m.map(x => x.t ? x : { ...x, t })); }, []);
  const ask = useCallback((i: number) => {
    if (busy) return; setBusy(true);
    const t = stamp();
    setMsgs(m => { const id = m.length ? m[m.length - 1].id + 1 : 1; return [...m, { id, who: 'me', q: i, t }, { id: id + 1, who: 'cr', q: i, t }]; });
  }, [busy]);
  const reset = () => { if (busy) return; setMsgs([]); setDone({}); setVote({}); };
  useEffect(() => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }, [msgs, done]);

  /* spotlight that follows the pointer across the chat window */
  const mx = useMotionValue(-400), my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 220, damping: 30 }), sy = useSpring(my, { stiffness: 220, damping: 30 });
  const glow = useMotionTemplate`radial-gradient(420px circle at ${sx}px ${sy}px, rgba(233,118,58,.14), transparent 60%)`;

  return (
    <section className="sec light readme fq" id="readme" aria-labelledby="fq-h">
      <div className="fq-aura" aria-hidden><i /><i /></div>
      <div className="wrap fq-g">
        <div className="fq-l">
          <span className="kicker"><b>08</b> README.md · FAQ</span>
          <motion.h2 id="fq-h" className="fq-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
            {['Good', 'questions.'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
            <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .2, ease: E }}>Straight answers.</motion.span></span>
          </motion.h2>
          <p className="fq-lead">About pricing, results and how we work. Cannot find yours? Ask us directly, Monday to Friday, 9:00 to 4:30.</p>

          <div className="fq-stats">
            <div><b>{FAQ.length}</b><span className="mono">straight answers</span></div>
            <div><b>{cats.length - 1}</b><span className="mono">topics</span></div>
            <div><b>0</b><span className="mono">long contracts</span></div>
          </div>

          <div className={'fq-contact' + (office?.open ? ' on' : '')}>
            <div className="fq-ct-top">
              <span className="fq-faces" aria-hidden><i>CR</i><i>SEO</i><i>WEB</i></span>
              <span className="fq-st mono"><i />{office === null ? 'Arizona time' : office.open ? 'Open now · a real person answers' : 'Closed now · we call back next business morning'}</span>
            </div>
            <a href={PHONE_HREF} className="fq-ph"><span className="ic"><Phone /><em /></span><span><b>{PHONE}</b><small className="mono">Mon–Fri · 9:00–4:30 Arizona time</small></span><span className="go"><Arrow /></span></a>
            <div className="fq-ct-foot mono">
              <a href={`mailto:${EMAIL}`} className="fq-em">{EMAIL} →</a>
              <span className="fq-clock">PHX {office?.time ?? '--:--'}</span>
            </div>
          </div>
        </div>

        <motion.div className="fq-chat" initial={{ opacity: 0, y: 40, rotateX: 8 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: 1.2, ease: E }}
          onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); }}
          onPointerLeave={() => { mx.set(-400); my.set(-400); }}>
          <span className="fq-rim" aria-hidden />
          <motion.span className="fq-spot" style={{ background: glow }} aria-hidden />
          <div className="fq-top">
            <span className="fq-av mono">CR<i /></span>
            <div className="fq-who"><b>Code Related team <span className="fq-ok"><Check /></span></b><small className="mono">{busy ? 'typing…' : 'Phoenix, AZ · usually answers right away'}</small></div>
            <Ring v={asked.size} max={FAQ.length} />
            <a href={PHONE_HREF} className="fq-call" aria-label={`Call ${PHONE}`}><Phone /></a>
          </div>

          <div className="fq-msgs" ref={box} aria-live="polite">
            <div className="fq-day mono"><span>Today · Arizona time</span></div>
            <div className="fq-row cr"><span className="fq-mini mono">CR</span><div className="fq-b cr">Hi! Tap any question below and I will answer it straight.</div></div>
            <AnimatePresence initial={false}>
              {msgs.map((m, k) => {
                const isLastCr = m.who === 'cr' && k === msgs.length - 1;
                return (
                  <motion.div key={m.id} className={'fq-row ' + m.who} layout="position" initial={{ opacity: 0, y: 18, scale: .96, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .5, ease: E }}>
                    {m.who === 'cr' && <span className="fq-mini mono">CR</span>}
                    <div className={'fq-b ' + m.who + (m.who === 'cr' && !done[m.id] ? ' live' : '')}>
                      {m.who === 'me' ? FAQ[m.q].q : done[m.id] ? FAQ[m.q].a : <Answer text={FAQ[m.q].a} onDone={() => { setDone(d => ({ ...d, [m.id]: true })); setBusy(false); }} />}
                      {m.who === 'cr' && done[m.id] && (
                        <div className="fq-meta mono">
                          <span className="fq-tag">{FAQ[m.q].c}</span>
                          {isLastCr && (vote[m.id]
                            ? <span className="fq-thx">Thanks, glad it helped</span>
                            : <span className="fq-acts"><button onClick={() => setVote(v => ({ ...v, [m.id]: true }))}>Helpful</button><a href={PHONE_HREF}>Talk it through →</a></span>)}
                        </div>
                      )}
                      {m.who === 'me' && <span className="fq-rd mono">{m.t} · Read <Check /><Check /></span>}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <AnimatePresence>
              {related.length > 0 && !busy && (
                <motion.div className="fq-rel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .5, delay: .2, ease: E }}>
                  <span className="mono">People also ask</span>
                  {related.map(r => <button key={r.i} onClick={() => ask(r.i)}>{r.q}<Arrow /></button>)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="fq-ask">
            <div className="fq-cats-row">
              <div className="fq-cats" role="tablist">
                {cats.map(c => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{cat === c && <motion.i layoutId="fq-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}<span>{c}<sup className="mono">{count(c)}</sup></span></button>)}
              </div>
              {msgs.length > 0 && <button className="fq-clr mono" onClick={reset} disabled={busy}>Clear chat</button>}
            </div>
            <div className="fq-chips">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map(f => (
                  <motion.button layout key={f.i} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ duration: .3, ease: E }}
                    className={asked.has(f.i) ? 'asked' : ''} disabled={busy} onClick={() => ask(f.i)}>
                    {asked.has(f.i) && <Check />}{f.q}
                  </motion.button>
                ))}
              </AnimatePresence>
              {!list.length && <span className="fq-none mono">No match. Call {PHONE} and ask us.</span>}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
