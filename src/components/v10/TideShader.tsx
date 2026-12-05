'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/* Scrolltide-style animated gradient field: warm amber to the left, deep blue to the right, flowing noise, stars. */
const frag = /* glsl */ `
  precision highp float; uniform float uT; uniform vec2 uR; uniform vec2 uM; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.02+vec2(3.1,1.7); a*=.5; } return s; }
  void main(){
    vec2 uv = vUv; vec2 p = (uv - .5) * vec2(uR.x/uR.y, 1.);
    float t = uT * .06;
    vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 + vec2(5.2,1.3) - t));
    float f = fbm(p*1.3 + 1.7*q + vec2(t*.8, -t*.5) + uM*.15);
    vec3 amber = vec3(1.0,.42,.12), rose = vec3(.78,.16,.38), blue = vec3(.07,.30,.95), teal = vec3(.0,.72,.62);
    float side = smoothstep(-.55,.55,p.x + (f-.5)*.9);
    vec3 col = mix(mix(amber, rose, smoothstep(.3,.8,f)), mix(blue, teal, smoothstep(.45,.9,f)), side);
    float veil = smoothstep(.95, .1, length(p*vec2(.8,1.0) + vec2(0.,.1)));
    col *= (.18 + .9*veil) * (.55 + .8*f);
    col = mix(col, vec3(.02,.02,.03), smoothstep(.05,-.5,p.y) * .85);   // fade to near-black at the bottom
    float st = step(.9965, h(floor(uv*uR/2.2))) * (.4+.6*sin(uT*2.+h(floor(uv*uR/2.2))*30.));
    col += st * .6;
    gl_FragColor = vec4(col, 1.);
  }`;
function Field() {
  const m = useRef<THREE.ShaderMaterial>(null);
  const u = useMemo(() => ({ uT: { value: 0 }, uR: { value: new THREE.Vector2(1, 1) }, uM: { value: new THREE.Vector2() } }), []);
  useFrame(({ clock, size, pointer }) => { if (m.current) { m.current.uniforms.uT.value = clock.elapsedTime; m.current.uniforms.uR.value.set(size.width, size.height); m.current.uniforms.uM.value.lerp(pointer, .05); } });
  return <mesh><planeGeometry args={[2, 2]} /><shaderMaterial ref={m} uniforms={u} vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`} fragmentShader={frag} depthTest={false} /></mesh>;
}
function lowPower() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return true;
  if ((n.deviceMemory ?? 8) <= 4 || (n.hardwareConcurrency ?? 8) <= 4) return true;
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return true; } catch { return true; }
  return false;
}
/** Live tide on capable devices; a still painting of the same field on low-power phones, save-data, or reduced motion. */
export default function Shader() {
  const [live, setLive] = useState(false);
  useEffect(() => { setLive(!lowPower()); }, []);
  if (!live) return <div className="t-still" aria-hidden />;
  return <Canvas dpr={[1, 1.5]} gl={{ antialias: false }} style={{ position: 'absolute', inset: 0 }}><Field /></Canvas>;
}
