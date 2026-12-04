'use client';
import { useEffect, useRef } from 'react';
// Stripe-style flowing mesh gradient in a raw WebGL fragment shader.
const FS = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
vec3 h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(vec3(p.x*p.y*p.z,p.x+p.y*p.z,p.x*p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i).x,h(i+vec3(1,0,0)).x,f.x),mix(h(i+vec3(0,1,0)).x,h(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h(i+vec3(0,0,1)).x,h(i+vec3(1,0,1)).x,f.x),mix(h(i+vec3(0,1,1)).x,h(i+vec3(1,1,1)).x,f.x),f.y),f.z);}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;float tt=t*.06;
float a=n(vec3(p*1.2+m*.3,tt));float b=n(vec3(p*2.1-a,tt*1.6+4.));float c=n(vec3(p*.7+b*.8,tt*.7+9.));
vec3 ink=vec3(.039,.039,.047);vec3 o=vec3(.91,.46,.23);vec3 pe=vec3(.97,.86,.77);vec3 pl=vec3(.36,.2,.42);
vec3 col=ink;col=mix(col,pl*.55,smoothstep(.35,.85,a)*.65);col=mix(col,o*.75,smoothstep(.45,.95,b)*.55);col=mix(col,pe*.35,smoothstep(.6,1.,c)*.4);
col*=smoothstep(1.25,.2,length(uv-vec2(.5,.35)));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.025;
gl_FragColor=vec4(col,1.);}`;
export default function ShaderBg({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false }); if (!gl) return;
    const sh = (ty: number, s: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    let mx = 0, my = 0, tx = 0, ty2 = 0; const pm = (e: PointerEvent) => { tx = e.clientX / innerWidth; ty2 = e.clientY / innerHeight; }; addEventListener('pointermove', pm);
    const rs = () => { const d = Math.min(devicePixelRatio, 1) * .6; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); }; rs(); addEventListener('resize', rs);
    let vis = false; const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv);
    let id = 0; const t0 = performance.now();
    const loop = () => { id = requestAnimationFrame(loop); if (!vis) return; mx += (tx - mx) * .03; my += (ty2 - my) * .03; gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform2f(uM, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    loop();
    return () => { cancelAnimationFrame(id); removeEventListener('pointermove', pm); removeEventListener('resize', rs); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className={'shbg ' + className} aria-hidden />;
}
