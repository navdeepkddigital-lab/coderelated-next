'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const LL: Record<string, [number, number]> = { Phoenix: [33.45, -112.07], Scottsdale: [33.49, -111.93], Tempe: [33.43, -111.94], Mesa: [33.42, -111.83], Chandler: [33.31, -111.84], Gilbert: [33.35, -111.79], Glendale: [33.54, -112.19], 'Fountain Hills': [33.61, -111.72], 'Cave Creek': [33.83, -111.95], Carefree: [33.82, -111.92], Prescott: [34.54, -112.47], Sedona: [34.87, -111.76], Flagstaff: [35.2, -111.65], Tucson: [32.22, -110.97] };
const OUTLINE: [number, number][] = [[37, -114.05], [37, -109.05], [31.33, -109.05], [31.33, -111.07], [32.49, -114.82], [32.72, -114.72], [33.0, -114.47], [33.43, -114.63], [34.27, -114.13], [34.8, -114.43], [35.1, -114.63], [35.8, -114.57], [36.1, -114.1], [36.2, -114.05]];
const K = .95;
const X = (lon: number) => (lon + 111.93) * K;
const Y = (lat: number) => (lat - 34.15) * K; // shape-space y (north = +)
const LABELS = ['Phoenix', 'Prescott', 'Sedona', 'Flagstaff', 'Tucson'];

