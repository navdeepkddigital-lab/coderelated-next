'use client';
import { motion, useInView } from 'framer-motion';
import { ReactNode, useEffect, useRef, useState } from 'react';

const GL = '<>/{}[]=+*#01_$;:';
export function Scramble({ text, delay = 0 }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null); const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!inView) return; let f = 0; const total = 26; let id = 0;
    const tick = () => { f++; const k = Math.floor((f / total) * text.length); setOut(text.split('').map((c, i) => c === ' ' || i < k ? c : GL[Math.floor(Math.random() * GL.length)]).join('')); if (f < total) id = window.setTimeout(tick, 34); else setOut(text); };
    const st = window.setTimeout(tick, delay * 1000); return () => { clearTimeout(st); clearTimeout(id); };
  }, [inView, text, delay]);
  return <span ref={ref} aria-label={text}>{out}</span>;
}
export function Up({ children, d = 0, className }: { children: ReactNode; d?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.1, delay: d, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>;
}
export function H2({ a, b, className = '' }: { a: string; b: string; className?: string }) {
  const E = [0.16, 1, 0.3, 1] as const;
  return (
    <h2 className={'h2 ' + className}>
      {a.split(' ').map((w, i) => <span key={i} className="wm2"><motion.span initial={{ y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: i * .05, ease: E }}><Scramble text={w} delay={i * .05} />&nbsp;</motion.span></span>)}
      <br />
      <span className="wm2"><motion.span className="ser o" initial={{ y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: .25, ease: E }}>{b}</motion.span></span>
    </h2>
  );
}
