import { useEffect, useRef, useState } from 'react';
import { CampaignMetrics, Locale } from '../../types/cms';
import { HERO, BRAND } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { fill, metricNumber, metricValue, tr } from '../../lib/format';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/motion';
import { Counter } from '../ui/Counter';
import type { HeroScene } from '../../types/home';

export interface HeroSequenceProps {
  locale: Locale;
  metrics: CampaignMetrics;
  animated: boolean;
  isMobile: boolean;
}

const FADE = 0.045;

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  scale: number,
  fx: number,
  fy: number
) {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = w / h;
  let dw = w;
  let dh = h;
  if (ir > cr) dw = h * ir;
  else dh = w / ir;
  dw *= scale;
  dh *= scale;
  // Le zoom se resserre autour du point focal (fx, fy).
  const dx = (w - dw) * fx;
  const dy = (h - dh) * fy;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/** Plan-séquence piloté par le scroll : le parcours du coton, du champ au tissu. */
export function HeroSequence({ locale, metrics, animated, isMobile }: HeroSequenceProps) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<Map<string, HTMLImageElement>>(new Map());
  const progressRef = useRef(0);
  const [countersOn, setCountersOn] = useState(!animated);

  const scenes: HeroScene[] = isMobile ? HERO.scenes.filter((s) => s.image !== 'fiber') : HERO.scenes;

  // Dessine l'image courante (zoom + fondu enchaîné) pour une progression 0 → 1.
  const draw = (p: number) => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const w = c.width;
    const h = c.height;
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, w, h);
    scenes.forEach((scene, i) => {
      if (p < scene.start - 0.001 || p > scene.end + 0.001) return;
      const img = images.current.get(scene.image);
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const local = (p - scene.start) / (scene.end - scene.start);
      const alpha = i === 0 ? 1 : Math.min(1, (p - scene.start) / FADE);
      ctx.globalAlpha = alpha;
      drawCover(ctx, img, w, h, 1.04 + local * 0.22, scene.focusX, scene.focusY);
    });
    ctx.globalAlpha = 1;
  };

  // Préchargement des images et dimensionnement du canvas.
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let cancelled = false;
    scenes.forEach((scene) => {
      if (images.current.has(scene.image)) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = COIC_IMAGES[scene.image];
      img.onload = () => {
        if (!cancelled) draw(progressRef.current);
      };
      images.current.set(scene.image, img);
    });
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      draw(progressRef.current);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  useGSAP(
    () => {
      if (!animated || !section.current) return;
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.set({}, {}, 1); // durée totale = 1 (= progression du scroll)

      // Ouverture : le nom se sépare et s'efface.
      tl.to('[data-hero-left]', { xPercent: -40, opacity: 0, duration: 0.1 }, 0.01)
        .to('[data-hero-right]', { xPercent: 40, opacity: 0, duration: 0.1 }, 0.01)
        .to('[data-hero-intro]', { y: -40, opacity: 0, duration: 0.06 }, 0.02)
        .to('[data-hero-hint]', { opacity: 0, duration: 0.03 }, 0.01);

      // Titres qui apparaissent à des moments précis du plan.
      gsap.utils.toArray<HTMLElement>('[data-caption]').forEach((el) => {
        const start = Number(el.dataset.start);
        const end = Number(el.dataset.end);
        const lines = el.querySelectorAll('[data-line]');
        tl.fromTo(
          lines,
          { yPercent: 110, opacity: 0, filter: 'blur(10px)' },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.035, stagger: 0.012, ease: 'power2.out' },
          start
        ).to(lines, { yPercent: -60, opacity: 0, filter: 'blur(6px)', duration: 0.03, stagger: 0.008, ease: 'power2.in' }, end - 0.03);
      });

      tl.fromTo('[data-hero-progress]', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          tl.progress(self.progress);
          draw(self.progress);
          if (self.progress > 0.03) setCountersOn(true);
        },
      });
    },
    { scope: section, dependencies: [animated, isMobile, locale] }
  );

  const height = animated ? (isMobile ? 'h-[380vh]' : 'h-[560vh]') : 'h-[100svh]';

  return (
    <section ref={section} data-header="dark" className={`relative bg-[#0A0A0A] ${height}`} aria-label={tr(HERO.srTitle, locale)}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden text-white">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        {/* Voile pour la lisibilité */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/70" aria-hidden="true" />

        <h1 className="sr-only">{tr(HERO.srTitle, locale)}</h1>

        {/* Écran d'ouverture : le nom coupé en deux */}
        <div className="absolute inset-0 flex items-center justify-between px-[3vw] pointer-events-none" aria-hidden="true">
          <span data-hero-left className="type-impact text-[30vw] md:text-[24vw] leading-none text-white/95 drop-shadow-[0_8px_40px_rgba(0,0,0,0.35)]">
            {HERO.titleLeft}
          </span>
          <span data-hero-right className="type-impact text-[30vw] md:text-[24vw] leading-none text-[#F77F00] drop-shadow-[0_8px_40px_rgba(0,0,0,0.35)]">
            {HERO.titleRight}
          </span>
        </div>

        <div data-hero-intro className="absolute left-5 sm:left-10 bottom-28 sm:bottom-24 max-w-md">
          <p className="type-elegant text-3xl sm:text-5xl">{tr(BRAND.motto, locale)}</p>
          <p className="type-label mt-4 text-white/70">{tr(BRAND.baseline, locale)}</p>
        </div>

        {animated && (
          <p data-hero-hint className="type-label absolute left-1/2 top-[78%] -translate-x-1/2 text-white/70"><span className="inline-block animate-pulse">
            {tr(HERO.scrollHint, locale)} ↓</span>
          </p>
        )}

        {/* Titres superposés */}
        {animated &&
          HERO.captions.map((cap) => (
            <div
              key={cap.start}
              data-caption
              data-start={cap.start}
              data-end={cap.end}
              aria-hidden="true"
              className={`absolute inset-x-5 sm:inset-x-10 top-[22%] sm:top-[24%] pointer-events-none ${
                cap.align === 'right' ? 'text-right' : 'text-left'
              }`}
            >
              {cap.lines.map((line) => (
                <span key={line.fr} className="line-mask">
                  <span
                    data-line
                    className={`block opacity-0 ${
                      cap.style === 'impact'
                        ? 'type-impact text-[15vw] sm:text-[11vw] lg:text-[9.5vw]'
                        : 'type-elegant text-[10vw] sm:text-[7vw] lg:text-[5.6vw]'
                    }`}
                  >
                    {fill(line, locale, metrics)}
                  </span>
                </span>
              ))}
            </div>
          ))}

        {/* Compteurs */}
        <dl className="absolute inset-x-5 sm:inset-x-auto sm:right-10 bottom-8 grid grid-cols-3 gap-4 sm:gap-10 border-t border-white/25 pt-4">
          {HERO.counters.map((c) => {
            const n = metricNumber(c.token, metrics);
            return (
              <div key={c.token} className="flex flex-col">
                <dt className="type-label text-white/60 order-2 mt-1">{tr(c.label, locale)}</dt>
                <dd className="type-impact text-3xl sm:text-5xl order-1">
                  {n !== null ? (
                    <Counter value={n} locale={locale} pad={c.token === 'plants' ? 2 : 0} play={countersOn} animate={animated} />
                  ) : (
                    metricValue(c.token, metrics, locale)
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        {animated && (
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" aria-hidden="true">
            <div data-hero-progress className="h-full origin-left bg-[#F77F00]" />
          </div>
        )}
      </div>
    </section>
  );
}
