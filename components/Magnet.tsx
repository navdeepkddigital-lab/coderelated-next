'use client';
import { useEffect } from 'react';
import { sound } from '@/lib/sound';
// magnetic buttons + clip-path reveal for every photo on the page
export default function Magnet() {
  useEffect(() => {
    if (matchMedia('(hover: none)').matches) return;
    const els = [...document.querySelectorAll('.btn, .ncta, .deploy')] as HTMLElement[];
    const mv = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement; const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * .18}px, ${y * .3}px)`;
    };
    const out = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ''; };
    els.forEach(el => { el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', out); });
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.rl-t, .azp').forEach(el => { el.classList.add('rv'); io.observe(el); });
    const SPOT = '.pc, .mod, .qa, .dfw, .pl-w, .ts-card, .azm, .rc, .co-f form, .pj, .el, .job';
    const sp = (e: PointerEvent) => { const t = (e.target as HTMLElement).closest(SPOT) as HTMLElement | null; if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--sx', e.clientX - r.left + 'px'); t.style.setProperty('--sy', e.clientY - r.top + 'px'); };
    document.querySelectorAll(SPOT).forEach(el => el.classList.add('spot'));
    addEventListener('pointermove', sp);
    const tk = (e: Event) => { if ((e.target as HTMLElement).closest?.('a, button')) sound.tick(); };
    document.addEventListener('pointerover', tk);
    // 3D tilt for [data-tilt] and a few showcase panels
    document.querySelectorAll('.dfw, .pl-w, .azm, .ts-card').forEach(el => el.setAttribute('data-tilt', ''));
    const tilts = [...document.querySelectorAll('[data-tilt]')] as HTMLElement[];
    const tm = (e: PointerEvent) => { const el = e.currentTarget as HTMLElement; const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(1200px) rotateY(${x * 7}deg) rotateX(${-y * 6}deg) translateZ(0)`; };
    const tl = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ''; };
    tilts.forEach(el => { el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; el.addEventListener('pointermove', tm); el.addEventListener('pointerleave', tl); });
    // giant outlined section index behind each section, with parallax
    const secs = [...document.querySelectorAll('section.sec')] as HTMLElement[];
    const nums: { n: HTMLElement; s: HTMLElement }[] = [];
    secs.forEach(sec => { const k = sec.querySelector('.kicker b'); if (!k || sec.querySelector(':scope > .bgnum')) return; const n = document.createElement('span'); n.className = 'bgnum'; n.textContent = (k.textContent || '').split('.')[0]; n.setAttribute('aria-hidden', 'true'); sec.prepend(n); nums.push({ n, s: sec }); });
    const ps = () => nums.forEach(({ n, s }) => { const r = s.getBoundingClientRect(); n.style.transform = `translateY(${r.top * -.25}px)`; });
    ps(); addEventListener('scroll', ps, { passive: true });
    return () => { removeEventListener('pointermove', sp); removeEventListener('scroll', ps); tilts.forEach(el => { el.removeEventListener('pointermove', tm); el.removeEventListener('pointerleave', tl); }); document.removeEventListener('pointerover', tk); els.forEach(el => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); }); io.disconnect(); };
  }, []);
  return null;
}
