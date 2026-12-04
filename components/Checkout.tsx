'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useStore, modById, recommend } from '@/lib/store';
import { TRADES, CITIES, PHONE, PHONE_HREF, EMAIL } from '@/lib/data';
import { Arrow, Phone, Check } from './icons';
import ShaderBg from './ShaderBg';

const E = [0.16, 1, 0.3, 1] as const;
const CODE: Record<string, string> = { Phoenix: 'PHX', Scottsdale: 'SDL', Tempe: 'TMP', Mesa: 'MSA', Chandler: 'CHD', Gilbert: 'GLB', Glendale: 'GDL', 'Fountain Hills': 'FTH', 'Cave Creek': 'CVC', Carefree: 'CFR', Prescott: 'PRC', Sedona: 'SED', Flagstaff: 'FLG', Tucson: 'TUS' };
const STEPS = [
  { k: 'You', t: 'Who are we talking to?', s: 'Your name and the business we should look up.' },
  { k: 'Reach', t: 'Where do we send the plan?', s: 'A real person in Arizona follows up. No spam, ever.' },
  { k: 'Business', t: 'Tell us where you work.', s: 'Trade, city and website. This is what we audit.' },
  { k: 'Goals', t: 'Last step. What would help most?', s: 'A sentence or two is plenty. Then send it.' },
];

