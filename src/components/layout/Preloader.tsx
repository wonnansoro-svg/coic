import { useRef, useState } from 'react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Locale } from '../../types/cms';
import { BRAND, PRELOADER } from '../../content/site';
import { gsap, useGSAP, getLenis } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { LogoIntroSvg } from './LogoIntro';

gsap.registerPlugin(DrawSVGPlugin);

const SESSION_KEY = 'coic-preloaded';
/** Vitesse de lecture (< 1 = plus lent) et durée de la pause sur le logo final, en secondes réelles. */
const TIME_SCALE = 0.72;
const HOLD_SECONDS = 1;

export interface PreloaderProps {
  locale: Locale;
}

/**
 * Intro du logo (≈ 4 s + 1 s de pause), puis rideau aux couleurs du drapeau ivoirien.
 * Jouée une fois par session ; réduite à un simple fondu si l'utilisateur préfère moins d'animations.
 */
export function Preloader({ locale }: PreloaderProps) {
  const reduced = useReducedMotion();
  const [done, setDone] = useState<boolean>(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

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

      const q = gsap.utils.selector(root);
      const letters = q('[data-letter]');

      if (reduced) {
        gsap.set(q('[data-dot], [data-orange-dot]'), { autoAlpha: 0 });
        gsap.to(root.current, { autoAlpha: 0, duration: 0.4, delay: 1.2, onComplete: finish });
        timeline.current = null;
        return;
      }

      // État initial : seul le point vert existe, hors cadre.
      gsap.set(q('[data-dot]'), { y: -420, transformOrigin: '50% 100%' });
      gsap.set(q('[data-c]'), { drawSVG: '0%' });
      gsap.set(q('[data-orange-dot]'), { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(q('[data-ring]'), { scale: 0.2, autoAlpha: 0, transformOrigin: '50% 50%' });
      gsap.set(q('[data-crescent-mask]'), { drawSVG: '0%' });
      gsap.set(q('[data-bar]'), { y: -260, autoAlpha: 0 });
      gsap.set(q('[data-cloud]'), { drawSVG: '0%' });
      gsap.set(q('[data-leaf]'), { scale: 0, transformOrigin: '50% 0%' });
      gsap.set(letters, { x: (i: number) => 120 - i * 40, autoAlpha: 0, filter: 'blur(8px)' });
      gsap.set(q('[data-tagline]'), { autoAlpha: 0, y: 8 });

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: finish });
      timeline.current = tl;

      // 0,0 → 1,0 s : le point vert tombe, s'écrase, rebondit une fois.
      tl.to(q('[data-dot]'), { y: 0, duration: 0.5, ease: 'power2.in' })
        .to(q('[data-dot]'), { scaleX: 1.45, scaleY: 0.6, duration: 0.09, ease: 'power1.out' })
        .to(q('[data-dot]'), { y: -70, scaleX: 0.85, scaleY: 1.2, duration: 0.24, ease: 'power2.out' })
        .to(q('[data-dot]'), { y: 0, scaleX: 1, scaleY: 1, duration: 0.2, ease: 'power2.in' })
        .to(q('[data-dot]'), { scaleX: 1.25, scaleY: 0.8, duration: 0.06 })
        // 1,1 → 1,6 s : il s'étire et s'enroule en « C ».
        .to(q('[data-dot]'), { scaleX: 1.8, scaleY: 0.55, x: -40, duration: 0.14, ease: 'power2.in' })
        .to(q('[data-dot]'), { autoAlpha: 0, scale: 0.3, duration: 0.12 }, '>-0.02')
        .to(q('[data-c]'), { drawSVG: '100%', duration: 0.5, ease: 'power3.out' }, '<-0.06')
        // Au même moment : le point orange jaillit derrière, devient anneau puis croissant.
        .to(q('[data-orange-dot]'), { scale: 1.6, duration: 0.28, ease: 'back.out(3)' }, '<')
        .to(q('[data-ring]'), { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.8)' }, '<0.12')
        .to(q('[data-orange-dot]'), { autoAlpha: 0, duration: 0.2 }, '<0.2')
        .to(q('[data-crescent-mask]'), { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' }, '<0.05')
        // ≈ 2,0 s : la barre blanche glisse entre l'orange et le vert.
        .to(q('[data-bar]'), { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, '<0.25')
        // ≈ 2,3 s : le contour de la capsule se dessine.
        .to(q('[data-cloud]'), { drawSVG: '100%', duration: 0.75, ease: 'power2.inOut', stagger: 0.25 }, '<0.2')
        // ≈ 2,8 s : les feuilles poussent avec un rebond élastique.
        .to(q('[data-leaf]'), { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)', stagger: 0.1 }, '<0.35')
        // ≈ 3,1 s : « COIC SA » sort de derrière l'emblème, lettre par lettre, avec un flou de mouvement.
        .to(letters, { x: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out', stagger: 0.06 }, '<0.25')
        // ≈ 3,6 s : le slogan apparaît en fondu.
        .to(q('[data-tagline]'), { autoAlpha: 1, y: 0, duration: 0.4 }, '>-0.1')
        // Pause de 1 s sur le logo final, puis sortie.
        .to(q('[data-logo]'), { scale: 0.96, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, `+=${HOLD_SECONDS * TIME_SCALE}`)
        .to(q('[data-skip]'), { autoAlpha: 0, duration: 0.2 }, '<')
        .set(q('[data-pre-bg]'), { autoAlpha: 0 })
        .to(q('[data-curtain]'), { yPercent: -100, duration: 0.85, ease: 'expo.inOut', stagger: 0.08 }, '<');

      // La chorégraphie est écrite « serrée » : on la ralentit pour qu'elle dure ≈ 4 s.
      tl.timeScale(TIME_SCALE);
    },
    { scope: root, dependencies: [done, reduced] }
  );

  if (done) return null;

  const skip = () => {
    const tl = timeline.current;
    if (tl) tl.progress(1);
  };

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label={PRELOADER.label[locale]}>
      {/* Rideau : orange · blanc · vert */}
      <div className="absolute inset-0 grid grid-cols-3" aria-hidden="true">
        <div data-curtain className="bg-[#F77F00]" />
        <div data-curtain className="bg-[#F7F5F2]" />
        <div data-curtain className="bg-[#009E60]" />
      </div>
      {/* Fond blanc pur de l'intro */}
      <div data-pre-bg className="absolute inset-0 bg-white" />
      <div data-logo className="relative flex h-full items-center justify-center">
        <LogoIntroSvg title={`${BRAND.name} — ${BRAND.fullName[locale]}`} />
      </div>
      {!reduced && (
        <button
          type="button"
          data-skip
          onClick={skip}
          className="absolute bottom-6 right-6 rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-black/60 hover:border-black hover:text-black cursor-pointer"
        >
          {PRELOADER.skip[locale]}
        </button>
      )}
    </div>
  );
}
