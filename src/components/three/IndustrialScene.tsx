import { MutableRefObject, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Instance, Instances, OrthographicCamera } from '@react-three/drei';
import * as THREE from 'three';
import type { SiteZone, Vec3 } from '../../types/home';
import { OverlayProjector } from './OverlayProjector';

const C = {
  ground: '#FFFFFF',
  grass: '#EAF4E2',
  white: '#F7F5F2',
  gray: '#D4D0C8',
  dark: '#3B3B3B',
  road: '#C9C3B8',
  orange: '#F77F00',
  green: '#009E60',
  tree: '#1F5A3A',
  bush: '#3E8E4E',
  water: '#BFD9F2',
  glass: '#A9CBE0',
  window: '#FFD9A3',
};

export interface IndustrialSceneProps {
  zones: SiteZone[];
  activeIndex: number;
  /** Boutons « + » rendus dans le DOM par la section, positionnés ici à chaque image. */
  hotspotEls: MutableRefObject<Map<string, HTMLElement>>;
  running: boolean;
  shadows: boolean;
}

/* ───────────── Primitives ───────────── */

interface BoxProps {
  position: Vec3;
  size: Vec3;
  color: string;
  rotation?: Vec3;
}

function Box({ position, size, color, rotation }: BoxProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

function Tree({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.6, 5]} />
        <meshStandardMaterial color="#6B4E31" />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <coneGeometry args={[0.55, 1.3, 6]} />
        <meshStandardMaterial color={C.tree} flatShading />
      </mesh>
    </group>
  );
}

/** Fenêtres qui s'allument et s'éteignent doucement. */
function Windows({ position, width, count, phase = 0 }: { position: Vec3; width: number; count: number; phase?: number }) {
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => {
    mats.current.forEach((m, i) => {
      const on = Math.sin(clock.elapsedTime * 0.8 + i * 1.7 + phase) > 0.2;
      m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, on ? 1.2 : 0.05, 0.08);
    });
  });
  const step = width / count;
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} position={[-width / 2 + step * (i + 0.5), 0, 0]}>
          <boxGeometry args={[step * 0.6, 0.35, 0.05]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            color={C.window}
            emissive={C.window}
            emissiveIntensity={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

interface BuildingProps {
  position: Vec3;
  size: Vec3;
  roof: string;
  windows?: number;
  phase?: number;
}

function Building({ position, size, roof, windows = 0, phase = 0 }: BuildingProps) {
  const [w, h, d] = size;
  return (
    <group position={position}>
      <Box position={[0, h / 2, 0]} size={[w, h, d]} color={C.white} />
      <Box position={[0, h + 0.08, 0]} size={[w + 0.2, 0.16, d + 0.2]} color={roof} />
      {windows > 0 &&
        Array.from({ length: Math.max(1, Math.floor(h / 0.9)) }, (_, floor) => (
          <Windows key={floor} position={[0, 0.55 + floor * 0.9, d / 2 + 0.03]} width={w * 0.85} count={windows} phase={phase + floor} />
        ))}
    </group>
  );
}

/* ───────────── Drapeau ivoirien qui flotte ───────────── */

function Flag({ position }: { position: Vec3 }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.5, 1, 15, 6);
    const colors: number[] = [];
    const pos = g.attributes.position;
    const orange = new THREE.Color(C.orange);
    const white = new THREE.Color('#FFFFFF');
    const green = new THREE.Color(C.green);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 0.75; // 0 → 1.5
      const col = x < 0.5 ? orange : x < 1 ? white : green;
      colors.push(col.r, col.g, col.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.translate(0.75, 0, 0);
    return g;
  }, []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);

  useFrame(({ clock }) => {
    const pos = geo.attributes.position;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      pos.setZ(i, Math.sin(x * 3.2 - t * 4) * 0.12 * (x / 1.5));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 3.2, 6]} />
        <meshStandardMaterial color={C.gray} />
      </mesh>
      <mesh geometry={geo} position={[0.03, 2.65, 0]}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ───────────── Champs de coton & cueilleurs ───────────── */

function CottonField({ position, rows = 6, cols = 9 }: { position: Vec3; rows?: number; cols?: number }) {
  const points = useMemo(() => {
    const out: Vec3[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([c * 0.62 - (cols * 0.62) / 2, 0, r * 0.7 - (rows * 0.7) / 2]);
    return out;
  }, [rows, cols]);
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[cols * 0.62 + 0.6, rows * 0.7 + 0.6]} />
        <meshStandardMaterial color="#C9B28C" />
      </mesh>
      <Instances limit={points.length}>
        <icosahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={C.bush} flatShading />
        {points.map((p) => (
          <Instance key={`b${p[0]}-${p[2]}`} position={[p[0], 0.22, p[2]]} />
        ))}
      </Instances>
      <Instances limit={points.length}>
        <sphereGeometry args={[0.11, 6, 5]} />
        <meshStandardMaterial color="#FFFFFF" />
        {points.map((p, i) => (
          <Instance key={`c${p[0]}-${p[2]}`} position={[p[0] + (i % 2 ? 0.08 : -0.08), 0.42, p[2]]} />
        ))}
      </Instances>
    </group>
  );
}

