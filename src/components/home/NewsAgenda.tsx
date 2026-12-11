import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Locale, NewsArticle } from '../../types/cms';
import { NEWS_SECTION } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { formatDate, tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { PillButton } from '../ui/PillButton';

export interface NewsAgendaProps {
  locale: Locale;
  news: NewsArticle[];
  onNavigate: (path: string) => void;
}

/** Les nouvelles (CMS) : trois grandes photos avec un titre court chacune. */
export function NewsAgenda({ locale, news, onNavigate }: NewsAgendaProps) {
  const latest = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [news]);
  if (latest.length === 0) return null;

  const title = (a: NewsArticle) => (locale === 'fr' ? a.titleFr : a.titleEn);
  const img = (a: NewsArticle) => (a.imageKey === 'none' ? COIC_IMAGES.hero : COIC_IMAGES[a.imageKey]);
  const allPath = getRoutePath('news', locale);

  return (
    <section data-header="light" className="bg-white py-20 sm:py-28" aria-labelledby="actus-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 id="actus-titre" className="type-impact text-[14vw] sm:text-7xl lg:text-8xl leading-[0.9]">
          {tr(NEWS_SECTION.title, locale)}
        </h2>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {latest.map((a) => {
            const path = getRoutePath('news', locale, a.slug);
            return (
              <li key={a.id}>
                <a
                  href={path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(path);
                  }}
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-3xl">
                    <img src={img(a)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span aria-hidden className="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-[#F77F00] text-[#0A0A0A] shadow">
                      <ArrowRight size={24} />
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[#A85200]">
                    <span className="sr-only">{tr(NEWS_SECTION.categories[a.category], locale)} · </span>
                    <time dateTime={a.date}>{formatDate(a.date, locale)}</time>
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold leading-tight group-hover:underline">{title(a)}</h3>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-10">
          <PillButton variant="outline" arrow href={allPath} onClick={() => onNavigate(allPath)}>
            {tr(NEWS_SECTION.viewAll, locale)}
          </PillButton>
        </div>
      </div>
    </section>
  );
}
