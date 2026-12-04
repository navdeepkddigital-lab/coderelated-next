'use client';
import { MutableRefObject, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows, MeshReflectorMaterial, RoundedBox, Html } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ScreenOS } from './screen';
import { sound } from '@/lib/sound';

/* Studio product shot of the Code Related workstation.
   Silver display running rank.ts, a working keyboard, a phone that rings
   when the business reaches #1. Scroll drives the camera into the screen. */

type P = { progress: MutableRefObject<number>; onTyping: () => void };
const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const ORANGE = new THREE.Color('#E9763A');
const KEY = new THREE.Color('#2b2b2f');
const KEYGEO = new RoundedBoxGeometry(.074, .016, .074, 2, .008);
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function useScreenOS() {
  return useMemo(() => {
    const os = new ScreenOS();
    const tex = new THREE.CanvasTexture(os.cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { os, tex };
  }, []);
}

function Rig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera, size, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const v = useMemo(() => ({
    P0: new THREE.Vector3(1.2, 1.6, 3.55), L0: new THREE.Vector3(.05, 1.3, -.42),
    P1: new THREE.Vector3(.05, 1.52, 2.0), L1: new THREE.Vector3(0, 1.4, -.42),
    P2: new THREE.Vector3(0, 1.45, .6), L2: new THREE.Vector3(0, 1.45, -.42),
    p: new THREE.Vector3(), l: new THREE.Vector3(), sm: 0,
  }), []);
  useFrame((st, dt) => {
    v.sm += (progress.current - v.sm) * Math.min(1, dt * 7);
    const p = v.sm;
    if (p < .45) { const k = ease(p / .45); v.p.lerpVectors(v.P0, v.P1, k); v.l.lerpVectors(v.L0, v.L1, k); }
    else { const k = ease(Math.min(1, (p - .45) / .55)); v.p.lerpVectors(v.P1, v.P2, k); v.l.lerpVectors(v.L1, v.L2, k); }
    const sway = 1 - Math.min(1, p * 1.8); const t = st.clock.elapsedTime;
    cam.position.set(v.p.x + pointer.x * .22 * sway + Math.sin(t * .25) * .025 * sway, v.p.y + pointer.y * .1 * sway, v.p.z);
    cam.lookAt(v.l);
    // Product on the right while the headline owns the left; centres as you scroll in.
    const wide = size.width > 900;
    const off = wide ? -size.width * .26 * (1 - Math.min(1, p / .35)) : 0;
    cam.setViewOffset(size.width, size.height, off, 0, size.width, size.height);
    cam.updateProjectionMatrix();
  });
  return null;
}

function Display({ tex, os }: { tex: THREE.CanvasTexture; os: ScreenOS }) {
  const alu = <meshStandardMaterial color="#cfcfd3" metalness={1} roughness={.22} envMapIntensity={1.2} />;
  useFrame(st => { os.draw(st.clock.elapsedTime); tex.needsUpdate = true; });
  return (
    <group position={[0, 0, -.42]}>
      {/* chassis */}
      <RoundedBox args={[1.72, 1.06, .045]} radius={.02} smoothness={4} position={[0, 1.45, 0]} castShadow>{alu}</RoundedBox>
      {/* black glass bezel */}
      <mesh position={[0, 1.45, .0232]}><planeGeometry args={[1.7, 1.04]} /><meshPhysicalMaterial color="#050506" roughness={.08} metalness={0} clearcoat={1} clearcoatRoughness={.05} /></mesh>
      {/* panel */}
      <mesh position={[0, 1.45, .0236]}><planeGeometry args={[1.6, .96]} /><meshBasicMaterial map={tex} toneMapped={false} color="#ffffff" /></mesh>
      {/* stand: one bent aluminium plate */}
      <RoundedBox args={[.36, .62, .018]} radius={.008} position={[0, 1.02, -.1]} rotation={[-.32, 0, 0]} castShadow>{alu}</RoundedBox>
      <RoundedBox args={[.36, .012, .34]} radius={.005} position={[0, .757, -.06]} castShadow>{alu}</RoundedBox>
      {/* screen spill */}
      <pointLight position={[0, 1.2, .45]} intensity={.9} distance={1.6} color="#ffd9bf" />
    </group>
  );
}

