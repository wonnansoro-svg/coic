import { useRef } from 'react';
import { Locale } from '../../types/cms';
import { gsap, useGSAP } from '../../lib/motion';
import { formatNumber } from '../../lib/format';

export interface CounterProps {
  value: number;
  locale: Locale;
  /** Nombre de chiffres minimum (ex. 2 → « 04 »). */
  pad?: number;
  className?: string;
  /** Démarre l'animation quand true (sinon au passage dans le viewport). */
  play?: boolean;
  animate?: boolean;
}

function render(n: number, locale: Locale, pad: number): string {
  const v = Math.round(n);
  return pad > 0 ? String(v).padStart(pad, '0') : formatNumber(v, locale);
}

export function Counter({ value, locale, pad = 0, className = '', play, animate = true }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (!animate) {
        el.textContent = render(value, locale, pad);
        return;
      }
      if (play === false) {
        el.textContent = render(0, locale, pad);
        return;
      }
      const state = { n: 0 };
      gsap.to(state, {
        n: value,
        duration: 2,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = render(state.n, locale, pad);
        },
        scrollTrigger: play === undefined ? { trigger: el, start: 'top 90%', once: true } : undefined,
      });
    },
    { dependencies: [value, locale, pad, play, animate], revertOnUpdate: true }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`} aria-label={render(value, locale, pad)}>
      {render(animate ? 0 : value, locale, pad)}
    </span>
  );
}
