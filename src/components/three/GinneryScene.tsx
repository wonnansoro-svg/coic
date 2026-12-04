import { MutableRefObject, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GinneryStage, Vec3 } from '../../types/home';

const C = {
  slab: '#ECE9E3',
  white: '#FAF9F6',
  gray: '#CFCAC1',
  dark: '#3A3A3A',
  orange: '#F77F00',
  green: '#009E60',
  forest: '#0A5C36',
};

const FLOOR_H = 1.05;
const GAP = 1.25;

export interface GinnerySceneProps {
  stages: GinneryStage[];
  progress: MutableRefObject<number>;
  /** Étiquettes DOM (une par étage), rendues hors du Canvas et positionnées ici. */
  labelEls: MutableRefObject<(HTMLDivElement | null)[]>;
  running: boolean;
}

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

function B({ p, s, c, r }: { p: Vec3; s: Vec3; c: string; r?: Vec3 }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
  );
}

function Cyl({ p, r, h, c, rot }: { p: Vec3; r: number; h: number; c: string; rot?: Vec3 }) {
  return (
    <mesh position={p} rotation={rot} castShadow>
      <cylinderGeometry args={[r, r, h, 14]} />
      <meshStandardMaterial color={c} roughness={0.7} />
    </mesh>
  );
}

/** Machines de chaque étage (01 → 06). */
function Machines({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <B p={[-2.2, 0.35, 0]} s={[2.2, 0.6, 1.3]} c={C.orange} />
          <mesh position={[0.6, 0.06, 0.2]} castShadow>
            <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#FFFFFF" roughness={1} />
          </mesh>
          <B p={[2.6, 0.1, 0]} s={[1.4, 0.12, 1.4]} c={C.dark} />
        </>
      );
    case 1:
      return (
        <>
          <Cyl p={[-1.6, 0.5, 0]} r={0.55} h={0.9} c={C.gray} />
          <Cyl p={[0, 0.5, 0]} r={0.55} h={0.9} c={C.gray} />
          <B p={[1.9, 0.4, 0]} s={[1.8, 0.7, 1]} c={C.green} />
          <B p={[-0.8, 0.88, 0]} s={[2.6, 0.12, 0.25]} c={C.orange} />
        </>
      );
    case 2:
      return (
        <>
          {[-2.4, -0.8, 0.8, 2.4].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <B p={[0, 0.35, 0]} s={[1.1, 0.6, 1.2]} c={C.white} />
              <B p={[0, 0.72, 0]} s={[1.1, 0.14, 1.2]} c={C.orange} />
            </group>
          ))}
        </>
      );
    case 3:
      return (
        <>
          {[-1.2, 0, 1.2].map((z, i) => (
            <Cyl key={z} p={[0, 0.42, z * 0.8]} r={0.3} h={5.4} c={i === 1 ? C.green : C.gray} rot={[0, 0, Math.PI / 2]} />
          ))}
        </>
      );
    case 4:
      return (
        <>
          <B p={[-1.8, 0.48, 0]} s={[1.3, 0.86, 1.3]} c={C.forest} />
          {[0, 1, 2].map((x) =>
            [0, 1].map((y) => <B key={`${x}-${y}`} p={[0.4 + x * 0.85, 0.22 + y * 0.42, 0]} s={[0.75, 0.38, 0.6]} c="#FFFFFF" />)
          )}
        </>
      );
    default:
      return (
        <>
          {[-1.6, 1.2].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <B p={[0, 0.35, 0]} s={[2, 0.08, 1]} c={C.white} />
              <B p={[0, 0.16, 0]} s={[1.8, 0.3, 0.1]} c={C.gray} />
              <mesh position={[0, 0.62, -0.2]}>
                <boxGeometry args={[0.8, 0.5, 0.06]} />
                <meshStandardMaterial color="#111" emissive={C.green} emissiveIntensity={0.6} />
              </mesh>
            </group>
          ))}
        </>
      );
  }
}