function Keyboard({ os }: { os: ScreenOS }) {
  const keys = useRef<THREE.InstancedMesh>(null);
  const space = useRef<THREE.Mesh>(null);
  const data = useMemo(() => {
    const pos: { x: number; z: number }[] = []; const idx: Record<string, number> = {};
    ROWS.forEach((row, r) => [...row].forEach((ch, i) => { idx[ch] = pos.length; pos.push({ x: -.43 + i * .087 + r * .022, z: -.13 + r * .087 }); }));
    return { pos, idx, press: new Float32Array(pos.length + 1), M: new THREE.Matrix4(), c: new THREE.Color() };
  }, []);
  useEffect(() => {
    os.onKey = (ch: string) => {
      try { sound.key(); } catch { }
      const k = ch.toLowerCase();
      if (k === ' ') data.press[data.pos.length] = 1;
      else data.press[data.idx[k] ?? Math.floor(Math.random() * data.pos.length)] = 1;
    };
  }, [os, data]);
  useFrame((_, dt) => {
    const m = keys.current; if (!m) return;
    data.pos.forEach((k, i) => {
      data.press[i] = Math.max(0, data.press[i] - dt * 6);
      data.M.makeTranslation(k.x, .026 - data.press[i] * .012, k.z); m.setMatrixAt(i, data.M);
      m.setColorAt(i, data.c.copy(KEY).lerp(ORANGE, data.press[i]));
    });
    const s = data.pos.length; data.press[s] = Math.max(0, data.press[s] - dt * 6);
    if (space.current) space.current.position.y = .026 - data.press[s] * .012;
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <group position={[-.05, .755, .22]} rotation={[.035, 0, 0]}>
      <RoundedBox args={[1.06, .022, .4]} radius={.01} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#d6d6da" metalness={1} roughness={.28} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, data.pos.length]} castShadow>
        <primitive object={KEYGEO} attach="geometry" />
        <meshStandardMaterial roughness={.42} metalness={.1} />
      </instancedMesh>
      <RoundedBox ref={space as any} args={[.5, .016, .074]} radius={.008} position={[0, .026, .218]}><meshStandardMaterial color={KEY} roughness={.42} metalness={.1} /></RoundedBox>
    </group>
  );
}

function Phone({ os }: { os: ScreenOS }) {
  const g = useRef<THREE.Group>(null); const glow = useRef<THREE.PointLight>(null);
  const { cv, tex, draw } = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 520; const x = cv.getContext('2d')!;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (on: boolean) => {
      x.fillStyle = on ? '#1b120c' : '#020203'; x.fillRect(0, 0, 256, 520);
      if (on) {
        x.textAlign = 'center'; x.fillStyle = '#E9763A'; x.beginPath(); x.arc(128, 170, 52, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 34px sans-serif'; x.fillText('YB', 128, 182);
        x.font = '600 22px sans-serif'; x.fillText('Incoming call', 128, 270);
        x.fillStyle = '#bbb'; x.font = '18px sans-serif'; x.fillText('from Google Maps', 128, 298);
        x.fillStyle = '#34C759'; x.beginPath(); x.arc(128, 420, 34, 0, 7); x.fill();
      }
      tex.needsUpdate = true;
    };
    draw(false); return { cv, tex, draw };
  }, []);
  const ring = useRef(0);
  useEffect(() => { os.onCall = () => { ring.current = 4.5; draw(true); try { sound.ring(); } catch { } }; }, [os, draw]);
  useFrame((st, dt) => {
    if (ring.current > 0) {
      ring.current -= dt; const t = st.clock.elapsedTime;
      if (glow.current) glow.current.intensity = 1.4 + Math.sin(t * 18) * .7;
      if (g.current) g.current.position.x = 1.1 + Math.sin(t * 60) * .002;
      if (ring.current <= 0) { draw(false); if (glow.current) glow.current.intensity = 0; }
    }
  });
  void cv;
  return (
    <group ref={g} position={[1.1, .758, .14]} rotation={[0, -.35, 0]}>
      <RoundedBox args={[.16, .011, .33]} radius={.005} castShadow><meshStandardMaterial color="#1a1a1c" metalness={.9} roughness={.25} /></RoundedBox>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .0059, 0]}><planeGeometry args={[.146, .312]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <pointLight ref={glow} position={[0, .12, 0]} intensity={0} distance={.9} color="#ff9a5c" />
    </group>
  );
}

