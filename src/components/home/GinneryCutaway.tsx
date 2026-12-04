import { lazy, Suspense, useRef } from 'react';
import { Locale } from '../../types/cms';
import { GINNERY } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { tr } from '../../lib/format';
import { ScrollTrigger, useGSAP } from '../../lib/motion';
import { useInView } from '../../hooks/useInView';
import { Reveal } from '../ui/Reveal';

const GinneryScene = lazy(() => import('../three/GinneryScene'));

export interface GinneryCutawayProps {
  locale: Locale;
  use3d: boolean;
  animated: boolean;
}

/** L'usine d'égrenage en coupe : rotation au scroll puis vue éclatée étage par étage. */
export function GinneryCutaway({ locale, use3d, animated }: GinneryCutawayProps) {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(animated ? 0 : 0.9);
  const labelEls = useRef<(HTMLDivElement | null)[]>([]);
  const near = useInView(section, '300px');
  const pinned = use3d && animated;

  useGSAP(
    () => {
      if (!pinned || !section.current) return;
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });
    },
    { scope: section, dependencies: [pinned] }
  );

  const stagesList = (
    <ol className="grid gap-px overflow-hidden rounded-3xl bg-black/10 sm:grid-cols-2 lg:grid-cols-3">
      {GINNERY.stages.map((s) => (
        <li key={s.num} className="bg-white p-6">
          <span className="font-mono text-xs font-semibold text-[#A85200]">{s.num}</span>
          <h3 className="mt-2 text-lg font-semibold">{tr(s.title, locale)}</h3>
          <p className="mt-2 text-sm leading-relaxed text-black/65">{tr(s.detail, locale)}</p>
        </li>
      ))}
    </ol>
  );

  if (!use3d) {
    return (
      <section data-header="light" className="bg-white py-24 sm:py-32" aria-labelledby="usine-titre">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="type-label text-[#A85200]">{tr(GINNERY.kicker, locale)}</p>
          <h2 id="usine-titre" className="type-elegant mt-4 text-5xl sm:text-7xl">
            {tr(GINNERY.wordTop, locale)} <span className="text-[#009E60]">{tr(GINNERY.wordBottom, locale)}</span>
          </h2>
          <p className="mt-4 text-lg text-black/70">{tr(GINNERY.title, locale)}</p>
          <img src={COIC_IMAGES.ginning} alt="" loading="lazy" className="mt-10 aspect-[16/8] w-full rounded-3xl object-cover" />
          <div className="mt-6">{stagesList}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={section}
      data-header="light"
      aria-labelledby="usine-titre"
      className="relative bg-white"
      style={{ height: pinned ? '360vh' : '100vh' }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Mot derrière le bâtiment */}
        <p aria-hidden="true" className="type-elegant absolute left-6 lg:left-10 top-28 z-0 text-[13vw] leading-[0.9] text-[#0A0A0A]">
          {tr(GINNERY.wordTop, locale)}
        </p>

        <div className="absolute inset-0 z-10">
          {near && (
            <Suspense fallback={null}>
              <GinneryScene stages={GINNERY.stages} progress={progress} labelEls={labelEls} running={near} />
            </Suspense>
          )}
        </div>

        {/* Étiquettes des étages (positionnées par la scène 3D) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {GINNERY.stages.map((s, i) => (
            <div
              key={s.num}
              ref={(el) => {
                labelEls.current[i] = el;
              }}
              className="absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap"
              style={{ opacity: 0 }}
            >
              <span className="block h-px w-10 bg-black/40" />
              <span className="font-mono text-[11px] font-semibold text-[#A85200]">{s.num}</span>
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-black shadow">{tr(s.title, locale)}</span>
            </div>
          ))}
        </div>

        {/* Mot devant le bâtiment */}
        <p
          aria-hidden="true"
          className="type-elegant text-outline pointer-events-none absolute right-6 lg:right-10 bottom-10 z-20 text-[13vw] leading-[0.9] [--outline-color:#009E60] [-webkit-text-stroke-width:2px]"
        >
          {tr(GINNERY.wordBottom, locale)}
        </p>

        <div className="absolute right-6 lg:right-10 top-28 z-20 max-w-xs text-right">
          <p className="type-label text-[#A85200]">{tr(GINNERY.kicker, locale)}</p>
          <Reveal as="h2" className="mt-3 text-2xl font-semibold leading-tight">
            <span id="usine-titre">{tr(GINNERY.title, locale)}</span>
          </Reveal>
        </div>

        {/* Liste accessible des étapes (masquée visuellement : la 3D porte les étiquettes) */}
        <ol className="sr-only">
          {GINNERY.stages.map((s) => (
            <li key={s.num}>
              {s.num} {tr(s.title, locale)} — {tr(s.detail, locale)}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
