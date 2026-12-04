import { useMemo, useRef } from 'react';
import { JobOffer, Locale, TenderItem } from '../../types/cms';
import { PARTNER } from '../../content/site';
import { formatDate, tr } from '../../lib/format';
import { useInView } from '../../hooks/useInView';
import { SplitFlap } from '../ui/SplitFlap';
import { PartnerForm } from './PartnerForm';

export interface PartnerSectionProps {
  locale: Locale;
  tenders: TenderItem[];
  jobs: JobOffer[];
  animated: boolean;
  onSubmitted: () => void;
}

type BoardStatus = 'open' | 'soon' | 'closed';

interface BoardRow {
  reference: string;
  subject: string;
  opens: string;
  closes: string;
  status: BoardStatus;
}

const STATUS_STYLE: Record<BoardStatus, string> = {
  open: 'text-[#009E60]',
  soon: 'text-[#F77F00]',
  closed: 'text-white/40',
};

/** Devenir partenaire : tableau des opportunités (CMS) + formulaire en étapes. */
export function PartnerSection({ locale, tenders, jobs, animated, onSubmitted }: PartnerSectionProps) {
  const board = useRef<HTMLDivElement>(null);
  const boardVisible = useInView(board, '0px');

  const rows = useMemo<BoardRow[]>(() => {
    const today = new Date().toISOString().slice(0, 10);
    const status = (s: 'open' | 'closed', published: string, deadline: string): BoardStatus =>
      s === 'closed' || deadline < today ? 'closed' : published > today ? 'soon' : 'open';
    const all: BoardRow[] = [
      ...tenders.map((x) => ({
        reference: x.reference,
        subject: locale === 'fr' ? x.titleFr : x.titleEn,
        opens: x.publishedAt,
        closes: x.deadline,
        status: status(x.status, x.publishedAt, x.deadline),
      })),
      ...jobs.map((x) => ({
        reference: x.reference,
        subject: locale === 'fr' ? x.titleFr : x.titleEn,
        opens: x.publishedAt,
        closes: x.deadline,
        status: status(x.status, x.publishedAt, x.deadline),
      })),
    ];
    const rank: Record<BoardStatus, number> = { open: 0, soon: 1, closed: 2 };
    return all.sort((a, b) => rank[a.status] - rank[b.status] || a.closes.localeCompare(b.closes)).slice(0, 7);
  }, [tenders, jobs, locale]);

  const word = tr(PARTNER.bigWord, locale);
  const cols = PARTNER.boardCols;

  return (
    <section id="partenaire" data-header="dark" className="scroll-mt-24 bg-[#0A0A0A] py-24 text-white sm:py-36" aria-labelledby="partenaire-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        {/* Mot géant + reflet */}
        <div className="text-center">
          <h2 id="partenaire-titre" className="type-impact text-[19vw] leading-[0.8] sm:text-[17vw]">
            {word}
          </h2>
          <p
            aria-hidden="true"
            className="type-impact -mt-[0.06em] text-[19vw] leading-[0.8] text-white/90 sm:text-[17vw] [transform:scaleY(-1)] [mask-image:linear-gradient(to_top,rgba(0,0,0,0.35),transparent_55%)] [-webkit-mask-image:linear-gradient(to_top,rgba(0,0,0,0.35),transparent_55%)]"
          >
            {word}
          </p>
          <p className="type-elegant mx-auto -mt-[8vw] max-w-3xl text-2xl text-white/80 sm:text-4xl">{tr(PARTNER.subtitle, locale)}</p>
        </div>

        {/* Tableau des opportunités */}
        <div ref={board} className="mt-24">
          <h3 className="type-label text-white/50">{tr(PARTNER.boardTitle, locale)}</h3>
          <div className="mt-5 overflow-x-auto rounded-3xl bg-[#111] p-4 ring-1 ring-white/10 sm:p-6">
            <table className="w-full min-w-[720px] border-separate border-spacing-y-2 text-left">
              <thead>
                <tr className="type-label text-white/45">
                  <th scope="col" className="px-2 font-semibold">{tr(cols.reference, locale)}</th>
                  <th scope="col" className="px-2 font-semibold">{tr(cols.subject, locale)}</th>
                  <th scope="col" className="px-2 font-semibold">{tr(cols.opens, locale)}</th>
                  <th scope="col" className="px-2 font-semibold">{tr(cols.closes, locale)}</th>
                  <th scope="col" className="px-2 font-semibold">{tr(cols.status, locale)}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.reference} className="align-middle">
                    <td className="px-2">
                      <SplitFlap text={r.reference} length={16} size="sm" animate={animated && boardVisible} />
                    </td>
                    <td className="max-w-[320px] truncate px-2 text-sm text-white/85" title={r.subject}>
                      {r.subject}
                    </td>
                    <td className="px-2 font-mono text-xs text-white/60">{formatDate(r.opens, locale)}</td>
                    <td className="px-2 font-mono text-xs text-white">{formatDate(r.closes, locale)}</td>
                    <td className="px-2">
                      <SplitFlap text={tr(PARTNER.status[r.status], locale)} length={8} size="sm" ink={STATUS_STYLE[r.status]} animate={animated && boardVisible} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-20">
          <PartnerForm locale={locale} tenders={tenders} jobs={jobs} onSubmitted={onSubmitted} />
        </div>
      </div>
    </section>
  );
}
