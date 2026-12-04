import { useEffect, useRef, useState } from 'react';

const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/.';

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 \-/.]/g, ' ');
}

export interface SplitFlapProps {
  text: string;
  /** Nombre de cases (le texte est complété par des espaces). */
  length: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  animate?: boolean;
  className?: string;
  /** Couleur du texte des palettes (ex. 'text-[#009E60]'). */
  ink?: string;
}

const SIZES = {
  sm: 'w-[1.05em] h-[1.45em] text-[11px] sm:text-xs',
  md: 'w-[1.1em] h-[1.5em] text-base sm:text-xl',
  lg: 'w-[1.1em] h-[1.45em] text-2xl sm:text-4xl lg:text-5xl',
};

/** Afficheur à palettes façon tableau d'aéroport. */
export function SplitFlap({ text, length, size = 'md', tone = 'dark', animate = true, className = '', ink }: SplitFlapProps) {
  const target = normalize(text).padEnd(length, ' ').slice(0, length);
  const [chars, setChars] = useState<string>(animate ? ' '.repeat(length) : target);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!animate) {
      setChars(target);
      return;
    }
    let tick = 0;
    const maxTicks = 14;
    if (timer.current) window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      tick += 1;
      setChars((prev) =>
        prev
          .split('')
          .map((c, i) => {
            const goal = target[i];
            if (c === goal) return c;
            // Chaque case s'arrête un peu plus tard que la précédente.
            if (tick > 3 + (i % 8) || tick >= maxTicks) return goal;
            return CHARSET[Math.floor(Math.random() * CHARSET.length)];
          })
          .join('')
      );
      if (tick >= maxTicks) {
        if (timer.current) window.clearInterval(timer.current);
        timer.current = null;
      }
    }, 60);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [target, animate]);

  const cell =
    tone === 'dark'
      ? `bg-[#141414] ${ink ?? 'text-[#F7F5F2]'} border-black/60`
      : `bg-white ${ink ?? 'text-[#0A0A0A]'} border-black/10`;

  return (
    <span className={`inline-flex gap-[2px] font-mono font-medium ${className}`} aria-label={text} role="text">
      {chars.split('').map((c, i) => (
        <span
          key={`${i}-${c}`}
          aria-hidden="true"
          className={`relative inline-flex items-center justify-center rounded-[3px] border ${cell} ${SIZES[size]} ${animate ? 'flap-char' : ''}`}
        >
          {c}
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/40" />
        </span>
      ))}
    </span>
  );
}