function Picker({ position, phase }: { position: Vec3; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * 0.35 + phase;
    g.position.x = position[0] + Math.sin(t) * 1.6;
    g.position.y = Math.abs(Math.sin(clock.elapsedTime * 6 + phase)) * 0.05;
    g.rotation.y = Math.cos(t) > 0 ? Math.PI / 2 : -Math.PI / 2;
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.13, 0.5, 6]} />
        <meshStandardMaterial color={phase % 2 > 1 ? C.orange : C.green} />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial color="#5A3A22" />
      </mesh>
    </group>
  );
}

/* ───────────── Camions sur la route ───────────── */

function Truck({ curve, offset, speed }: { curve: THREE.CatmullRomCurve3; offset: number; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = (clock.elapsedTime * speed + offset) % 1;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    g.position.set(p.x, 0.05, p.z);
    tmp.copy(p).add(tan);
    g.lookAt(tmp.x, 0.05, tmp.z);
  });
  return (
    <group ref={ref}>
      <Box position={[0, 0.4, 0.75]} size={[0.6, 0.6, 0.5]} color={C.orange} />
      <Box position={[0, 0.45, -0.15]} size={[0.66, 0.7, 1.25]} color={C.white} />
      <Box position={[0, 0.12, 0.25]} size={[0.62, 0.14, 1.9]} color={C.dark} />
    </group>
  );
}

function Road({ curve }: { curve: THREE.CatmullRomCurve3 }) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.55, 4, true), [curve]);
  return (
    <mesh geometry={geo} scale={[1, 0.04, 1]} position={[0, 0.02, 0]} receiveShadow>
      <meshStandardMaterial color={C.road} />
    </mesh>
  );
}

/* ───────────── Zones ───────────── */

function HQ() {
  return (
    <group position={[0, 0, 0]}>
      <Building position={[0, 0, 0]} size={[4, 2.7, 2.6]} roof={C.green} windows={6} />
      <Building position={[3.4, 0, 0.6]} size={[2, 1.5, 2]} roof={C.orange} windows={3} phase={2} />
      <Flag position={[-3, 0, 1.6]} />
      <Tree position={[-2.6, 0, -1.6]} />
      <Tree position={[2, 0, -2.2]} scale={0.8} />
      <Tree position={[4.8, 0, -1]} scale={1.1} />
    </group>
  );
}