function Factory({ stages, progress, labelEls }: Omit<GinnerySceneProps, 'running'>) {
  const root = useRef<THREE.Group>(null);
  const floors = useRef<(THREE.Group | null)[]>([]);
  const anchors = useRef<(THREE.Group | null)[]>([]);
  const shell = useRef<THREE.MeshStandardMaterial[]>([]);
  const { camera, size } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = progress.current;
    const g = root.current;
    if (!g) return;
    // Façade → vue de dessus → trois-quarts
    const toTop = smooth(0.18, 0.42, p);
    const toThreeQuarter = smooth(0.45, 0.7, p);
    g.rotation.x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.12, 1.2, toTop), 0.42, toThreeQuarter);
    g.rotation.y = THREE.MathUtils.lerp(0, -0.72, toThreeQuarter) + (1 - toTop) * Math.sin(p * 8) * 0.04;
    // Éclatement étage par étage
    const explode = smooth(0.5, 0.85, p);
    floors.current.forEach((f, i) => {
      if (f) f.position.y = i * (FLOOR_H + GAP * explode);
    });
    const total = stages.length * FLOOR_H + (stages.length - 1) * GAP * explode;
    g.position.y = -total / 2 + 0.4;
    // Enveloppe du bâtiment qui s'efface
    const shellOpacity = 1 - smooth(0.2, 0.5, p);
    shell.current.forEach((m) => {
      m.opacity = shellOpacity;
      m.visible = shellOpacity > 0.01;
    });
    // Étiquettes DOM : projection du point d'ancrage de chaque étage à l'écran.
    g.updateMatrixWorld();
    labelEls.current.forEach((el, i) => {
      const anchor = anchors.current[i];
      if (!el || !anchor) return;
      const o = smooth(0.62 + i * 0.03, 0.75 + i * 0.03, p);
      anchor.getWorldPosition(tmp).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width + (1 - o) * 16;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      el.style.opacity = String(o);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateY(-50%)`;
    });
  });

  const height = stages.length * FLOOR_H;

  return (
    <group ref={root}>
      {stages.map((stage, i) => (
        <group
          key={stage.num}
          ref={(el) => {
            floors.current[i] = el;
          }}
        >
          <B p={[0, 0.05, 0]} s={[7, 0.1, 3.6]} c={C.slab} />
          <B p={[0, 0.5, -1.75]} s={[7, 0.9, 0.08]} c={C.white} />
          <B p={[-3.46, 0.5, 0]} s={[0.08, 0.9, 3.6]} c={C.white} />
          <Machines index={i} />
          <group
            position={[3.7, 0.4, 1.8]}
            ref={(el) => {
              anchors.current[i] = el;
            }}
          />
        </group>
      ))}
      {/* Enveloppe (façade + toit) */}
      <group>
        {[
          { p: [0, height / 2, 1.82] as Vec3, s: [7.1, height, 0.08] as Vec3, c: C.white },
          { p: [3.52, height / 2, 0] as Vec3, s: [0.08, height, 3.7] as Vec3, c: C.white },
          { p: [0, height + 0.08, 0] as Vec3, s: [7.4, 0.16, 3.9] as Vec3, c: C.orange },
        ].map((w, i) => (
          <mesh key={i} position={w.p} castShadow>
            <boxGeometry args={w.s} />
            <meshStandardMaterial
              ref={(m) => {
                if (m) shell.current[i] = m;
              }}
              color={w.c}
              transparent
            />
          </mesh>
        ))}
        {/* Bandeaux de fenêtres sur la façade */}
        {stages.map((s, i) => (
          <mesh key={s.num} position={[0, i * FLOOR_H + 0.55, 1.87]}>
            <boxGeometry args={[6, 0.28, 0.02]} />
            <meshStandardMaterial
              ref={(m) => {
                if (m) shell.current[3 + i] = m;
              }}
              color={i % 2 ? C.green : '#2B2B2B'}
              transparent
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function GinneryScene({ stages, progress, labelEls, running }: GinnerySceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [0, 2, 30], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <hemisphereLight args={['#ffffff', '#d9d3c7', 1]} />
      <directionalLight position={[8, 14, 10]} intensity={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Factory stages={stages} progress={progress} labelEls={labelEls} />
    </Canvas>
  );
}
