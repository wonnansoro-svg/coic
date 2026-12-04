import { useMemo } from 'react';
import { ArrowUpRight, CalendarPlus } from 'lucide-react';
import { JobOffer, Locale, NewsArticle, TenderItem } from '../../types/cms';
import { NEWS_SECTION } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { formatDate, tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { downloadIcs } from '../../lib/ics';
import { Reveal } from '../ui/Reveal';
import { PillButton } from '../ui/PillButton';

export interface NewsAgendaProps {
  locale: Locale;
  news: NewsArticle[];
  tenders: TenderItem[];
  jobs: JobOffer[];
  onNavigate: (path: string) => void;
}

interface AgendaItem {
  id: string;
  date: string;
  title: string;
  kind: string;
  place: string;
}

/** Actualités (grille magazine) + agenda des prochaines échéances, issus du CMS. */
export function NewsAgenda({ locale, news, tenders, jobs, onNavigate }: NewsAgendaProps) {
  const sorted = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)), [news]);
  const [lead, ...rest] = sorted;
  const small = rest.slice(0, 3);

  const agenda = useMemo<AgendaItem[]>(() => {
    const today = new Date().toISOString().slice(0, 10);
    const items: AgendaItem[] = [
      ...tenders
        .filter((t) => t.status === 'open' && t.deadline >= today)
        .map((t) => ({
          id: t.reference,
          date: t.deadline,
          title: locale === 'fr' ? t.titleFr : t.titleEn,
          kind: `${tr(NEWS_SECTION.tenderPrefix, locale)} · ${t.reference}`,
          place: t.location,
        })),
      ...jobs
        .filter((j) => j.status === 'open' && j.deadline >= today)
        .map((j) => ({
          id: j.reference,
          date: j.deadline,
          title: locale === 'fr' ? j.titleFr : j.titleEn,
          kind: `${tr(NEWS_SECTION.jobPrefix, locale)} · ${j.reference}`,
          place: j.location,
        })),
    ];
    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [tenders, jobs, locale]);

  const open = (slug: string) => onNavigate(getRoutePath('news', locale, slug));
  const cat = (a: NewsArticle) => tr(NEWS_SECTION.categories[a.category], locale);
  const title = (a: NewsArticle) => (locale === 'fr' ? a.titleFr : a.titleEn);
  const img = (a: NewsArticle) => (a.imageKey === 'none' ? COIC_IMAGES.hero : COIC_IMAGES[a.imageKey]);

  return (
    <section data-header="light" className="bg-white py-24 sm:py-36" aria-labelledby="actus-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="type-label text-[#A85200]">{tr(NEWS_SECTION.kicker, locale)}</p>
            <Reveal as="h2" className="type-impact mt-4 text-6xl sm:text-8xl">
              <span id="actus-titre">{tr(NEWS_SECTION.title, locale)}</span>
            </Reveal>
          </div>
          <PillButton variant="outline" arrow href={getRoutePath('news', locale)} onClick={() => onNavigate(getRoutePath('news', locale))}>
            {tr(NEWS_SECTION.viewAll, locale)}
          </PillButton>
        </div>

        {lead && (
          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            {/* Grande actualité */}
            <article className="group lg:col-span-7">
              <a
                href={getRoutePath('news', locale, lead.slug)}
                onClick={(e) => {
                  e.preventDefault();
                  open(lead.slug);
                }}
                className="block"
              >
                <div className="overflow-hidden rounded-[28px]">
                  <img src={img(lead)} alt="" loading="lazy" className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-5 flex gap-3 text-xs">
                  <span className="font-semibold text-[#A85200]">{cat(lead)}</span>
                  <time dateTime={lead.date} className="text-black/55">{formatDate(lead.date, locale)}</time>
                </p>
                <h3 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{title(lead)}</h3>
              </a>
            </article>

            {/* Petites actualités */}
            <ul className="grid gap-6 lg:col-span-5">
              {small.map((a) => (
                <li key={a.id}>
                  <a
                    href={getRoutePath('news', locale, a.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      open(a.slug);
                    }}
                    className="group grid grid-cols-5 gap-4"
                  >
                    <div className="col-span-2 overflow-hidden rounded-2xl">
                      <img src={img(a)} alt="" loading="lazy" className="aspect-square h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                    <div className="col-span-3">
                      <p className="flex gap-3 text-xs">
                        <span className="font-semibold text-[#A85200]">{cat(a)}</span>
                        <time dateTime={a.date} className="text-black/55">{formatDate(a.date, locale)}</time>
                      </p>
                      <h3 className="mt-2 font-semibold leading-snug group-hover:underline">{title(a)}</h3>
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#007A47]">
                        {tr(NEWS_SECTION.read, locale)} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Agenda */}
        <div className="mt-24">
          <h3 className="type-label text-black/50">{tr(NEWS_SECTION.agendaTitle, locale)}</h3>
          {agenda.length === 0 ? (
            <p className="mt-6 text-black/60">{tr(NEWS_SECTION.agendaEmpty, locale)}</p>
          ) : (
            <ul className="mt-6 border-t border-black/15">
              {agenda.map((ev) => {
                const d = new Date(`${ev.date}T00:00:00`);
                return (
                  <li key={ev.id} className="grid grid-cols-12 items-center gap-4 border-b border-black/15 py-5">
                    <time dateTime={ev.date} className="col-span-3 sm:col-span-2">
                      <span className="type-impact block text-5xl leading-none">{String(d.getDate()).padStart(2, '0')}</span>
                      <span className="type-label text-black/55">
                        {new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short', year: 'numeric' }).format(d)}
                      </span>
                    </time>
                    <div className="col-span-9 sm:col-span-7">
                      <p className="text-xs font-semibold text-[#A85200]">{ev.kind}</p>
                      <p className="mt-1 font-semibold leading-snug">{ev.title}</p>
                      <p className="mt-1 text-sm text-black/55">{ev.place}</p>
                    </div>
                    <div className="col-span-12 sm:col-span-3 sm:justify-self-end">
                      <button
                        type="button"
                        onClick={() => downloadIcs({ uid: ev.id.toLowerCase(), date: ev.date, title: `${ev.kind} — ${ev.title}`, location: ev.place })}
                        className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-xs font-semibold hover:border-black cursor-pointer"
                      >
                        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        {tr(NEWS_SECTION.addToCalendar, locale)}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