function Fields() {
  return (
    <group position={[-15, 0, -9]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color={C.grass} />
      </mesh>
      <CottonField position={[-3.5, 0, -2.4]} />
      <CottonField position={[3, 0, -2.4]} rows={5} cols={7} />
      <CottonField position={[-0.5, 0, 3]} rows={4} cols={12} />
      <Picker position={[-3.5, 0, -2.4]} phase={0} />
      <Picker position={[3, 0, -2.2]} phase={1.4} />
      <Picker position={[-0.5, 0, 3.1]} phase={2.6} />
      <Building position={[6.4, 0, 3.2]} size={[1.6, 1, 1.4]} roof={C.orange} />
      {[[-7, -5], [-7.2, 1], [7, -5], [-6.5, 5], [6.8, -1.5]].map(([x, z]) => (
        <Tree key={`${x}${z}`} position={[x, 0, z]} scale={1.2} />
      ))}
    </group>
  );
}

function InputsWarehouse() {
  return (
    <group position={[-11, 0, 7]}>
      <Building position={[0, 0, 0]} size={[7, 2, 3]} roof={C.orange} windows={8} phase={1} />
      {[0, 1, 2].map((i) => (
        <group key={i} position={[-2.4 + i * 1.6, 0, 2.6]}>
          <Box position={[0, 0.2, 0]} size={[1.1, 0.4, 0.9]} color={C.green} />
          <Box position={[0, 0.55, 0]} size={[1, 0.3, 0.8]} color={C.white} />
        </group>
      ))}
      <Tree position={[4.4, 0, -1]} />
    </group>
  );
}

function Gins() {
  return (
    <group position={[5, 0, -11]}>
      <Building position={[0, 0, 0]} size={[6, 3, 4]} roof={C.orange} windows={8} phase={3} />
      <Building position={[4.6, 0, 1]} size={[2.6, 2, 2.6]} roof={C.green} windows={3} />
      {[-2, -0.6, 0.8].map((x) => (
        <group key={x} position={[x, 0, -3.4]}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <cylinderGeometry args={[0.6, 0.6, 3.2, 10]} />
            <meshStandardMaterial color={C.gray} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <coneGeometry args={[0.62, 0.4, 10]} />
            <meshStandardMaterial color={C.white} />
          </mesh>
        </group>
      ))}
      <mesh position={[-3.6, 2.4, 1.2]} castShadow>
        <cylinderGeometry args={[0.2, 0.26, 4.8, 8]} />
        <meshStandardMaterial color={C.dark} />
      </mesh>
      {/* Tas de coton-graine sur l'aire de réception */}
      {[[-1.5, 3.4], [0.4, 3.7], [2, 3.3]].map(([x, z]) => (
        <mesh key={x} position={[x, 0, z]} castShadow>
          <sphereGeometry args={[0.8, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FFFFFF" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Lab() {
  return (
    <group position={[12, 0, -1]}>
      <Box position={[0, 0.9, 0]} size={[3.2, 1.8, 2.4]} color={C.white} />
      <Box position={[0, 0.9, 1.22]} size={[2.6, 1.1, 0.04]} color={C.glass} />
      <Box position={[0, 1.88, 0]} size={[3.4, 0.16, 2.6]} color={C.green} />
      <mesh position={[1, 2.4, -0.5]}>
        <cylinderGeometry args={[0.03, 0.03, 1, 6]} />
        <meshStandardMaterial color={C.dark} />
      </mesh>
      <Tree position={[-2.4, 0, 1.2]} scale={0.8} />
    </group>
  );
}

function BaleYard() {
  const bales = useMemo(() => {
    const out: Vec3[] = [];
    for (let x = 0; x < 8; x++) for (let z = 0; z < 4; z++) for (let y = 0; y < 3; y++) out.push([x * 0.7 - 2.5, 0.23 + y * 0.46, z * 0.55 - 0.8]);
    return out;
  }, []);
  return (
    <group position={[5, 0, 10]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color={C.gray} />
      </mesh>
      <Instances limit={bales.length} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.44, 0.48]} />
        <meshStandardMaterial color="#FBFAF7" roughness={1} />
        {bales.map((p) => (
          <Instance key={p.join(',')} position={p} />
        ))}
      </Instances>
      <Building position={[0, 0, -3.6]} size={[6, 1.6, 1.6]} roof={C.green} />
    </group>
  );
}

function PortAndTextile() {
  const containers = useMemo(() => {
    const colors = [C.orange, C.white, C.green, '#B9442C', C.orange];
    const out: { p: Vec3; c: string }[] = [];
    for (let x = 0; x < 5; x++) for (let y = 0; y < 2 + (x % 2); y++) out.push({ p: [x * 1.25 - 2.5, 0.3 + y * 0.6, 0], c: colors[(x + y) % colors.length] });
    return out;
  }, []);
  return (
    <group position={[19, 0, 13]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.02, 3]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color={C.water} />
      </mesh>
      <Box position={[0, 0.15, 0]} size={[8, 0.3, 4.5]} color={C.gray} />
      <group position={[0, 0.3, -1]}>
        {containers.map(({ p, c }) => (
          <Box key={p.join(',')} position={p} size={[1.15, 0.55, 0.55]} color={c} />
        ))}
      </group>
      {/* Portique */}
      <group position={[2.6, 0.3, 1.2]}>
        <Box position={[-1, 1.5, 0]} size={[0.15, 3, 0.15]} color={C.orange} />
        <Box position={[1, 1.5, 0]} size={[0.15, 3, 0.15]} color={C.orange} />
        <Box position={[0, 3, 0.8]} size={[2.3, 0.2, 2.4]} color={C.orange} />
      </group>
      {/* Navire */}
      <group position={[4.5, 0, 4.4]}>
        <Box position={[0, 0.35, 0]} size={[7, 0.7, 1.8]} color={C.dark} />
        <Box position={[2.6, 1.1, 0]} size={[1.2, 0.9, 1.4]} color={C.white} />
        {[-2.2, -1, 0.2, 1.3].map((x, i) => (
          <Box key={x} position={[x, 0.98, 0]} size={[1.05, 0.55, 1.4]} color={i % 2 ? C.green : C.orange} />
        ))}
      </group>
      {/* Usine textile (toits en sheds) */}
      <group position={[-5, 0, 3.2]}>
        <Box position={[0, 0.8, 0]} size={[4, 1.6, 2.4]} color={C.white} />
        {[-1.5, -0.5, 0.5, 1.5].map((x, i) => (
          <Box key={x} position={[x, 1.85, 0]} size={[0.95, 0.5, 2.4]} rotation={[0, 0, 0.5]} color={i % 2 ? C.green : C.orange} />
        ))}
      </group>
    </group>
  );
}

/* ───────────── Caméra ───────────── */

function CameraRig({ target, zoom }: { target: Vec3; zoom: number }) {
  const { camera, size } = useThree();
  const current = useRef(new THREE.Vector3(...target));
  const goal = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(26, 24, 26), []);

  useFrame((_, dt) => {
    goal.set(...target);
    const k = 1 - Math.exp(-dt * 2.6);
    current.current.lerp(goal, k);
    camera.position.copy(current.current).add(offset);
    camera.lookAt(current.current);
    const base = Math.max(18, Math.min(size.width / 34, 46));
    const ortho = camera as THREE.OrthographicCamera;
    ortho.zoom = THREE.MathUtils.lerp(ortho.zoom, base * zoom, k);
    ortho.updateProjectionMatrix();
  });
  return null;
}

/* ───────────── Scène ───────────── */

export default function IndustrialScene({ zones, activeIndex, hotspotEls, running, shadows }: IndustrialSceneProps) {
  const zone = zones[Math.min(activeIndex, zones.length - 1)];
  const road = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-9, 0, -4),
          new THREE.Vector3(-1, 0, -6.5),
          new THREE.Vector3(10, 0, -6.5),
          new THREE.Vector3(17, 0, 1),
          new THREE.Vector3(13, 0, 9),
          new THREE.Vector3(9, 0, 13.5),
          new THREE.Vector3(0, 0, 13),
          new THREE.Vector3(-6, 0, 11.5),
          new THREE.Vector3(-14, 0, 2.5),
        ],
        true,
        'catmullrom',
        0.4
      ),
    []
  );

  return (
    <Canvas shadows={shadows} dpr={[1, 1.75]} frameloop={running ? 'always' : 'never'} gl={{ antialias: true }} aria-hidden="true">
      <color attach="background" args={['#EFEBE4']} />
      <OrthographicCamera makeDefault position={[26, 24, 26]} zoom={30} near={-200} far={400} />
      <CameraRig target={zone.target} zoom={zone.zoom} />
      <hemisphereLight args={['#ffffff', '#e4dccd', 1.25]} />
      <directionalLight
        position={[18, 30, 12]}
        intensity={1.8}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={C.ground} />
      </mesh>
      <Road curve={road} />
      <Truck curve={road} offset={0} speed={0.025} />
      <Truck curve={road} offset={0.33} speed={0.025} />
      <Truck curve={road} offset={0.66} speed={0.025} />
      <HQ />
      <Fields />
      <InputsWarehouse />
      <Gins />
      <Lab />
      <BaleYard />
      <PortAndTextile />
      <OverlayProjector points={zone.hotspots} elements={hotspotEls} />
    </Canvas>
  );
}