function Annotations({ os, progress }: { os: ScreenOS; progress: MutableRefObject<number> }) {
  const a = useRef<HTMLDivElement>(null); const b = useRef<HTMLDivElement>(null);
  const [rank, setRank] = useState(7);
  useFrame(() => {
    if (os.rank !== rank) setRank(os.rank);
    const o = String(Math.max(0, 1 - progress.current * 6));
    if (a.current) a.current.style.opacity = o; if (b.current) b.current.style.opacity = o;
  });
  return (
    <>
      <Html position={[-.92, 1.0, .1]} zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
        <div ref={a} className="ann">
          <span className="mono">google maps · live</span>
          <b className={rank === 1 ? 'top' : ''}>#{rank}</b>
          <em>{rank === 1 ? 'Top of the map pack' : 'Climbing the map pack'}</em>
        </div>
      </Html>
      <Html position={[1.02, .86, .14]} zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
        <div ref={b} className="ann sm"><span className="mono">{rank === 1 ? '☎ ringing' : 'phone · quiet'}</span></div>
      </Html>
    </>
  );
}

function Halo() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!;
    const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, 'rgba(255,170,110,.85)'); g.addColorStop(.25, 'rgba(233,118,58,.45)'); g.addColorStop(.6, 'rgba(120,40,10,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const m = useRef<THREE.Mesh>(null);
  useFrame(st => { if (m.current) { const k = 1 + Math.sin(st.clock.elapsedTime * .6) * .03; m.current.scale.set(k, k * .62, 1); } });
  return (
    <>
      <mesh ref={m} position={[0, 1.5, -2.2]}><planeGeometry args={[6.4, 6.4]} /><meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} fog={false} /></mesh>
      {/* warm light pool on the desk under the screen */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .748, -.05]}><planeGeometry args={[3.4, 1.8]} /><meshBasicMaterial map={tex} transparent opacity={.35} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
    </>
  );
}

/* Code-review callouts: pins sit on real lines of the screen canvas; each one is
   projected to screen space every frame and wired to its HTML chip with a curved leader line. */
export const CALLOUTS: [number, number][] = [[560, 224], [560, 264], [900, 700], [1590, 624]];
const toWorld = (cx: number, cy: number) => new THREE.Vector3((cx / 1600 - .5) * 1.6, 1.45 + (.5 - cy / 960) * .96, -.42 + .025);
function Callouts({ progress, os }: { progress: MutableRefObject<number>; os: ScreenOS }) {
  const { camera, size } = useThree();
  const pts = useMemo(() => CALLOUTS.map(([x, y]) => toWorld(x, y)), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const p = progress.current;
    // make sure the annotated lines are on screen while the callouts are showing
    if (p > .22 && p < .72 && !(os as any).userMode && os.target.includes('trade:') && os.typed < os.target.length) os.typed = os.target.length;
    const wrap = document.getElementById('co-wrap'); if (!wrap) return;
    const hd = document.getElementById('co-head'); if (hd) { const k = Math.max(0, Math.min(1, (p - .25) / .06)); hd.style.opacity = String(k); hd.style.transform = `translateY(${(1 - k) * 20}px)`; }
    pts.forEach((w, i) => {
      const k = Math.max(0, Math.min(1, (p - (.27 + i * .045)) / .06));
      v.copy(w).project(camera);
      const sx = (v.x * .5 + .5) * size.width, sy = (-v.y * .5 + .5) * size.height;
      const pin = document.getElementById('co-p' + i), chip = document.getElementById('co-c' + i), path = document.getElementById('co-l' + i);
      if (!pin || !chip || !path) return;
      pin.style.transform = `translate(${sx}px,${sy}px) scale(${k})`;
      chip.style.opacity = String(k); chip.style.transform = `translateY(${(1 - k) * 24}px)`;
      const r = chip.getBoundingClientRect(); const left = r.left < size.width / 2;
      const ax = left ? r.right : r.left, ay = r.top + r.height / 2;
      const mx = (ax + sx) / 2;
      path.setAttribute('d', `M${ax},${ay} C${mx},${ay} ${mx},${sy} ${sx},${sy}`);
      path.style.strokeDashoffset = String(1 - k);
    });
  });
  return null;
}

