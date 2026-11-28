'use client';
// design-standard/recipes/three-recipes.tsx — React Three Fiber recipes (MDX particle cloud, Marcelo "Glow Box").
// Load with next/dynamic({ ssr:false }); render a static poster image under reduced motion or no WebGL.
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/* 1. PARTICLE MORPH — N points that tween between two target shapes (sphere ⇄ "check"/coin/etc.).
   The real technique: sample both shapes to equal-length Float32Arrays (MeshSurfaceSampler for meshes),
   then lerp in the vertex shader with a uniform. Noise adds the "breathing" drift. */
const vert = /* glsl */ `
  uniform float uT; uniform float uTime; attribute vec3 aTarget; attribute float aSeed;
  varying float vAlpha;
  void main() {
    float t = smoothstep(0.0, 1.0, clamp(uT * 1.4 - aSeed * 0.4, 0.0, 1.0)); // per-particle stagger
    vec3 p = mix(position, aTarget, t);
    p += 0.02 * vec3(sin(uTime + aSeed * 40.0), cos(uTime * 1.3 + aSeed * 30.0), sin(uTime * 0.7 + aSeed * 20.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + aSeed * 2.5) * (3.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    vAlpha = 0.35 + aSeed * 0.65;
  }`;
const frag = /* glsl */ `
  uniform vec3 uColor; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;   // soft round sprite
    gl_FragColor = vec4(uColor, a);
  }`;

function sphere(n: number, r = 1) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = Math.random(), v = Math.random(); const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1); const rr = r * Math.cbrt(Math.random());
    a.set([rr * Math.sin(ph) * Math.cos(th), rr * Math.sin(ph) * Math.sin(th), rr * Math.cos(ph)], i * 3); }
  return a;
}
function disc(n: number, r = 1.2) { // coin / seal shape
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = Math.random() * Math.PI * 2, rr = r * Math.sqrt(Math.random()); a.set([rr * Math.cos(th), rr * Math.sin(th), (Math.random() - 0.5) * 0.12], i * 3); }
  return a;
}

function Particles({ count = 12000, morph }: { count?: number; morph: { current: number } }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(sphere(count), 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(disc(count), 3));
    const seeds = new Float32Array(count); for (let i = 0; i < count; i++) seeds[i] = Math.random();
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color('#ffb38a') } }), []);
  useFrame((state, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uT.value = THREE.MathUtils.damp(mat.current.uniforms.uT.value, morph.current, 3, dt); // frame-rate independent ease
  });
  return (
    <points geometry={geo} rotation={[0.3, 0, 0]}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export function ParticleHero({ morphTo = 0 }: { morphTo?: number }) {
  const morph = useRef(morphTo); morph.current = morphTo; // drive from scroll progress or a state change (e.g. verdict reached)
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 3.2], fov: 45 }} gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}>
      <Particles morph={morph} />
    </Canvas>
  );
}

/* 2. GLOW ORB / GLOW BOX — fresnel rim + soft inner gradient; cheap, looks like Marcelo's WebGL glow. */
const orbFrag = /* glsl */ `
  uniform float uTime; uniform vec3 uA; uniform vec3 uB; varying vec3 vN; varying vec3 vV;
  void main() {
    float fres = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2);
    float band = 0.5 + 0.5 * sin(uTime * 0.8 + vN.y * 3.0);
    vec3 col = mix(uA, uB, band) + fres * 1.4;
    gl_FragColor = vec4(col, 0.85 + fres * 0.15);
  }`;
const orbVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
export function GlowOrb() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uA: { value: new THREE.Color('#7c3aed') }, uB: { value: new THREE.Color('#60a5fa') } }), []);
  useFrame((s) => { if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <mesh>
      <sphereGeometry args={[1, 96, 96]} />
      <shaderMaterial ref={mat} vertexShader={orbVert} fragmentShader={orbFrag} uniforms={uniforms} transparent />
    </mesh>
  );
}
