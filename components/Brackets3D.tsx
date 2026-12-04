'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function shape(pts: [number, number][]) { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); return s; }

export default function Brackets3D({ center = false }: { center?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; let R: THREE.WebGLRenderer;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { cv.style.display = 'none'; return; }
    R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputColorSpace = THREE.SRGBColorSpace;
    const S = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R);
    S.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    const C = new THREE.PerspectiveCamera(30, 1, .1, 100); C.position.set(0, 0, 12);
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 6); S.add(key);
    const rim = new THREE.PointLight(0xE9763A, 90, 30); rim.position.set(-4, 2, -3); S.add(rim);
    const rim2 = new THREE.PointLight(0xF7DCC4, 40, 30); rim2.position.set(5, -3, 2); S.add(rim2);
    const ex = { depth: .55, bevelEnabled: true, bevelThickness: .1, bevelSize: .07, bevelSegments: 10, curveSegments: 24 };
    const lt = shape([[.55, 1.15], [-.8, 0], [.55, -1.15], [.86, -.86], [-.3, 0], [.86, .86]]);
    const gt = shape([[-.55, 1.15], [.8, 0], [-.55, -1.15], [-.86, -.86], [.3, 0], [-.86, .86]]);
    const sl = shape([[.2, 1.2], [.52, 1.2], [-.2, -1.2], [-.52, -1.2]]);
    const geo = (s: THREE.Shape) => { const g = new THREE.ExtrudeGeometry(s, ex); g.center(); return g; };
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xc9c6c2, metalness: 1, roughness: .14, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .04, transmission: 1, thickness: .9, ior: 1.5, attenuationColor: new THREE.Color(0xE9763A), attenuationDistance: 1.4, iridescence: .6, iridescenceIOR: 1.3, clearcoat: 1, envMapIntensity: 1.3 });
    const g = new THREE.Group(); S.add(g);
    const a = new THREE.Mesh(geo(lt), chrome), b = new THREE.Mesh(geo(sl), glass), c = new THREE.Mesh(geo(gt), chrome);
    g.add(a, b, c);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.MeshBasicMaterial({ color: 0xE9763A, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.z = -1.2; g.add(glow);
    // dust
    const N = 220, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = (Math.random() - .5) * 8; pos[i * 3 + 2] = (Math.random() - .5) * 6; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xF7DCC4, size: .025, transparent: true, opacity: .55, depthWrite: false })); S.add(dust);
    let mx = 0, my = 0, sp = 0, vis = true, id = 0;
    const resize = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); const wide = C.aspect > 1.2; if (center) { g.position.set(0, 0, 0); g.scale.setScalar(wide ? .9 : .55); } else { g.position.set(wide ? 3.25 : 1.1, wide ? -.3 : -.4, 0); g.scale.setScalar(wide ? .78 : .42); } };
    resize(); addEventListener('resize', resize);
    const pm2 = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }; addEventListener('pointermove', pm2);
    const sc = () => { sp = Math.min(scrollY / innerHeight, 1.4); }; addEventListener('scroll', sc, { passive: true });
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv);
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches; const clk = new THREE.Clock();
    const loop = () => {
      id = requestAnimationFrame(loop); if (!vis) return; const t = red ? 0 : clk.getElapsedTime();
      const spread = 1.55 + sp * 1.6 + Math.sin(t * .8) * .06;
      a.position.x = -spread; c.position.x = spread; b.position.x = 0;
      a.rotation.y = .5 + Math.sin(t * .6) * .25 + mx * .5 - sp * .8; c.rotation.y = -.5 - Math.sin(t * .6) * .25 + mx * .5 + sp * .8;
      b.rotation.y = t * .6 + mx; b.rotation.z = Math.sin(t * .5) * .08; b.position.y = Math.sin(t * 1.1) * .12;
      a.position.y = Math.sin(t * .9 + 1) * .1; c.position.y = Math.sin(t * .9 + 2) * .1;
      g.rotation.x = -my * .25 + .08; g.rotation.y = mx * .35 - .25; g.rotation.z = -.06 + sp * .1;
      glow.material.opacity = .14 + Math.sin(t * 1.4) * .04;
      dust.rotation.y = t * .02;
      R.render(S, C);
    };
    loop();
    return () => { cancelAnimationFrame(id); removeEventListener('resize', resize); removeEventListener('pointermove', pm2); removeEventListener('scroll', sc); io.disconnect(); R.dispose(); };
  }, []);
  return <canvas ref={ref} className="br3d" aria-hidden />;
}
