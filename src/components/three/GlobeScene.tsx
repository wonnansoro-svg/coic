import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ExportMarket } from '../../types/home';

const R = 5;

function latLng(lat: number, lng: number, r = R): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function arcCurve(a: THREE.Vector3, b: THREE.Vector3): THREE.QuadraticBezierCurve3 {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const lift = 1 + a.distanceTo(b) / (R * 2.2);
  mid.normalize().multiplyScalar(R * lift);
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

function Stars() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 1400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 60);
      arr.set([v.x, v.y, v.z], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.004;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#ffffff" size={0.18} sizeAttenuation transparent opacity={0.7} />
    </points>
  );
}

function DotSphere() {
  const geo = useMemo(() => {
    const n = 3600;
    const arr = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      arr.set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#F7F5F2" size={0.05} sizeAttenuation transparent opacity={0.85} />
    </points>
  );
}

export interface GlobeSceneProps {
  origin: { lat: number; lng: number };
  markets: ExportMarket[];
  activeIndex: number;
  running: boolean;
}

function Globe({ origin, markets, activeIndex }: Omit<GlobeSceneProps, 'running'>) {
  const group = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const start = useMemo(() => latLng(origin.lat, origin.lng, R * 1.005), [origin]);
  const arcs = useMemo(
    () => markets.map((m) => arcCurve(start, latLng(m.coords.lat, m.coords.lng, R * 1.005))),
    [markets, start]
  );
  const arcPoints = useMemo(() => arcs.map((c) => c.getPoints(64)), [arcs]);

  useFrame(({ clock }, dt) => {
    const g = group.current;
    const curve = arcs[activeIndex];
    if (!g || !curve) return;
    const mid = curve.getPoint(0.5);
    const target = Math.atan2(-mid.x, mid.z);
    let diff = target - g.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    g.rotation.y += diff * (1 - Math.exp(-dt * 1.8));
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, THREE.MathUtils.degToRad(mid.y * 3), 1 - Math.exp(-dt * 1.8));
    if (pulse.current) pulse.current.position.copy(curve.getPoint((clock.elapsedTime * 0.45) % 1));
    if (ring.current) {
      const s = 1 + ((clock.elapsedTime * 0.8) % 1) * 2.5;
      ring.current.scale.setScalar(s);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - ((clock.elapsedTime * 0.8) % 1);
    }
  });

  return (
    <group ref={group} rotation={[0.2, 0, 0]}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 48, 48]} />
        <meshBasicMaterial color="#070707" />
      </mesh>
      <mesh>
        <sphereGeometry args={[R * 1.05, 64, 64]} />
        <meshBasicMaterial color="#009E60" transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>
      <DotSphere />
      {arcPoints.map((pts, i) => (
        <Line
          key={markets[i].code}
          points={pts}
          color={i === activeIndex ? '#F77F00' : '#ffffff'}
          lineWidth={i === activeIndex ? 2.6 : 1}
          transparent
          opacity={i === activeIndex ? 1 : 0.22}
        />
      ))}
      {markets.map((m) => (
        <mesh key={m.code} position={latLng(m.coords.lat, m.coords.lng, R * 1.01)}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh position={start}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshBasicMaterial color="#F77F00" />
      </mesh>
      <mesh ref={ring} position={start} onUpdate={(m) => m.lookAt(start.clone().multiplyScalar(2))}>
        <ringGeometry args={[0.12, 0.16, 32]} />
        <meshBasicMaterial color="#F77F00" transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial color="#FFD08A" />
      </mesh>
    </group>
  );
}

export default function GlobeScene({ origin, markets, activeIndex, running }: GlobeSceneProps) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={running ? 'always' : 'never'} camera={{ position: [0, 0, 16], fov: 42 }} gl={{ antialias: true, alpha: true }} aria-hidden="true">
      <Stars />
      <Globe origin={origin} markets={markets} activeIndex={activeIndex} />
    </Canvas>
  );
}
