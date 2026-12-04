import { useMemo } from 'react';
import { useIsMobile, useReducedMotion } from './useMediaQuery';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorExtras {
  connection?: NetworkInformationLike;
  deviceMemory?: number;
}

function isSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & NavigatorExtras;
  const conn = nav.connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return true;
  return false;
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export interface LiteMode {
  /** Connexion lente, économie de données ou appareil modeste. */
  slow: boolean;
  /** Afficher les scènes 3D (desktop, connexion correcte, WebGL dispo). */
  allow3d: boolean;
  /** Animations pilotées par le scroll autorisées. */
  allowMotion: boolean;
  isMobile: boolean;
}

export function useLiteMode(): LiteMode {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const slow = useMemo(() => isSlowConnection(), []);
  const webgl = useMemo(() => supportsWebGL(), []);
  return {
    slow,
    allow3d: webgl && !slow && !isMobile,
    allowMotion: !reduced,
    isMobile,
  };
}
