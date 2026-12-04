'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MODULES } from '@/lib/data';
import { useStore, modById, recommend } from '@/lib/store';
import { Arrow } from './icons';

const AIS = [
  { g: '<', t: 'Get found', d: 'We move your business up in Google Maps and Google search, for the words your customers type.' },
  { g: '/', t: 'Fast website', d: 'Google ranks fast, easy websites higher. Customers stay on them longer, too.' },
  { g: '>', t: 'More calls', d: 'Visitors only matter when they call or fill in a form. We make that easy, and track where every lead came from.' },
];

export default function Stack() {
  const { cart, toggle, trade, city, setCartOpen } = useStore();
  const r = recommend(cart);
  const slug = `${trade.short}-${city}`.toLowerCase().replace(/[^a-z]+/g, '-');
  const E = [0.16, 1, 0.3, 1] as const;
  const [part, setPart] = useState(0);
  const [last, setLast] = useState<{ id: string; on: boolean } | null>(null);
  return (
    <section className="sec light stack mxs" id="stack" aria-labelledby="sk-h">
      <div className="wrap">
        <header className="mx-hd">
          <span className="kicker"><b>04</b> services.tsx · what we do</span>
          <motion.h2 id="sk-h" className="mx-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
            {['Our', 'name', 'is', 'the', 'method.'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .05, ease: E }}>{w}</motion.span></span>)}
            <span className="wm sl"><motion.span className="mono mx-br" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .3, ease: E }}>&lt; get found / fast site &gt; calls</motion.span></span>
          </motion.h2>
          <p className="mx-lead">Code Related works in three parts, and they read like the brackets in our name. Add the modules you want to your stack. We will tell you which plan fits and check it in your free audit.</p>
        </header>
        <div className="sk mx">
          <div className="mx-acc" role="tablist" aria-label="Three parts">
            {AIS.map((a, ai) => {
              const open = ai === part; const mods = MODULES.filter(m => m.aisle === a.g);
              const n = mods.filter(m => cart.includes(m.id)).length;
              return (
                <motion.div key={a.g} layout className={'mx-p' + (open ? ' open' : '')} onClick={() => setPart(ai)} role="tab" aria-selected={open} transition={{ type: 'spring', stiffness: 170, damping: 26 }} data-cursor={open ? undefined : 'Open'}>
                  <motion.span layout="position" className="mx-g mono" aria-hidden>{a.g}</motion.span>
                  {!open && <div className="mx-v"><b>{a.t}</b><span className="mono">Part {ai + 1} · {n}/{mods.length}</span></div>}
                  {open && (
                    <motion.div className="mx-body" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .5, delay: .15, ease: E }}>
                      <span className="mono mx-n">Part {ai + 1} · {mods.length} modules · {n} in your stack</span>
                      <h3>{a.t}</h3><p>{a.d}</p>
                      <ul className="mx-list">
                        {mods.map(m => {
                          const on = cart.includes(m.id);
                          return (
                            <li key={m.id} className={on ? 'on' : ''}>
                              <button onClick={e => { e.stopPropagation(); toggle(m.id); setLast({ id: m.id, on: !on }); }} aria-pressed={on} data-cursor={on ? 'Remove' : 'Add'}>
                                <span className="sw" aria-hidden><i /></span>
                                <span className="tx"><b>{m.name}</b><em className="mono">{m.pkg}</em></span>
                                <span className="sp">{m.spec.map(x => <small key={x}>{x}</small>)}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
          <div className="sk-r">
            <div className="pj">
              <div className="pj-tb mono"><span>package.json</span><em>{cart.length} deps</em></div>
              <div className={'mx-term mono' + (last ? (last.on ? ' add' : ' rm') : '')}>
                <AnimatePresence mode="wait">
                  <motion.span key={last ? last.id + String(last.on) : 'idle'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3 }}>
                    {last ? (last.on ? `$ npm i ${modById(last.id).pkg}  ✓ installed` : `$ npm rm ${modById(last.id).pkg}  ✓ removed`) : '$ toggle a module to install it'}
                  </motion.span>
                </AnimatePresence>
              </div>
              <pre className="pj-c mono">
                <span className="p">{'{'}</span>{'\n'}
                {'  '}<span className="k">"name"</span>: <span className="s">"{slug}-growth"</span>,{'\n'}
                {'  '}<span className="k">"market"</span>: <span className="s">"{city}, AZ"</span>,{'\n'}
                {'  '}<span className="k">"dependencies"</span>: <span className="p">{'{'}</span>{'\n'}
                <AnimatePresence initial={false}>
                  {cart.map((id, i) => (
                    <motion.span key={id} className="dep" initial={{ opacity: 0, height: 0, backgroundColor: 'rgba(127,212,155,.25)' }} animate={{ opacity: 1, height: 'auto', backgroundColor: 'rgba(127,212,155,0)' }} exit={{ opacity: 0, height: 0, backgroundColor: 'rgba(255,122,107,.25)' }} transition={{ duration: .6 }}>
                      {'    '}<span className="k">"{modById(id).pkg}"</span>: <span className="s">"^1.0.0"</span>{i < cart.length - 1 ? ',' : ''}{'\n'}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {'  '}<span className="p">{'}'}</span>,{'\n'}
                {'  '}<span className="k">"contract"</span>: <span className="s">"month-to-month"</span>{'\n'}
                <span className="p">{'}'}</span>
              </pre>
              <div className="pj-f">
                <div className="pj-row"><span className="mono">$ npm run plan</span></div>
                <div className="pj-pl"><span>Plan that fits</span><b>{r.plan}</b></div>
                <div className="pj-pr"><span>from</span><motion.b key={r.price} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>${r.price.toLocaleString()}</motion.b><small>/mo</small></div>
                <a href="#checkout" className="btn pri" data-cursor="Checkout">Check out · free audit<i><Arrow /></i></a>
                <button className="pj-v mono" onClick={() => setCartOpen(true)}>view stack ({cart.length}) →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
