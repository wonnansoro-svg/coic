import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Plane } from 'lucide-react';
import { CampaignMetrics, Locale } from '../../types/cms';
import { INTERNATIONAL } from '../../content/site';
import { fill, tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { useInView } from '../../hooks/useInView';
import { SplitFlap } from '../ui/SplitFlap';
import { PillButton } from '../ui/PillButton';
import { Barcode } from '../ui/Barcode';

const GlobeScene = lazy(() => import('../three/GlobeScene'));

export interface ExportGlobeProps {
  locale: Locale;
  metrics: CampaignMetrics;
  use3d: boolean;
  animated: boolean;
  onNavigate: (path: string) => void;
}

/** International : globe en points et arcs d'export depuis Abidjan. */
export function ExportGlobe({ locale, metrics, use3d, animated, onNavigate }: ExportGlobeProps) {
  const markets = INTERNATIONAL.markets;
  const section = useRef<HTMLElement>(null);
  const near = useInView(section, '200px');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!near || paused || !animated) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % markets.length), 4200);
    return () => window.clearInterval(id);
  }, [near, paused, animated, markets.length]);

  const m = markets[active];
  const proPath = getRoutePath('pro', locale);

  return (
    <section
      ref={section}
      data-header="dark"
      aria-labelledby="export-titre"
      className="relative overflow-hidden bg-[#050505] pt-32 pb-0 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 id="export-titre" className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="type-elegant text-4xl sm:text-6xl">{tr(INTERNATIONAL.lead, locale)}</span>
          <span aria-hidden="true" className="text-[#F77F00] text-3xl">—✦—</span>
          <SplitFlap text={tr(m.city, locale)} length={17} size="md" animate={animated} />
        </h2>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          {/* Chiffres */}
          <dl className="order-2 grid grid-cols-3 gap-6 lg:order-1 lg:col-span-3 lg:grid-cols-1 lg:gap-10">
            {INTERNATIONAL.stats.map((s) => (
              <div key={s.label.fr} className="flex flex-col">
                <dt className="type-label order-2 mt-2 text-white/55">{tr(s.label, locale)}</dt>
                <dd className="type-impact order-1 text-3xl sm:text-6xl">{fill(s.value, locale, metrics)}</dd>
              </div>
            ))}
          </dl>

          {/* Globe */}
          <div className="order-1 relative aspect-square w-full lg:order-2 lg:col-span-5">
            {use3d && near ? (
              <Suspense fallback={null}>
                <GlobeScene origin={INTERNATIONAL.origin.coords} markets={markets} activeIndex={active} running={near} />
              </Suspense>
            ) : (
              <div aria-hidden="true" className="absolute inset-[8%] rounded-full border border-white/15 bg-[radial-gradient(circle_at_35%_30%,rgba(0,158,96,0.25),transparent_60%)] [background-size:100%] after:absolute after:inset-0 after:rounded-full after:bg-[radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1.5px)] after:[background-size:10px_10px] after:opacity-40" />
            )}
          </div>

          {/* Carte d'embarquement */}
          <article className="order-3 lg:col-span-4" aria-live="polite">
            <div className="overflow-hidden rounded-3xl bg-[#F7F5F2] text-black shadow-2xl">
              <div className="flex items-center justify-between bg-[#F77F00] px-6 py-3">
                <span className="type-label">{tr(INTERNATIONAL.pass.title, locale)}</span>
                <span className="font-mono text-xs font-semibold">COIC SA</span>
              </div>
              <div className="px-6 pt-6">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="type-impact text-5xl">{INTERNATIONAL.origin.code}</p>
                    <p className="text-xs text-black/60">{tr(INTERNATIONAL.origin.city, locale)}</p>
                  </div>
                  <Plane className="mb-4 h-5 w-5 rotate-45 text-[#A85200]" aria-hidden="true" />
                  <div className="text-right">
                    <p className="type-impact text-5xl">{m.code}</p>
                    <p className="text-xs text-black/60">
                      {tr(m.city, locale)}, {tr(m.country, locale)}
                    </p>
                  </div>
                </div>
                <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-dashed border-black/20 pt-4 text-xs">
                  <div>
                    <dt className="type-label text-black/45">{tr(INTERNATIONAL.pass.product, locale)}</dt>
                    <dd className="mt-1 font-semibold">{tr(m.product, locale)}</dd>
                  </div>
                  <div>
                    <dt className="type-label text-black/45">{tr(INTERNATIONAL.pass.port, locale)}</dt>
                    <dd className="mt-1 font-semibold">{tr(m.port, locale)}</dd>
                  </div>
                  <div>
                    <dt className="type-label text-black/45">{tr(INTERNATIONAL.pass.transit, locale)}</dt>
                    <dd className="mt-1 font-semibold">{tr(m.transit, locale)}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-6 flex items-end justify-between gap-4 border-t border-dashed border-black/20 px-6 py-5">
                <Barcode code={`ABJ-${m.code}-227`} className="w-36 text-black" />
                <PillButton variant="dark" size="sm" arrow href={proPath} onClick={() => onNavigate(proPath)}>
                  {tr(INTERNATIONAL.pass.cta, locale)}
                </PillButton>
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label={tr(INTERNATIONAL.lead, locale)}>
              {markets.map((mk, i) => (
                <li key={mk.code}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={i === active}
                    className={`rounded-full px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                      i === active ? 'bg-[#F77F00] text-black' : 'border border-white/20 text-white/70 hover:border-white'
                    }`}
                  >
                    {mk.code}
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>

      <p aria-hidden="true" className="type-impact text-outline mt-16 select-none whitespace-nowrap text-center text-[30vw] leading-[0.72] [--outline-color:rgba(255,255,255,0.45)] translate-y-[18%]">
        {tr(INTERNATIONAL.bigWord, locale)}
      </p>
    </section>
  );
}
