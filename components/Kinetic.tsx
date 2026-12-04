'use client';
import { useRef } from 'react';
import { motion, useScroll, useVelocity, useSpring, useTransform, useAnimationFrame, useMotionValue } from 'framer-motion';

function Row({ words, dir, base }: { words: string[]; dir: 1 | -1; base: number }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll(); const vel = useVelocity(scrollY);
  const sv = useSpring(vel, { damping: 50, stiffness: 300 });
  const boost = useTransform(sv, [-2500, 0, 2500], [-6, 0, 6], { clamp: false });
  const skew = useTransform(sv, [-2500, 2500], [10 * dir, -10 * dir]);
  const ref = useRef(1);
  useAnimationFrame((_, d) => {
    const b = boost.get(); if (b < 0) ref.current = -1; else if (b > 0) ref.current = 1;
    let v = x.get() + dir * base * (d / 1000) * (1 + Math.abs(b)) * ref.current;
    if (v <= -50) v += 50; if (v > 0) v -= 50; x.set(v);
  });
  const tx = useTransform(x, v => `${v}%`);
  const line = [...words, ...words, ...words, ...words];
  return <motion.div className="kin-row" style={{ x: tx, skewX: skew }}>{line.map((w, i) => <span key={i} className={i % 2 ? 'f' : 'o'}>{w}<i>{i % 3 === 0 ? '</>' : i % 3 === 1 ? '{ }' : '//'}</i></span>)}</motion.div>;
}
export default function Kinetic({ a, b }: { a: string[]; b: string[] }) {
  return <section className="kin" aria-hidden><Row words={a} dir={-1} base={3} /><Row words={b} dir={1} base={2.4} /></section>;
}
