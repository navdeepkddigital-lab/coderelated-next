'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Explodes code glyphs from the centre of its parent when `fire` flips true.
const G = ['</>', '{ }', '✓', '#1', '★', '200', '//', '→'];
export default function Burst({ fire }: { fire: number }) {
  const [parts, setParts] = useState<{ id: number; x: number; y: number; r: number; g: string; c: string }[]>([]);
  useEffect(() => {
    if (!fire) return;
    const p = Array.from({ length: 26 }, (_, i) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260; return { id: fire * 100 + i, x: Math.cos(a) * d, y: Math.sin(a) * d - 60, r: (Math.random() - .5) * 360, g: G[i % G.length], c: ['#E9763A', '#F7DCC4', '#7FD49B', '#fff'][i % 4] }; });
    setParts(p); const t = setTimeout(() => setParts([]), 1800); return () => clearTimeout(t);
  }, [fire]);
  return (
    <div className="burst" aria-hidden>
      <AnimatePresence>
        {parts.map(p => <motion.span key={p.id} className="mono" style={{ color: p.c }} initial={{ x: 0, y: 0, opacity: 1, scale: .4, rotate: 0 }} animate={{ x: p.x, y: p.y + 140, opacity: 0, scale: 1.3, rotate: p.r }} exit={{ opacity: 0 }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}>{p.g}</motion.span>)}
      </AnimatePresence>
    </div>
  );
}
