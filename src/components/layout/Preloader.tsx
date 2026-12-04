import { useRef, useState } from 'react';
import { Locale } from '../../types/cms';
import { BRAND, PRELOADER } from '../../content/site';
import { gsap, useGSAP, getLenis } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { Logo } from '../ui/Logo';

const SESSION_KEY = 'coic-preloaded';

export interface PreloaderProps {
  locale: Locale;
}

/** Compteur 0 → 100 %, puis rideau aux couleurs du drapeau ivoirien. Une fois par session. */
export function Preloader({ locale }: PreloaderProps) {
  const reduced = useReducedMotion();
  const [done, setDone] = useState<boolean>(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const root = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (done || !root.current) return;
      getLenis()?.stop();
      document.documentElement.style.overflow = 'hidden';
      const finish = () => {
        sessionStorage.setItem(SESSION_KEY, '1');
        document.documentElement.style.overflow = '';
        getLenis()?.start();
        setDone(true);
      };
      if (reduced) {
        gsap.to(root.current, { opacity: 0, duration: 0.3, delay: 0.3, onComplete: finish });
        return;
      }
      const state = { n: 0 };
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(state, {
        n: 100,
        duration: 1.8,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = String(Math.round(state.n)).padStart(3, '0');
        },
      })
        .to('[data-pre-content]', { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.1')
        .to('[data-pre-bg]', { opacity: 0, duration: 0.01 })
        .to('[data-curtain]', { yPercent: -100, duration: 0.9, ease: 'expo.inOut', stagger: 0.08 }, '<');
    },
    { scope: root, dependencies: [done, reduced] }
  );

  if (done) return null;

  const year = new Date().getFullYear();
  return (
    <div ref={root} className="fixed inset-0 z-[100] pointer-events-auto" role="status" aria-label={PRELOADER.label[locale]}>
      {/* Rideau : orange · blanc · vert */}
      <div className="absolute inset-0 grid grid-cols-3">
        <div data-curtain className="bg-[#F77F00]" />
        <div data-curtain className="bg-[#F7F5F2]" />
        <div data-curtain className="bg-[#009E60]" />
      </div>
      <div data-pre-bg className="absolute inset-0 bg-[#0A0A0A]" />
      <div data-pre-content className="relative h-full flex flex-col justify-between p-6 sm:p-10 text-[#F7F5F2]">
        <div className="flex items-center justify-between">
          <Logo alt="COIC SA" className="h-12 w-[4.5rem]" />
          <span className="type-label text-white/60">{PRELOADER.label[locale]}</span>
        </div>
        <div className="flex items-end justify-between gap-6">
          <span className="type-label text-white/60">
            {BRAND.foundedYear} — {year}
          </span>
          <p className="type-impact text-[28vw] sm:text-[22vw] leading-[0.8] text-[#F7F5F2]">
            <span ref={countRef}>000</span>
            <span className="text-[#F77F00]">%</span>
          </p>
        </div>
      </div>
    </div>
  );
}