/* One value on the pass. It flips in whenever the value changes. */
function Val({ v, ph = '—' }: { v: string; ph?: string }) {
  return (
    <span className="ap-val">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={v || ph} className={v ? '' : 'ph'} initial={{ y: '-100%', opacity: 0, rotateX: 80 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: '100%', opacity: 0, rotateX: -80 }} transition={{ duration: .45, ease: E }}>{v || ph}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Checkout() {
  const { cart, trade, setTrade, city, setCity, toggle } = useStore();
  const r = recommend(cart);
  const [f, setF] = useState({ name: '', biz: '', phone: '', email: '', zip: '', site: '', goals: '' });
  const [sent, setSent] = useState(false); const [phase, setPhase] = useState<'idle' | 'build' | 'done'>('idle'); const [zipErr, setZipErr] = useState(false);
  const [step, setStep] = useState(0); const [dir, setDir] = useState(1); const [bad, setBad] = useState<string[]>([]);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setBad(b => b.filter(x => x !== k)); if (k === 'zip') setZipErr(false); };
  const ticket = `AZ-${String(CITIES.indexOf(city) + 1).padStart(2, '0')}${String(TRADES.indexOf(trade) + 1).padStart(2, '0')}`;
  const filled = Object.values(f).filter(Boolean).length;
  const firstInput = useRef<HTMLDivElement>(null);

  const check = (s: number) => {
    const miss: string[] = [];
    if (s === 0) { if (!f.name.trim()) miss.push('name'); if (!f.biz.trim()) miss.push('biz'); }
    if (s === 1) { if (!f.phone.trim()) miss.push('phone'); if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) miss.push('email'); }
    if (s === 2 && f.zip && !/^8[56]\d{3}$/.test(f.zip.trim())) { setZipErr(true); miss.push('zip'); }
    setBad(miss); return miss.length === 0;
  };
  const go = (n: number) => { if (n > step) { for (let s = step; s < n; s++) if (!check(s)) { setStep(s); return; } } else setBad([]); setDir(n > step ? 1 : -1); setStep(n); };
  useEffect(() => { const t = setTimeout(() => firstInput.current?.querySelector<HTMLInputElement>('input,textarea')?.focus({ preventScroll: true }), 450); return () => clearTimeout(t); }, [step]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) { go(step + 1); return; }
    for (let s = 0; s < 3; s++) if (!check(s)) { setDir(-1); setStep(s); return; }
    setZipErr(false);
    const body = [`Name: ${f.name}`, `Business: ${f.biz}`, `Phone: ${f.phone}`, `Email: ${f.email}`, `Industry: ${trade.name}`, `City: ${city}, AZ`, `ZIP: ${f.zip}`, `Website: ${f.site}`, `Interested in: ${cart.map(id => modById(id).name).join(', ') || 'Not sure yet'}`, `Plan that fits: ${r.plan}`, '', `Goals: ${f.goals}`].join('\n');
    setPhase('build');
    setTimeout(() => { setPhase('done'); location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Free Arizona audit request: ' + (f.biz || trade.name) + ', ' + city)}&body=${encodeURIComponent(body)}`; setSent(true); }, 1600);
  };

  /* pass tilts toward the pointer, with a moving holographic sheen */
  const px = useMotionValue(.5), py = useMotionValue(.5);
  const rx = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 150, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 150, damping: 20 });
  const sheen = useTransform(px, [0, 1], ['0%', '100%']);

  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className={'ap-in' + (f[k] ? ' has' : '') + (bad.includes(k) ? ' bad' : '')}>
      <input value={f[k]} onChange={up(k)} placeholder=" " {...props} />
      <span>{label}</span>
      {f[k] && !bad.includes(k) && <i className="ok"><Check /></i>}
    </label>
  );

  return (
    <section className="sec checkout ap" id="checkout" aria-labelledby="ck-h">
      <ShaderBg />
      <div className="ap-grid" aria-hidden />
      <div className="wrap">
        <div className="ap-hd">
          <div>
            <span className="kicker"><b>09</b> checkout · free audit</span>
            <motion.h2 id="ck-h" className="ap-h" initial="h" whileInView="s" viewport={{ once: true, amount: .4 }}>
              {['Let’s', 'get', 'you'].map((w, i) => <span className="wm" key={i}><motion.span variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: i * .06, ease: E }}>{w}</motion.span></span>)}
              <span className="wm"><motion.span className="ser" variants={{ h: { y: '105%' }, s: { y: 0 } }} transition={{ duration: 1.1, delay: .22, ease: E }}>found.</motion.span></span>
            </motion.h2>
          </div>
          <div className="ap-lead">
            <p>Tell us about your business. We will check your website and how you show up on Google, then send you a free quote and a clear plan.</p>
            <div className="ap-next mono">
              {[['We review', 'Website, Google Business Profile, rankings'], ['We walk you through it', 'A short call on what to fix first'], ['You get a plan', 'Free quote. Month to month, no contract']].map((s, i) => <div key={i}><em>0{i + 1}</em><b>{s[0]}</b><small>{s[1]}</small></div>)}
            </div>
          </div>
        </div>

        <div className="ap-main">
          {/* ===== the audit pass ===== */}
          <div className="ap-side">
            <motion.div className={'ap-pass' + (phase !== 'idle' ? ' ' + phase : '')} style={{ rotateX: rx, rotateY: ry }}
              initial={{ opacity: 0, y: 60, rotate: -4 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: 1.3, ease: E }}
              onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); px.set((e.clientX - b.left) / b.width); py.set((e.clientY - b.top) / b.height); }}
              onPointerLeave={() => { px.set(.5); py.set(.5); }}>
              <motion.span className="ap-holo" style={{ backgroundPositionX: sheen }} aria-hidden />
              <div className="ap-top mono">
                <span><i className="ap-dot" />CODE RELATED · AUDIT PASS</span>
                <span>#{ticket}</span>
              </div>
              <div className="ap-route">
                <div><small className="mono">FROM</small><b>YOU</b><span>{f.biz || 'Your business'}</span></div>
                <div className="ap-path" aria-hidden><svg viewBox="0 0 120 24"><path d="M2 20 Q60 -8 118 20" /></svg><motion.i animate={{ offsetDistance: ['0%', '100%'] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} /></div>
                <div className="r"><small className="mono">TO</small><b><Val v={CODE[city] ?? city.slice(0, 3).toUpperCase()} /></b><span>{city}, AZ · Google #1</span></div>
              </div>
              <div className="ap-rows">
                <div><small className="mono">Name</small><Val v={f.name} /></div>
                <div><small className="mono">Trade</small><Val v={trade.name} /></div>
                <div><small className="mono">ZIP</small><Val v={f.zip} /></div>
                <div><small className="mono">Website</small><Val v={f.site} /></div>
              </div>
              <div className="ap-mods">
                <small className="mono">Modules · {cart.length}</small>
                <div>
                  <AnimatePresence initial={false}>
                    {cart.map(id => { const m = modById(id); return (
                      <motion.span layout key={id} className="ap-mod" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }} transition={{ duration: .3, ease: E }}>
                        <em className="mono">{m.aisle}</em>{m.name}<button type="button" onClick={() => toggle(id)} aria-label={'Remove ' + m.name}>✕</button>
                      </motion.span>); })}
                  </AnimatePresence>
                  {cart.length === 0 && <p className="mono ap-0">No modules yet. We will suggest the right ones.</p>}
                </div>
              </div>
              <div className="ap-perf" aria-hidden />
              <div className="ap-stub">
                <div className="ap-tot">
                  <span className="mono">Free Arizona visibility audit</span>
                  <b>$0<small>.00</small></b>
                  <span className="mono sub">Plan that fits, after the audit: {r.plan} · from ${r.price.toLocaleString()}/mo</span>
                </div>
                <div className="ap-bar" aria-hidden>{Array.from({ length: 34 }).map((_, i) => <i key={i} style={{ width: (i * 7) % 3 + 1 }} />)}<span className="mono">{ticket}</span></div>
              </div>
              <AnimatePresence>
                {phase === 'done' && <motion.div className="ap-stamp mono" initial={{ scale: 2.4, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -14 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>REQUESTED<small>{city.toUpperCase()} · AZ</small></motion.div>}
              </AnimatePresence>
            </motion.div>
            <a href={PHONE_HREF} className="ap-call"><i><Phone /><em /></i><span><small>Prefer to talk? A real person in Arizona answers.</small><b>{PHONE}</b></span><Arrow /></a>
          </div>

          {/* ===== the stepped form ===== */}
          <motion.form className="ap-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: 1.1, delay: .1, ease: E }}>
            <span className="ap-rim" aria-hidden />
            <div className="ap-fh">
              <b>Request a free audit</b>
              <span className="mono">Takes about two minutes. No obligation.</span>
            </div>
            <div className="ap-steps" role="tablist">
              {STEPS.map((s, i) => (
                <button type="button" key={s.k} role="tab" aria-selected={step === i} className={(i === step ? 'on ' : '') + (i < step ? 'done' : '')} onClick={() => go(i)}>
                  <span className="mono">{i < step ? <Check /> : '0' + (i + 1)}</span>{s.k}
                  <em><motion.i animate={{ scaleX: i < step ? 1 : i === step ? .5 : 0 }} transition={{ duration: .6, ease: E }} /></em>
                </button>
              ))}
            </div>

            <div className="ap-stage" ref={firstInput}>
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div key={step} className="ap-pane" custom={dir}
                  variants={{ in: (d: number) => ({ opacity: 0, x: d * 60, filter: 'blur(8px)' }), c: { opacity: 1, x: 0, filter: 'blur(0px)' }, out: (d: number) => ({ opacity: 0, x: d * -60, filter: 'blur(8px)' }) }}
                  initial="in" animate="c" exit="out" transition={{ duration: .45, ease: E }}>
                  <div className="ap-q"><em className="mono">{String(step + 1).padStart(2, '0')} / 04</em><h3>{STEPS[step].t}</h3><p>{STEPS[step].s}</p></div>
                  {step === 0 && <div className="ap-fg">{field('name', 'Your name', { autoComplete: 'name' })}{field('biz', 'Business name', { autoComplete: 'organization' })}</div>}
                  {step === 1 && <div className="ap-fg">{field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}{field('email', 'Email', { type: 'email', autoComplete: 'email' })}</div>}
                  {step === 2 && (
                    <div className="ap-fg">
                      <label className="ap-in has sel"><select value={trade.id} onChange={e => setTrade(TRADES.find(t => t.id === e.target.value)!)}>{TRADES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select><span>Industry</span></label>
                      {field('zip', 'Business ZIP code', { inputMode: 'numeric', maxLength: 5 })}
                      {field('site', 'Website (yourbusiness.com)')}
                      <div className="ap-cities full">
                        <small className="mono">City</small>
                        <div>{CITIES.map(c => <button type="button" key={c} className={c === city ? 'on' : ''} onClick={() => setCity(c)}>{c === city && <motion.i layoutId="ap-city" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}<span>{c}</span></button>)}</div>
                      </div>
                    </div>
                  )}
                  {step === 3 && (
                    <div className="ap-fg one">
                      <label className={'ap-in ta' + (f.goals ? ' has' : '')}><textarea rows={3} value={f.goals} onChange={up('goals')} placeholder=" " /><span>Tell us about your goals</span></label>
                      <div className="ap-rq mono" aria-hidden>
                        <div className="ap-rq-h"><span><i /><i /><i />request.json</span><em>{filled}/7 fields</em></div>
                        <pre>{'{ '}{([['name', f.name], ['business', f.biz], ['trade', trade.name], ['city', city + ', AZ'], ['modules', cart.length + ' selected']] as [string, string][]).map(([k, v], i, a) => <span key={k} className={v ? 'on' : ''}><b>"{k}"</b>: <i>{v ? `"${v}"` : 'null'}</i>{i < a.length - 1 ? ', ' : ''}</span>)}{' }'}</pre>
                      </div>
                    </div>
                  )}
                  {zipErr && step === 2 && <p className="ferr mono">We work only with Arizona businesses, so we cannot take this request. If your business is in Arizona, check the ZIP code.</p>}
                  {bad.length > 0 && !zipErr && <p className="ferr mono">Please fill in the highlighted field{bad.length > 1 ? 's' : ''} to continue.</p>}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="ap-nav">
              {step > 0 ? <button type="button" className="ap-back mono" onClick={() => go(step - 1)}>← Back</button> : <span className="ap-hint mono">Press Enter ↵ to continue</span>}
              {step < 3
                ? <button type="submit" className="ap-go">Continue<i><Arrow /></i></button>
                : (
                  <button className={'ap-send ' + phase} type="submit" data-cursor="Send" disabled={phase === 'build'}>
                    <span className="mono">{phase === 'build' ? '$ deploying audit request…' : phase === 'done' ? '✓ deployed · check your email app' : `$ git commit -m "get found in ${city.toLowerCase()}"`}</span>
                    <b>{phase === 'build' ? 'Building your request' : phase === 'done' ? 'Request ready to send' : 'Send my request'}</b>
                    <i>{phase === 'done' ? <Check /> : <Arrow />}</i>
                    <em className="ap-load" />
                  </button>
                )}
            </div>
            <div className="ap-trust mono"><span><Check />No contracts</span><span><Check />Money-back guarantee</span><span><Check />Arizona businesses only</span></div>
            {sent && <motion.p className="fok mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Almost done. Your email app opened with the request ready to send to {EMAIL}.</motion.p>}
            <p className="fnote mono">Opens your email app with the request ready to send.</p>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
