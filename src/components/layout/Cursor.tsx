import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/motion';
import { useMediaQuery, useReducedMotion } from '../../hooks/useMediaQuery';

const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [data-cursor]';

/** Petit point qui suit la souris et grossit au survol des éléments interactifs (souris uniquement). */
export function Cursor() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const enabled = fine && !reduced;

  useEffect(() => {
    const el = dot.current;
    if (!enabled || !el) return;
    document.documentElement.classList.add('has-cursor');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      gsap.to(el, { scale: target ? 5 : 1, duration: 0.3, ease: 'power3.out' });
    };
    const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.2 });
    const onEnter = () => gsap.to(el, { opacity: 1, duration: 0.2 });
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('pointerenter', onEnter);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerenter', onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="fixed left-0 top-0 z-[90] -ml-1 -mt-1 h-2 w-2 rounded-full bg-white mix-blend-difference pointer-events-none"
    />
  );
}
