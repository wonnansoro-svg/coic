import { CampaignMetrics, Locale } from '../../types/cms';
import { RESEARCH } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { fill, tr } from '../../lib/format';
import { Reveal } from '../ui/Reveal';

export interface ResearchProps {
  locale: Locale;
  metrics: CampaignMetrics;
}

/** Agronomie, qualité & innovation : projets phares et partenaires de la filière. */
export function Research({ locale, metrics }: ResearchProps) {
  const partners = [...RESEARCH.partners, ...RESEARCH.partners];
  return (
    <section data-header="dark" className="bg-[#0B0F0C] py-24 text-white sm:py-36" aria-labelledby="recherche-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="type-label text-[#F77F00]">{tr(RESEARCH.kicker, locale)}</p>
        <Reveal as="h2" className="type-elegant mt-6 max-w-5xl text-5xl sm:text-7xl lg:text-8xl">
          <span id="recherche-titre">{tr(RESEARCH.title, locale)}</span>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {RESEARCH.projects.map((p, i) => (
            <article key={p.id} className={`group overflow-hidden rounded-[28px] bg-white/[0.04] ring-1 ring-white/10 ${i % 2 ? 'md:translate-y-16' : ''}`}>
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={COIC_IMAGES[p.image]}
                  alt={tr(p.title, locale)}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-5 top-5 rounded-full bg-black/60 px-3 py-1 text-xs backdrop-blur">{tr(p.domain, locale)}</span>
              </div>
              <div className="grid gap-6 p-7 sm:grid-cols-5">
                <div className="sm:col-span-3">
                  <h3 className="text-2xl font-semibold leading-tight">{tr(p.title, locale)}</h3>
                  <p className="mt-3 text-sm text-white/60">
                    <span className="type-label text-white/40">{tr(RESEARCH.leadLabel, locale)} · </span>
                    {tr(p.lead, locale)}
                  </p>
                </div>
                <div className="sm:col-span-2 sm:text-right">
                  <p className="type-impact text-5xl text-[#F77F00]">{fill(p.stat, locale, metrics)}</p>
                  <p className="mt-1 text-xs text-white/60">{tr(p.statLabel, locale)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Bandeau défilant des partenaires */}
      <div className="mt-36">
        <p className="type-label mx-auto max-w-[1440px] px-6 text-white/45 lg:px-10">{tr(RESEARCH.partnersLabel, locale)}</p>
        <div className="marquee mt-6 overflow-hidden border-y border-white/10 py-8">
          <ul className="marquee-track flex w-max items-center gap-16">
            {partners.map((name, i) => (
              <li
                key={`${name}-${i}`}
                aria-hidden={i >= RESEARCH.partners.length}
                className="type-impact whitespace-nowrap text-4xl text-white/30 transition-colors duration-300 hover:text-[#F77F00] sm:text-5xl"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
