'use client';
import { motion } from 'framer-motion';
// Rolling odometer digits: each digit is a vertical strip 0-9 that springs to its value.
export default function Odo({ value, className = '' }: { value: string; className?: string }) {
  return (
    <span className={'odo ' + className} aria-label={value}>
      {value.split('').map((ch, i) => /\d/.test(ch)
        ? <span key={i + '-' + value.length} className="odo-c" aria-hidden><motion.span className="odo-s" initial={false} animate={{ y: `-${Number(ch) * 10}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: i * .05 }}>{'0123456789'.split('').map(d => <span key={d}>{d}</span>)}</motion.span></span>
        : <span key={i + ch} className="odo-p" aria-hidden>{ch}</span>)}
    </span>
  );
}
