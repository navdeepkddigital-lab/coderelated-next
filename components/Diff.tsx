'use client';
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, useSpring } from 'framer-motion';
import { useStore } from '@/lib/store';

const E = [0.16, 1, 0.3, 1] as const;
const FLOW = ['Search', 'Google shows 3', 'They compare', 'They call one'];

/* "Top three, or invisible": a pinned results ladder. Scrolling moves Your Business
   from #7 (below the fold, blurred, invisible) up to #1. Everything under the fold
   literally fades and blurs out; the top three sit in a warm attention glow. */
export default function Diff() {
  const { trade, city } = useStore();
  const T = trade.short.replace(/^\w/, c => c.toUpperCase());
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [pos, setPos] = useState(7);
  useMotionValueEvent(scrollYProgress, 'change', v => {
    const steps = [7, 6, 5, 4, 3, 2, 1];
    const k = Math.min(steps.length - 1, Math.max(0, Math.floor(((v - .12) / .7) * steps.length)));
    const p = v < .12 ? 7 : steps[k]; setPos(o => (o === p ? o : p));
  });
  const meter = useSpring(useTransform(scrollYProgress, [.12, .82], [0, 1], { clamp: true }), { stiffness: 120, damping: 24 });
  const meterH = useTransform(meter, v => `${v * 100}%`);

  const comp = [`Desert Ridge ${T}`, `Valley ${T} Co.`, `Saguaro ${T} Pros`, `Sonoran ${T}`, `Camelback ${T} Group`, `Copper State ${T}`, `Mesa ${T} Bros`];
  const rows: string[] = [...comp]; rows.splice(pos - 1, 0, 'YOU');
  const stage = pos > 3 ? (pos > 5 ? 0 : 1) : pos > 1 ? 2 : 3;

  return (
    <section className="sec diff rk" id="problem" ref={ref} aria-labelledby="pb-h">
      <div className="rk-pin">
        <div className="wrap rk-g">
          <div className="rk-l">
            <span className="kicker"><b>02</b> map-pack.diff · the problem</span>
            <motion.h2 id="pb-h" className="rk-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
              {['Top', 'three,'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
              <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .2, ease: E }}>or invisible.</motion.span></span>
            </motion.h2>
            <p className="rk-lead">When people need a service, they start with a search. Google shows a small map with only three businesses, called the map pack. Most people pick one of those three and call. If you are not in the top three, they never see you. Our job is to put you there.</p>
            <div className="rk-st">
              <div><b>3</b><span>businesses Google shows in the map pack</span></div>
              <div><b>14</b><span>Arizona cities we cover</span></div>
              <div><b>1</b><span>goal: more calls for your business</span></div>
            </div>
          </div>

          <div className="rk-r">
            <div className="rk-card">
              <div className="rk-top">
                <div className="rk-q"><b>G</b><span>{trade.query} near me</span><em className="mono">{city}, AZ</em></div>
                <div className="rk-meter" aria-hidden><span className="mono">rank</span><div className="trk"><motion.i style={{ height: meterH }} /></div><b className={pos <= 3 ? 'ok' : ''}>#{pos}</b></div>
              </div>
              <div className="rk-list">
                <div className="rk-heat" aria-hidden />
                {rows.map((r, i) => {
                  const n = i + 1; const you = r === 'YOU'; const below = n > 3;
                  const fade = below ? Math.min(1, (n - 3) / 4) : 0;
                  return (
                    <motion.div layout key={r} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className={'rk-row' + (you ? ' you' : '') + (below ? ' below' : '')}
                      style={{ opacity: you ? 1 : 1 - fade * .75, filter: you ? 'none' : `blur(${fade * 3.5}px)` }}>
                      <span className="n mono">{n}</span>
                      <span className="nm">{you ? 'Your Business' : r}</span>
                      <span className="att" aria-hidden><i style={{ width: `${Math.max(4, 100 - (n - 1) * 26)}%` }} /></span>
                      <span className="meta mono">{you ? (pos <= 3 ? '★ 4.9 · Call' : 'not shown · 0 calls') : `★ ${(4.7 - i * .08).toFixed(1)}`}</span>
                    </motion.div>
                  );
                }).reduce<React.ReactNode[]>((acc, el, i) => { acc.push(el); if (i === 2) acc.push(<div key="fold" className="rk-fold mono"><span>the fold · 9 in 10 people stop reading here</span></div>); return acc; }, [])}
              </div>
              <div className={'rk-foot mono' + (pos <= 3 ? ' ok' : '')}>
                <span>{pos <= 3 ? '+ 1 insertion: you, in the top three' : `- you are #${pos}, below the fold`}</span>
                <span>{pos <= 3 ? 'calls ▲' : 'calls —'}</span>
              </div>
            </div>
            <div className="rk-flow">{FLOW.map((s, i) => <div key={s} className={i <= stage ? 'on' : ''}><span className="mono">0{i + 1}</span>{s}</div>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