function World({ progress, onTyping }: P) {
  const { os, tex } = useScreenOS();
  useEffect(() => {
    os.autoplay();
    const onKey = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement; if (tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return;
      if (progress.current > .55) return;
      if (os.key(e)) { e.preventDefault(); onTyping(); window.dispatchEvent(new CustomEvent('deskkey', { detail: e.key === 'Enter' ? '\n' : e.key.toLowerCase() })); }
    };
    addEventListener('keydown', onKey);
    return () => { os.stop = true; removeEventListener('keydown', onKey); };
  }, [os, progress, onTyping]);
  return (
    <>
      <color attach="background" args={['#080706']} />
      <fog attach="fog" args={['#080706', 4.5, 10]} />
      <Rig progress={progress} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff4ea" position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#E9763A" position={[-5, 1.6, 0]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#dfe8ff" position={[5, 1.8, 1]} rotation-y={-Math.PI / 2} scale={[5, 1, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 2, 6]} scale={3} />
      </Environment>
      <ambientLight intensity={.15} />
      <spotLight position={[-1.6, 3.4, 1.8]} angle={.45} penumbra={1} intensity={18} color="#ffe2c8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-.0004} />
      <spotLight position={[2.6, 2.2, -1.4]} angle={.5} penumbra={1} intensity={14} color="#E9763A" />

      <Halo />
      <Display tex={tex} os={os} />
      <Keyboard os={os} />
      <Phone os={os} />
      {/* magic mouse */}
      <mesh position={[.72, .772, .27]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, .42]} castShadow>
        <capsuleGeometry args={[.034, .06, 8, 24]} /><meshStandardMaterial color="#f1efea" roughness={.35} />
      </mesh>
      <Annotations os={os} progress={progress} />
      <Callouts progress={progress} os={os} />

      {/* reflective desk surface that melts into the dark */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .745, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <MeshReflectorMaterial blur={[400, 120]} resolution={512} mixBlur={1} mixStrength={18} roughness={.85} depthScale={1.1} minDepthThreshold={.4} maxDepthThreshold={1.3} color="#0d0b0a" metalness={.6} mirror={0} />
      </mesh>
      <ContactShadows position={[0, .747, 0]} opacity={.7} scale={5} blur={2.4} far={1.2} resolution={512} color="#000" />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={.96} intensity={.3} radius={.6} />
        <Vignette offset={.25} darkness={.75} />
      </EffectComposer>
    </>
  );
}

export default function DeskScene(p: P) {
  const wrap = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(e => setLive(e[0].isIntersecting)); if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="desk-cv">
      <Canvas shadows dpr={[1, 1.75]} frameloop={live ? 'always' : 'never'} camera={{ fov: 32, near: .05, far: 40, position: [1.2, 1.6, 3.55] }}
        gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
        aria-label="3D studio shot of a workstation running Code Related's ranking code">
        <Suspense fallback={null}><World {...p} /></Suspense>
      </Canvas>
    </div>
  );
}