export default function AZ3D({ active, dark = false }: { active: string; dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null); const lab = useRef<HTMLDivElement>(null);
  const act = useRef(active); act.current = active;
  useEffect(() => {
    const cv = ref.current!; let R: THREE.WebGLRenderer;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.style.display = 'none'; return; }
    R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.outputColorSpace = THREE.SRGBColorSpace;
    const S = new THREE.Scene(); const C = new THREE.PerspectiveCamera(32, 1, .1, 100);
    S.add(new THREE.AmbientLight(0xffffff, .55)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(-3, 6, 4); S.add(d);
    const warm = new THREE.PointLight(0xE9763A, 14, 9); warm.position.set(X(-112.07), 1.6, -Y(33.45)); S.add(warm);
    const G = new THREE.Group(); S.add(G);
    // extruded state
    const sh = new THREE.Shape(); OUTLINE.forEach(([la, lo], i) => i ? sh.lineTo(X(lo), Y(la)) : sh.moveTo(X(lo), Y(la))); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .32, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4 });
    const gridC = document.createElement('canvas'); gridC.width = gridC.height = 1024; const gx = gridC.getContext('2d')!;
    gx.fillStyle = dark ? '#16120f' : '#efe9df'; gx.fillRect(0, 0, 1024, 1024); gx.strokeStyle = dark ? 'rgba(233,118,58,.16)' : 'rgba(20,20,22,.09)'; gx.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 32) { gx.beginPath(); gx.moveTo(i, 0); gx.lineTo(i, 1024); gx.stroke(); gx.beginPath(); gx.moveTo(0, i); gx.lineTo(1024, i); gx.stroke(); }
    for (let i = 0; i < 2200; i++) { gx.fillStyle = dark ? `rgba(255,170,110,${Math.random() * .05})` : `rgba(150,110,80,${Math.random() * .08})`; gx.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 6, 2 + Math.random() * 6); }
    const gt = new THREE.CanvasTexture(gridC); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(.18, .18); gt.colorSpace = THREE.SRGBColorSpace;
    const top = new THREE.MeshStandardMaterial({ map: gt, roughness: .9 });
    const side = new THREE.MeshStandardMaterial({ color: 0xE9763A, roughness: .5, emissive: 0x7a2e0c, emissiveIntensity: .5 });
    const state = new THREE.Mesh(geo, [top, side]); state.rotation.x = -Math.PI / 2; G.add(state);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: dark ? 0xE9763A : 0x141416, transparent: true, opacity: dark ? .7 : .35 })); edge.rotation.x = -Math.PI / 2; G.add(edge);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: dark ? 0xE9763A : 0x000000, transparent: true, opacity: dark ? .07 : .12 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; shadow.scale.set(1, .85, 1); G.add(shadow);
    const H0 = .37;
    const pos = (n: string) => new THREE.Vector3(X(LL[n][1]), H0, -Y(LL[n][0]));
    // beams + rings
    type B = { n: string; beam: THREE.Mesh; tip: THREE.Mesh; ring: THREE.Mesh; base: number };
    const beams: B[] = Object.keys(LL).map((n, i) => {
      const p = pos(n); const hub = n === 'Phoenix'; const base = hub ? 1.5 : .45 + (i % 4) * .12;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(hub ? .028 : .016, hub ? .028 : .016, 1, 12), new THREE.MeshBasicMaterial({ color: 0xE9763A, transparent: true, opacity: .85 }));
      beam.position.copy(p); G.add(beam);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(hub ? .07 : .045, 16, 16), new THREE.MeshBasicMaterial({ color: 0xFFD7B5 })); G.add(tip);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.08, .1, 48), new THREE.MeshBasicMaterial({ color: 0xE9763A, transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.copy(p).setY(H0 + .005); G.add(ring);
      return { n, beam, tip, ring, base };
    });
    // arcs + packets from Phoenix
    const hubP = pos('Phoenix');
    const arcs = Object.keys(LL).filter(n => n !== 'Phoenix').map((n, i) => {
      const e = pos(n); const mid = hubP.clone().add(e).multiplyScalar(.5); mid.y += .35 + hubP.distanceTo(e) * .35;
      const curve = new THREE.QuadraticBezierCurve3(hubP.clone().setY(H0 + .02), mid, e.clone().setY(H0 + .02));
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color: 0xE9763A, transparent: true, opacity: .35 })); G.add(line);
      const pk = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); G.add(pk);
      return { n, curve, line, pk, off: i * .13 };
    });
    // sizing / labels
    const actEl = document.createElement('span'); actEl.className = 'az3-l on act'; lab.current!.appendChild(actEl);
    const labEls = LABELS.map(n => { const el = document.createElement('span'); el.className = 'az3-l'; el.textContent = n; lab.current!.appendChild(el); return { n, el }; });
    const resize = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);
    let mx = 0, my = 0; const pm = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; }; cv.addEventListener('pointermove', pm);
    let vis = true; const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv);
    const clk = new THREE.Clock(); let id = 0; const v = new THREE.Vector3();
    const loop = () => {
      id = requestAnimationFrame(loop); if (!vis) return; const t = clk.getElapsedTime();
      G.rotation.y = Math.sin(t * .15) * .18 + mx * .35;
      C.position.set(0, 8.4 - my * 1.2, 8.2); C.lookAt(0, -.2, .35);
      beams.forEach((b, i) => {
        const on = b.n === act.current; const h = (on ? 2.1 : b.base) * (1 + Math.sin(t * 2 + i) * .06);
        b.beam.scale.y += (h - b.beam.scale.y) * .08; b.beam.position.y = H0 + b.beam.scale.y / 2;
        (b.beam.material as THREE.MeshBasicMaterial).color.set(on ? 0xffffff : 0xE9763A);
        b.tip.position.set(b.beam.position.x, H0 + b.beam.scale.y, b.beam.position.z); b.tip.scale.setScalar(on ? 1.6 : 1);
        const rp = (t * .6 + i * .17) % 1; b.ring.scale.setScalar(1 + rp * (on ? 7 : 3.5)); (b.ring.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * (on ? .9 : .5);
      });
      arcs.forEach(a => { const k = (t * .35 + a.off) % 1; a.pk.position.copy(a.curve.getPoint(k)); (a.line.material as THREE.LineBasicMaterial).opacity = a.n === act.current ? .95 : .3; });
      R.render(S, C);
      labEls.forEach(({ n, el }) => { v.copy(pos(n)); v.y += .1; v.applyMatrix4(G.matrixWorld); v.project(C); el.style.transform = `translate(${(v.x * .5 + .5) * cv.clientWidth}px,${(-v.y * .5 + .5) * cv.clientHeight}px)`; el.classList.toggle('on', n === act.current); });
      if (!LABELS.includes(act.current) && LL[act.current]) { v.copy(pos(act.current)); v.y += .1; v.applyMatrix4(G.matrixWorld); v.project(C); actEl.style.display = ''; actEl.textContent = act.current; actEl.style.transform = `translate(${(v.x * .5 + .5) * cv.clientWidth}px,${(-v.y * .5 + .5) * cv.clientHeight}px)`; } else actEl.style.display = 'none';
    };
    loop();
    return () => { cancelAnimationFrame(id); removeEventListener('resize', resize); io.disconnect(); labEls.forEach(l => l.el.remove()); actEl.remove(); R.dispose(); };
  }, []);
  return <div className="az3"><canvas ref={ref} aria-label="3D map of Arizona with the 14 cities Code Related serves" /><div ref={lab} className="az3-ls" aria-hidden /></div>;
}
