import { ElementType, ReactNode, useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useMediaQuery';

export interface RevealProps {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Délai (s) avant l'animation. */
  delay?: number;
}

/** Révèle un titre ligne par ligne (masque + translation Y + léger flou) à l'entrée dans le viewport. */
export function Reveal({ as: Tag = 'div', children, className = '', delay = 0 }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced) return;
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'reveal-line' });
      gsap.from(split.lines, {
        yPercent: 110,
        filter: 'blur(6px)',
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
        delay,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
      return () => split.revert();
    },
    { dependencies: [reduced, children], revertOnUpdate: true }
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

