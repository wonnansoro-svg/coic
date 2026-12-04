import { MutableRefObject, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types/home';

export interface ProjectedPoint {
  id: string;
  position: Vec3;
}

export interface OverlayProjectorProps {
  points: ProjectedPoint[];
  /** Éléments DOM (rendus hors du Canvas) à placer au-dessus des points 3D. */
  elements: MutableRefObject<Map<string, HTMLElement>>;
}

/** Positionne des éléments DOM ordinaires sur des points 3D (remplace drei/Html, sans racine React par étiquette). */
export function OverlayProjector({ points, elements }: OverlayProjectorProps) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const p of points) {
      const el = elements.current.get(p.id);
      if (!el) continue;
      v.set(p.position[0], p.position[1], p.position[2]).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.visibility = v.z < 1 ? 'visible' : 'hidden';
    }
  });
  return null;
}
