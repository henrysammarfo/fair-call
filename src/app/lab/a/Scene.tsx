'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { QUOTE_PATHS } from '@/components/brand/quotePaths';
import type { LogoKey } from '@/components/brand/Marks';

const LIT = new THREE.Color('#4ade80');
const bevel = { depth: 0.26, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 5, curveSegments: 24 };
const white = <meshPhysicalMaterial color="#f4f4f5" metalness={0.3} roughness={0.26} clearcoat={0.6} emissive="#ffffff" emissiveIntensity={0.28} envMapIntensity={1.1} side={THREE.DoubleSide} />;
const lit = <meshStandardMaterial color="#baffd0" emissive={LIT} emissiveIntensity={2.4} roughness={0.3} toneMapped={false} side={THREE.DoubleSide} />;

function PeakMark() {
  const geo = useMemo(() => {
    const s = 0.046; const pts: [number, number][] = [[32, 13], [50, 49], [40.8, 49], [32, 30.4], [23.2, 49], [14, 49]];
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => { const X = (x - 32) * s, Y = -(y - 31) * s; i ? sh.lineTo(X, Y) : sh.moveTo(X, Y); }); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, bevel);
  }, []);
  return (
    <group position={[0, 0.02, 0.28]}>
      <mesh geometry={geo}>{white}</mesh>
      <mesh position={[0, -0.47, 0.2]}><sphereGeometry args={[0.17, 48, 48]} />{lit}</mesh>
      <pointLight position={[0, -0.47, 0.9]} color="#4ade80" intensity={6} distance={4} />
    </group>
  );
}
/** a bar with one rounded end and one flat end, so two of them join flush */
function capGeo(w: number, h: number, round: 'top' | 'bottom' | 'both') {
  const r = w / 2, sh = new THREE.Shape(); const x = w / 2;
  if (round === 'both') { sh.moveTo(-x, r); sh.lineTo(-x, h - r); sh.absarc(0, h - r, r, Math.PI, 0, true); sh.lineTo(x, r); sh.absarc(0, r, r, 0, Math.PI, true); }
  else if (round === 'top') { sh.moveTo(-x, 0); sh.lineTo(x, 0); sh.lineTo(x, h - r); sh.absarc(0, h - r, r, 0, Math.PI, false); sh.lineTo(-x, 0); }
  else { sh.moveTo(-x, h); sh.lineTo(-x, r); sh.absarc(0, r, r, Math.PI, Math.PI * 2, false); sh.lineTo(x, h); sh.lineTo(-x, h); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 6, curveSegments: 32 }); g.translate(0, 0, -0.15); return g;
}
function TallyMark() {
  const g = useMemo(() => ({ l: capGeo(0.56, 1.7, 'both'), lo: capGeo(0.56, 1.0, 'bottom'), up: capGeo(0.56, 0.7, 'top') }), []);
  return (
    <group position={[0, 0, 0.36]} rotation={[0, 0, -0.0]}>
      <mesh geometry={g.l} position={[-0.42, -0.85, 0]}>{white}</mesh>
      <mesh geometry={g.lo} position={[0.42, -0.85, 0]}>{white}</mesh>
      <mesh geometry={g.up} position={[0.42, 0.17, 0]}>{lit}</mesh>
      <pointLight position={[0.6, 0.6, 1]} color="#4ade80" intensity={5} distance={4} />
    </group>
  );
}
function QuoteMark() {
  const geos = useMemo(() => {
    const loader = new SVGLoader();
    return QUOTE_PATHS.map((d) => {
      const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
      const shapes = SVGLoader.createShapes(data.paths[0]);
      const g = new THREE.ExtrudeGeometry(shapes, bevel);
      g.scale(0.052, -0.052, 1); g.translate(-16.2 * 0.052, -61.6 * -0.052 * -1 + 0, 0); return g;
    });
  }, []);
  return (
    <group position={[0, 0, 0.28]}>
      <mesh geometry={geos[0]}>{white}</mesh>
      <mesh geometry={geos[1]}>{lit}</mesh>
      <pointLight position={[0.5, 0, 1]} color="#4ade80" intensity={5} distance={4} />
    </group>
  );
}

function Orbiter({ r, speed, tilt, spin, phase, color }: { r: number; speed: number; tilt: number; spin: number; phase: number; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { const t = clock.elapsedTime * speed + phase; if (ref.current) ref.current.position.set(Math.cos(t) * r, 0, Math.sin(t) * r); });
  return (
    <group rotation={[tilt, spin, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.004, 8, 200]} /><meshBasicMaterial color={color} transparent opacity={0.22} toneMapped={false} /></mesh>
      <group ref={ref}>
        <mesh><sphereGeometry args={[0.055, 24, 24]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
        <mesh><sphereGeometry args={[0.14, 24, 24]} /><meshBasicMaterial color={color} transparent opacity={0.14} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

function Dust() {
  const geo = useMemo(() => { const n = 1100, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const r = 2.6 + Math.random() * 5, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1); a.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, r * Math.cos(ph) - 1], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  const ref = useRef<THREE.Points>(null); useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.02; });
  return <points ref={ref} geometry={geo}><pointsMaterial size={0.018} color="#bfe9d0" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation /></points>;
}

function Rig({ k }: { k: LogoKey }) {
  const g = useRef<THREE.Group>(null); const { size, camera } = useThree();
  const narrow = size.width < 700;
  useFrame(({ pointer, clock }, d) => {
    const sy = typeof window === 'undefined' ? 0 : window.scrollY / Math.max(1, window.innerHeight);
    const ty = -0.5 + pointer.x * 0.35 + sy * 3.2 + Math.sin(clock.elapsedTime * 0.4) * 0.08;
    const tx = -pointer.y * 0.2 + 0.18 + sy * 0.5;
    if (g.current) { g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, ty, 3.5, d); g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, tx, 3.5, d); g.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.06; }
  });
  camera.position.z = narrow ? 9.6 : 8.2;
  return (
    <group position={[narrow ? 0 : 2.15, narrow ? 0.25 : -0.1, 0]}><group ref={g} scale={narrow ? 0.8 : 1}>
      <RoundedBox args={[2.5, 2.5, 0.6]} radius={0.46} smoothness={10}>
        <meshPhysicalMaterial color="#0a0a0f" metalness={0.75} roughness={0.1} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.5} />
      </RoundedBox>
      {k === 'peak' ? <PeakMark /> : k === 'tally' ? <TallyMark /> : <QuoteMark />}
    </group></group>
  );
}

export default function Scene({ k }: { k: LogoKey }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 36 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0 }}>
      <ambientLight intensity={0.25} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} position={[-4, 3, 3]} scale={[5, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3.5} position={[5, -1, 2]} scale={[4, 6, 1]} color="#8aa0ff" />
        <Lightformer form="ring" intensity={4} position={[0, 3, -3]} scale={4} color="#ffb27a" />
        <Lightformer form="rect" intensity={1.4} position={[0, -4, 3]} scale={[8, 1, 1]} color="#9fe8bd" />
      </Environment>
      <Rig k={k} />
      <Orbiter r={2.5} speed={0.5} tilt={1.2} spin={0.3} phase={0} color="#4ade80" />
      <Orbiter r={2.85} speed={-0.38} tilt={0.55} spin={-0.6} phase={2.1} color="#ffb27a" />
      <Orbiter r={2.2} speed={0.65} tilt={-0.9} spin={0.9} phase={4.0} color="#8aa0ff" />
      <Dust />
      <EffectComposer multisampling={0}><Bloom intensity={0.55} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur /></EffectComposer>
    </Canvas>
  );
}
