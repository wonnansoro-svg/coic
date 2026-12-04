import { lazy, Suspense, useRef, useState } from 'react';
import { CampaignMetrics, Locale } from '../../types/cms';
import { INDUSTRIAL } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { fill, tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { ScrollTrigger, scrollToTarget, useGSAP } from '../../lib/motion';
import { useInView } from '../../hooks/useInView';
import { PillButton } from '../ui/PillButton';

const IndustrialScene = lazy(() => import('../three/IndustrialScene'));

export interface IndustrialMapProps {
  locale: Locale;
  metrics: CampaignMetrics;
  use3d: boolean;
  animated: boolean;
  onNavigate: (path: string) => void;
}

/** Le dispositif industriel en maquette 3D isométrique, parcouru au scroll ou par onglets. */
export function IndustrialMap({ locale, metrics, use3d, animated, onNavigate }: IndustrialMapProps) {
  const zones = INDUSTRIAL.zones;
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [hotspot, setHotspot] = useState<string | null>(null);
  const hotspotEls = useRef<Map<string, HTMLElement>>(new Map());
  const near = useInView(section, '300px');
  const pinned = use3d && animated;

  useGSAP(
    () => {
      if (!pinned || !section.current) return;
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const idx = Math.min(zones.length - 1, Math.floor(self.progress * zones.length));
          setActive((prev) => {
            if (prev !== idx) setHotspot(null);
            return idx;
          });
        },
      });
    },
    { scope: section, dependencies: [pinned] }
  );

  const goToZone = (i: number) => {
    const el = section.current;
    if (!el) return;
    if (!pinned) {
      setActive(i);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    scrollToTarget(top + ((i + 0.5) / zones.length) * travel);
  };

  const zone = zones[active];

  /* ───── Version allégée : cartes à faire glisser ───── */
  if (!use3d) {
    return (
      <section data-header="light" className="bg-[#EFEBE4] py-24 sm:py-32" aria-labelledby="dispositif-titre">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="type-label text-[#A85200]">{tr(INDUSTRIAL.kicker, locale)}</p>
          <h2 id="dispositif-titre" className="type-impact mt-4 text-[13vw] sm:text-7xl">
            {tr(INDUSTRIAL.title, locale)}
          </h2>
        </div>
        <ol className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 lg:px-10">
          {zones.map((z) => (
            <li key={z.id} className="w-[82vw] max-w-sm shrink-0 snap-start overflow-hidden rounded-3xl bg-white">
              <img src={COIC_IMAGES[z.image]} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-6">
                <p className="type-label text-[#A85200]">{z.num}</p>
                <h3 className="mt-2 text-xl font-semibold leading-tight">{tr(z.title, locale)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-black/70">{fill(z.description, locale, metrics)}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {z.hotspots
                    .filter((h) => h.stat)
                    .map((h) => (
                      <li key={h.id} className="rounded-full bg-[#DDEFD9] px-3 py-1 text-xs">
                        <strong className="font-semibold">{h.stat ? fill(h.stat, locale, metrics) : ''}</strong> · {tr(h.label, locale)}
                      </li>
                    ))}
                </ul>
                <PillButton
                  variant="dark"
                  size="sm"
                  arrow
                  className="mt-5"
                  href={getRoutePath(z.page, locale)}
                  onClick={() => onNavigate(getRoutePath(z.page, locale))}
                >
                  {tr(INDUSTRIAL.discover, locale)}
                </PillButton>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  /* ───── Version 3D ───── */
  return (
    <section
      ref={section}
      data-header="light"
      aria-labelledby="dispositif-titre"
      className="relative bg-[#EFEBE4]"
      style={{ height: pinned ? `${zones.length * 85 + 15}vh` : '100vh' }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {near && (
            <Suspense fallback={<div className="h-full w-full animate-pulse bg-[#E6E1D8]" />}>
              <IndustrialScene zones={zones} activeIndex={active} hotspotEls={hotspotEls} running={near} shadows />
            </Suspense>
          )}
        </div>

        {/* Points « + » : éléments DOM positionnés par la scène 3D */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {zone.hotspots.map((h) => {
            const open = hotspot === h.id;
            return (
              <div
                key={h.id}
                ref={(el) => {
                  if (el) hotspotEls.current.set(h.id, el);
                  else hotspotEls.current.delete(h.id);
                }}
                className="absolute left-0 top-0"
                style={{ visibility: 'hidden' }}
              >
                <div className="pointer-events-auto relative -translate-x-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    onClick={() => setHotspot((cur) => (cur === h.id ? null : h.id))}
                    aria-expanded={open}
                    aria-label={tr(h.label, locale)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F77F00] text-lg font-bold text-black shadow-lg ring-4 ring-white/70 transition-transform hover:scale-110 cursor-pointer"
                  >
                    {open ? '×' : '+'}
                  </button>
                  {open && (
                    <div className="absolute left-11 top-1/2 w-52 -translate-y-1/2 rounded-2xl bg-white p-3 text-left shadow-xl animate-[fadeIn_.25s_ease]">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-black/55">{tr(h.label, locale)}</p>
                      {h.stat && <p className="type-impact mt-1 text-2xl text-[#0A5C36]">{fill(h.stat, locale, metrics)}</p>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute left-6 lg:left-10 top-28 lg:top-32 z-10 rounded-2xl bg-[#EFEBE4]/80 px-4 py-3 backdrop-blur-sm">
          <p className="type-label text-[#A85200]">{tr(INDUSTRIAL.kicker, locale)}</p>
          <h2 id="dispositif-titre" className="type-impact mt-2 text-4xl lg:text-5xl">
            {tr(INDUSTRIAL.title, locale)}
          </h2>
        </div>

        {/* Carte texte */}
        <div className="absolute z-20 left-6 lg:left-10 bottom-28 w-[min(400px,calc(100%-3rem))] rounded-3xl bg-white/85 p-7 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)] backdrop-blur-md">
          <div key={zone.id} className="animate-[fadeIn_.5s_ease]">
            <p className="type-label text-[#A85200]">{zone.num} / {String(zones.length).padStart(2, '0')}</p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight">{tr(zone.title, locale)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-black/70" aria-live="polite">
              {fill(zone.description, locale, metrics)}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <PillButton variant="dark" size="sm" arrow href={getRoutePath(zone.page, locale)} onClick={() => onNavigate(getRoutePath(zone.page, locale))}>
              {tr(INDUSTRIAL.discover, locale)}
            </PillButton>
            <PillButton variant="outline" size="sm" disabled ariaLabel={`${tr(INDUSTRIAL.tour, locale)} — ${tr(INDUSTRIAL.tourSoon, locale)}`}>
              {tr(INDUSTRIAL.tour, locale)}
            </PillButton>
          </div>
          <p className="mt-4 text-[11px] text-black/50">{tr(INDUSTRIAL.hotspotHint, locale)}</p>
        </div>

        {/* Onglets numérotés */}
        <nav aria-label={tr(INDUSTRIAL.kicker, locale)} className="absolute z-20 bottom-8 left-1/2 -translate-x-1/2">
          <ol className="flex items-center gap-1 rounded-full bg-white/80 p-1.5 shadow-lg backdrop-blur">
            {zones.map((z, i) => (
              <li key={z.id}>
                <button
                  type="button"
                  onClick={() => goToZone(i)}
                  aria-current={i === active ? 'step' : undefined}
                  title={tr(z.title, locale)}
                  className={`h-9 min-w-9 rounded-full px-3 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    i === active ? 'bg-[#0A0A0A] text-white' : 'text-black/60 hover:bg-black/5'
                  }`}
                >
                  {z.num}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
