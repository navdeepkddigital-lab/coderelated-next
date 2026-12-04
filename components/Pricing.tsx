'use client';
import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PLANS, PHONE, PHONE_HREF } from '@/lib/data';
import { Arrow, Check } from './icons';
import ShaderBg from './ShaderBg';
import Odo from './Odo';

const E = [0.16, 1, 0.3, 1] as const;
const SKIN = ['silver', 'copper', 'black'];

/* Membership cards: each plan is a metal card. The chosen one comes to the front of the deck;
   switching Local/Organic flips the whole deck. Pointer moves tilt the card and slide a holo sheen. */
function Card({ plan, kind, i, tier, flip, onPick }: { plan: any; kind: 'local' | 'seo'; i: number; tier: number; flip: number; onPick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const off = i - tier; const a = Math.abs(off);
  const mv = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || off !== 0) return; const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(.5 - y) * 14}deg`); el.style.setProperty('--ry', `${(x - .5) * 18}deg`);
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
  };
  const out = () => { const el = ref.current; if (!el) return; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  return (
    <motion.button ref={ref} className={'mb-card ' + SKIN[i] + (off === 0 ? ' front' : '')} onClick={onPick} onPointerMove={mv} onPointerLeave={out}
      animate={{ x: off * 70, y: a * 22, rotate: off * 7, scale: 1 - a * .08, rotateY: flip * 360, zIndex: 10 - a, opacity: a > 1 ? .7 : 1 }}
      transition={{ type: 'spring', stiffness: 140, damping: 20 }} aria-label={`${plan.name} plan`} aria-pressed={off === 0} data-cursor={off === 0 ? undefined : 'Pick'}>
      <span className="mb-in">
        <span className="mb-holo" aria-hidden />
        <span className="mb-top"><span className="mono mb-brand">&lt;CODE<b>/</b>RELATED&gt;</span><span className="mono mb-kind">{kind === 'local' ? 'LOCAL SEO' : 'ORGANIC SEO'}</span></span>
        <span className="mb-chip" aria-hidden><i /><i /><i /></span>
        <span className="mb-nfc" aria-hidden>)))</span>
        <span className="mb-name">{plan.name}</span>
        <span className="mb-price mono">${plan.price.toLocaleString()}<small>/mo</small></span>
        <span className="mb-foot mono"><span>{plan.kw}</span><span>MONTH-TO-MONTH</span></span>
        {plan.pop && <span className="mb-pop mono">most popular</span>}
      </span>
    </motion.button>
  );
}

export default function Pricing() {
  const [t, setT] = useState<'local' | 'seo'>('local');
  const [tier, setTier] = useState(1);
  const [flip, setFlip] = useState(0);
  const plan: any = PLANS[t][tier];
  const switchKind = (k: 'local' | 'seo') => { if (k === t) return; setFlip(f => f + 1); setTimeout(() => setT(k), 260); };

  return (
    <section className="sec price mb" id="pricing" aria-labelledby="pr-h">
      <ShaderBg />
      <div className="wrap">
        <header className="mb-hd">
          <span className="kicker"><b>07</b> pricing.json</span>
          <motion.h2 id="pr-h" className="mb-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
            {['No', 'contracts.'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
            <span className="wm sl"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .2, ease: E }}>Cancel anytime.</motion.span></span>
          </motion.h2>
          <p className="mb-lead">Simple monthly plans. Start small, move up when you are ready, or stop any month. Pick a card to see what is inside.</p>
        </header>

        <div className="mb-g">
          <div className="mb-stage">
            <div className="mb-type mono" role="tablist" aria-label="Plan type">
              {(['local', 'seo'] as const).map(k => (
                <button key={k} role="tab" aria-selected={t === k} className={t === k ? 'on' : ''} onClick={() => switchKind(k)}>
                  {t === k && <motion.i layoutId="mb-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}<span>{k === 'local' ? 'Local SEO' : 'Organic SEO'}</span>
                </button>
              ))}
            </div>
            <div className="mb-deck">
              {PLANS[t].map((p: any, i: number) => <Card key={i} plan={p} kind={t} i={i} tier={tier} flip={flip} onPick={() => setTier(i)} />)}
              <span className="mb-floor" aria-hidden />
            </div>
            <div className="mb-dots" role="tablist" aria-label="Plan tier">
              {PLANS[t].map((p: any, i: number) => <button key={i} role="tab" aria-selected={i === tier} className={i === tier ? 'on' : ''} onClick={() => setTier(i)}>{p.name}</button>)}
            </div>
          </div>

          <div className="mb-sheet">
            <div className="mono mb-sh-t"><span>{t === 'local' ? 'Local SEO' : 'Organic SEO'} / {plan.name}</span>{plan.pop && <em>most popular</em>}</div>
            <div className="mb-big"><small>$</small><Odo value={plan.price.toLocaleString()} /><em>/mo</em></div>
            <p className="mb-sub">{plan.sub}</p>
            <span className="mb-kw mono">{plan.kw}</span>
            <AnimatePresence mode="wait">
              <motion.ul key={t + tier} className="mb-items" initial="h" animate="s" exit="h">
                {plan.items.map((x: string, i: number) => (
                  <motion.li key={x} variants={{ h: { opacity: 0, x: 14 }, s: { opacity: 1, x: 0, transition: { delay: i * .06, duration: .4, ease: E } } }}><i><Check /></i>{x}</motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
            <div className="mb-cta">
              <a href="#checkout" className="btn pri">Start with {plan.name}<i><Arrow /></i></a>
              <a href={PHONE_HREF} className="btn gho">Call {PHONE}</a>
            </div>
            <span className="mono mb-f">No contract. Cancel anytime. Money-back guarantee.</span>
          </div>
        </div>

        <div className="pr-perks">
          {[['Dedicated account manager', 'One person who knows your business'], ['Exclusive client dashboard', 'Your results in one place'], ['Rankings in 2 to 4 months', 'Typical time to first results'], ['100% money-back guarantee', 'No hassle refund']].map(x => <div key={x[0]}><b>{x[0]}</b><span>{x[1]}</span></div>)}
        </div>
        <div className="pr-help"><p>Not sure which plan fits? Tell us your business and city, and we will recommend one. No pressure.</p><div className="ctas"><a href={PHONE_HREF} className="btn gho">Call {PHONE}</a><a href="#checkout" className="btn pri">Get a free audit<i><Arrow /></i></a></div></div>
      </div>
    </section>
  );
}
