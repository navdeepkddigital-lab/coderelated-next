'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { ScreenOS } from './screen';
import { sound } from '@/lib/sound';

const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3b2418'); g.addColorStop(1, '#2a180f'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 220; i++) { x.strokeStyle = `rgba(${90 + Math.random() * 60},${50 + Math.random() * 30},${30 + Math.random() * 20},${.08 + Math.random() * .12})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); const y = Math.random() * 512; x.moveTo(0, y); for (let k = 0; k <= 1024; k += 64) x.lineTo(k, y + Math.sin(k * .01 + i) * 6 + (Math.random() - .5) * 3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

export default function Desk3D({ progress }: { progress: React.MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const cv = ref.current!; let R: THREE.WebGLRenderer;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { cv.style.display = 'none'; return; }
    const lowPower = (navigator as any).webdriver || innerWidth < 800;
    R.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1 : 1.6));
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    RectAreaLightUniformsLib.init();
    const S = new THREE.Scene(); S.background = new THREE.Color(0x070605); S.fog = new THREE.Fog(0x070605, 5, 11);
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    const C = new THREE.PerspectiveCamera(35, 1, .05, 50);

    // ---------- room ----------
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: .95 });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), wallMat); wall.position.set(0, 2.2, -1.7); wall.receiveShadow = true; S.add(wall);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ color: 0x0d0a08, roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    // window with live Arizona video
    const vid = document.createElement('video'); vid.src = '/video/arizona-road.mp4'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.autoplay = true; vid.crossOrigin = 'anonymous'; vid.play().catch(() => {});
    const vt = new THREE.VideoTexture(vid); vt.colorSpace = THREE.SRGBColorSpace;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), new THREE.MeshBasicMaterial({ map: vt, toneMapped: false, color: 0xbfb2a6 })); win.position.set(-.3, 2.15, -1.69); S.add(win);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: .5, metalness: .4 });
    [[0, .98, 3.55, .08], [0, -.98, 3.55, .08], [-1.74, 0, .08, 2.04], [1.74, 0, .08, 2.04], [0, 0, .04, 1.9]].forEach(([fx, fy, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), frameMat); m.position.set(-.3 + fx, 2.15 + fy, -1.64); S.add(m); });
    const sunL = new THREE.DirectionalLight(0xffb27a, 1.4); sunL.position.set(-.6, 2.4, -1.4); sunL.target.position.set(.4, .8, .6); S.add(sunL, sunL.target);

    // ---------- desk ----------
    const wood = woodTexture();
    const desk = new THREE.Mesh(new RoundedBoxGeometry(3.4, .06, 1.35, 4, .02), new THREE.MeshStandardMaterial({ map: wood, roughness: .55, metalness: .05 })); desk.position.set(0, .75, -.1); desk.castShadow = desk.receiveShadow = true; S.add(desk);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: .8, roughness: .35 });
    [[-1.6, -.65], [1.6, -.65], [-1.6, .45], [1.6, .45]].forEach(([lx, lz]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .74, .05), legMat); l.position.set(lx, .37, lz); l.castShadow = true; S.add(l); });

    // ---------- monitor ----------
    const os = new ScreenOS();
    const st = new THREE.CanvasTexture(os.cv); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8;
    const alu = new THREE.MeshStandardMaterial({ color: 0x1c1c1f, metalness: .85, roughness: .32 });
    const mon = new THREE.Group(); mon.position.set(0, 0, -.42); S.add(mon);
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.04, .05, 4, .025), alu); body.position.set(0, 1.45, 0); body.castShadow = true; mon.add(body);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .96), new THREE.MeshBasicMaterial({ map: st, toneMapped: false, color: 0xdedad6 })); screen.position.set(0, 1.45, .0262); mon.add(screen);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .06, roughness: .05, metalness: 0, clearcoat: 1 })); glass.position.set(0, 1.45, .028); 
    const neck = new THREE.Mesh(new RoundedBoxGeometry(.1, .5, .06, 2, .02), alu); neck.position.set(0, 1.0, -.06); neck.castShadow = true; mon.add(neck);
    const base = new THREE.Mesh(new RoundedBoxGeometry(.55, .02, .3, 2, .008), alu); base.position.set(0, .79, -.02); base.castShadow = true; mon.add(base);
    const glowL = new THREE.RectAreaLight(0xffe2cc, 2.2, 1.6, .96); glowL.position.set(0, 1.45, -.38); glowL.lookAt(0, 1.0, 1.5); S.add(glowL);

    // ---------- keyboard ----------
    const kb = new THREE.Group(); kb.position.set(-.05, .785, .22); kb.rotation.x = .04; S.add(kb);
    const kbBase = new THREE.Mesh(new RoundedBoxGeometry(1.06, .03, .4, 3, .012), alu); kbBase.castShadow = kbBase.receiveShadow = true; kb.add(kbBase);
    const keyGeo = new RoundedBoxGeometry(.074, .028, .074, 2, .012);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: .45, metalness: .1 });
    const keyPos: { x: number; z: number }[] = []; const charIdx: Record<string, number> = {};
    ROWS.forEach((row, r) => [...row].forEach((ch, i) => { charIdx[ch] = keyPos.length; keyPos.push({ x: -.43 + i * .087 + r * .022, z: -.13 + r * .087 }); }));
    const spaceI = keyPos.length; keyPos.push({ x: 0, z: .218 });
    const keys = new THREE.InstancedMesh(keyGeo, keyMat, keyPos.length); keys.castShadow = true; kb.add(keys);
    const space = new THREE.Mesh(new RoundedBoxGeometry(.5, .028, .074, 2, .012), keyMat); space.position.set(0, .03, .218); kb.add(space);
    const press = new Float32Array(keyPos.length); const M = new THREE.Matrix4();
    const accent = new THREE.Color(0xE9763A), base0 = new THREE.Color(0x2a2a2e);
    keyPos.forEach((_, i) => keys.setColorAt(i, base0));
    const hit = (ch: string) => { sound.key(); const k = ch.toLowerCase(); if (k === ' ') { press[spaceI] = 1; return; } const i = charIdx[k] ?? Math.floor(Math.random() * spaceI); press[i] = 1; };
    os.onKey = hit;
    // mouse + mug + phone + lamp
    const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .06, 6, 16), alu); mouse.rotation.x = Math.PI / 2; mouse.scale.set(1, 1, .55); mouse.position.set(.72, .8, .26); mouse.castShadow = true; S.add(mouse);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .14, 32), new THREE.MeshStandardMaterial({ color: 0xE9763A, roughness: .4 })); mug.position.set(-.95, .85, .18); mug.castShadow = true; S.add(mug);
    const phoneScreenC = document.createElement('canvas'); phoneScreenC.width = 256; phoneScreenC.height = 520; const pxc = phoneScreenC.getContext('2d')!;
    const pst = new THREE.CanvasTexture(phoneScreenC); pst.colorSpace = THREE.SRGBColorSpace;
    const phone = new THREE.Group(); phone.position.set(1.12, .785, .12); phone.rotation.y = -.35; S.add(phone);
    const pb = new THREE.Mesh(new RoundedBoxGeometry(.16, .012, .33, 3, .006), new THREE.MeshStandardMaterial({ color: 0x111, metalness: .7, roughness: .3 })); pb.castShadow = true; phone.add(pb);
    const ps = new THREE.Mesh(new THREE.PlaneGeometry(.145, .31), new THREE.MeshBasicMaterial({ map: pst, toneMapped: false })); ps.rotation.x = -Math.PI / 2; ps.position.y = .0065; phone.add(ps);
    let ring = 0; const drawPhone = (on: boolean) => {
      pxc.fillStyle = on ? '#1b120c' : '#000'; pxc.fillRect(0, 0, 256, 520);
      if (on) { pxc.fillStyle = '#E9763A'; pxc.beginPath(); pxc.arc(128, 170, 52, 0, 7); pxc.fill(); pxc.fillStyle = '#fff'; pxc.font = '600 34px sans-serif'; pxc.textAlign = 'center'; pxc.fillText('YB', 128, 182); pxc.font = '600 22px sans-serif'; pxc.fillText('Incoming call', 128, 270); pxc.fillStyle = '#bbb'; pxc.font = '18px sans-serif'; pxc.fillText('from Google Maps', 128, 298); pxc.fillStyle = '#34C759'; pxc.beginPath(); pxc.arc(128, 420, 34, 0, 7); pxc.fill(); }
      pst.needsUpdate = true;
    };
    drawPhone(false);
    const phoneLight = new THREE.PointLight(0xff9a5c, 0, .8); phoneLight.position.set(1.12, .9, .12); S.add(phoneLight);
    os.onCall = () => { ring = 4.5; drawPhone(true); sound.ring(); };
    // lamp
    const lamp = new THREE.Group(); lamp.position.set(-1.62, .78, -.6); S.add(lamp);
    const lm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: .7, roughness: .35 });
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .03, 32), lm); lamp.add(lb);
    const a1 = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .7, 12), lm); a1.position.set(.08, .34, 0); a1.rotation.z = -.25; lamp.add(a1);
    const a2 = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 12), lm); a2.position.set(.3, .72, .05); a2.rotation.z = -1.1; lamp.add(a2);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(.12, .18, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: .6, roughness: .4, side: THREE.DoubleSide })); shade.position.set(.52, .74, .08); shade.rotation.z = .6; lamp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffd7a0, toneMapped: false })); bulb.position.set(.56, .68, .08); lamp.add(bulb);
    const spot = new THREE.SpotLight(0xffb070, 18, 4, .85, .6, 1.6); spot.position.set(-1.08, 1.45, -.52); spot.target.position.set(-.2, .78, .1); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0004; S.add(spot, spot.target);
    S.add(new THREE.AmbientLight(0x2a1c14, .6));
    // dust in light
    const N = 260, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - .5) * 3.5; dp[i * 3 + 1] = .8 + Math.random() * 2.2; dp[i * 3 + 2] = -1.4 + Math.random() * 2.6; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffd2a8, size: .008, transparent: true, opacity: .55, depthWrite: false })); S.add(dust);

    // ---------- post ----------
    const comp = new EffectComposer(R); comp.addPass(new RenderPass(S, C));
    const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .3, .5, .93); comp.addPass(bloom); comp.addPass(new OutputPass());
    const resize = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); comp.setSize(w, h); C.aspect = w / h; C.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);

    // ---------- input ----------
    const onKey = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement; if (tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return;
      if (progress.current > .55 || !vis) return;
      if (os.key(e)) { e.preventDefault(); setTyping(true); }
    };
    addEventListener('keydown', onKey);
    let mx = 0, my = 0; const pmv = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }; addEventListener('pointermove', pmv);
    let vis = true; const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv);
    os.autoplay();

    // camera path
    const P0 = new THREE.Vector3(1.75, 1.85, 3.2), L0 = new THREE.Vector3(-.75, 1.18, -.4);
    const P1 = new THREE.Vector3(.15, 1.55, 2.15), L1 = new THREE.Vector3(0, 1.38, -.42);
    const P2 = new THREE.Vector3(0, 1.45, .62), L2 = new THREE.Vector3(0, 1.45, -.42);
    const cp = new THREE.Vector3(), cl = new THREE.Vector3();
    const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const clk = new THREE.Clock(); let id = 0, last = 0, sm = 0;
    const loop = () => {
      id = requestAnimationFrame(loop); if (!vis) return;
      const t = clk.getElapsedTime(), dt = Math.min(.05, t - last); last = t;
      sm += (progress.current - sm) * .12;
      const p = sm;
      if (p < .45) { const k = ease(p / .45); cp.lerpVectors(P0, P1, k); cl.lerpVectors(L0, L1, k); }
      else { const k = ease(Math.min(1, (p - .45) / .55)); cp.lerpVectors(P1, P2, k); cl.lerpVectors(L1, L2, k); }
      const sway = 1 - Math.min(1, p * 1.6);
      C.position.set(cp.x + mx * .25 * sway + Math.sin(t * .3) * .03 * sway, cp.y - my * .12 * sway, cp.z);
      C.lookAt(cl);
      // keys
      for (let i = 0; i < keyPos.length; i++) { press[i] = Math.max(0, press[i] - dt * 7); const k = keyPos[i]; M.makeTranslation(k.x, .03 - press[i] * .014, k.z); if (i !== spaceI) keys.setMatrixAt(i, M); keys.setColorAt(i, base0.clone().lerp(accent, press[i] * .9)); }
      space.position.y = .03 - press[spaceI] * .014;
      keys.instanceMatrix.needsUpdate = true; if (keys.instanceColor) keys.instanceColor.needsUpdate = true;
      // phone ring
      if (ring > 0) { ring -= dt; phoneLight.intensity = 1.2 + Math.sin(t * 18) * .6; phone.position.x = 1.12 + Math.sin(t * 60) * .002; if (ring <= 0) { drawPhone(false); phoneLight.intensity = 0; } }
      dust.rotation.y = t * .01; dust.position.y = Math.sin(t * .2) * .03;
      os.draw(t); st.needsUpdate = true;
      bloom.strength = .3 + p * .1;
      comp.render();
    };
    loop();
    return () => { os.stop = true; cancelAnimationFrame(id); removeEventListener('resize', resize); removeEventListener('keydown', onKey); removeEventListener('pointermove', pmv); io.disconnect(); vid.pause(); R.dispose(); };
  }, [progress]);
  return <><canvas ref={ref} className="desk-cv" aria-label="3D desk with a monitor running Code Related's ranking code" />{typing && <span className="desk-typing mono">● live terminal · you are typing</span>}</>;
}
