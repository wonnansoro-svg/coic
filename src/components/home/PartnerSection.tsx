import { useState } from 'react';
import { MessageCircle, PenLine, Phone, X } from 'lucide-react';
import { JobOffer, Locale, TenderItem } from '../../types/cms';
import { AUDIO, CONTACT, PARTNER } from '../../content/site';
import { tr } from '../../lib/format';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';
import { PartnerForm } from './PartnerForm';

export interface PartnerSectionProps {
  locale: Locale;
  tenders: TenderItem[];
  jobs: JobOffer[];
  onSubmitted: () => void;
}

/**
 * Parlez-nous : d'abord appeler (gros boutons, un par ville), puis, pour ceux
 * qui écrivent, le formulaire en étapes, replié par défaut.
 */
export function PartnerSection({ locale, tenders, jobs, onSubmitted }: PartnerSectionProps) {
  const voice = useSpeech(locale);
  const [writing, setWriting] = useState(false);

  return (
    <section id="partenaire" data-header="dark" className="scroll-mt-24 bg-[#0A0A0A] py-20 text-white sm:py-28" aria-labelledby="partenaire-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="partenaire-titre" className="type-impact text-[16vw] sm:text-8xl lg:text-9xl leading-[0.85]">
            {tr(PARTNER.title, locale)}
          </h2>
          {voice.available && (
            <ListenButton
              dark
              playing={voice.playing}
              onPlay={() => voice.speak([tr(PARTNER.say, locale)])}
              onStop={voice.stop}
              label={tr(AUDIO.listen, locale)}
              stopLabel={tr(AUDIO.stop, locale)}
            />
          )}
        </div>

        {/* Appeler : la voie la plus simple */}
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {CONTACT.offices.map((o) => (
            <li key={o.phone}>
              <a
                href={`tel:${o.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-5 rounded-3xl bg-[#009E60] p-5 text-[#0A0A0A] shadow-lg transition hover:bg-[#12b673] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:p-6"
              >
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#0A0A0A] text-white">
                  <Phone size={36} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="type-impact block text-4xl leading-none sm:text-5xl">{o.city}</span>
                  <span className="mt-2 block text-xl font-bold tabular-nums sm:text-2xl">{o.phone}</span>
                  <span className="sr-only">{tr(PARTNER.call, locale)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-4">
          {CONTACT.whatsapp && (
            <a
              href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}`}
              className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-4 text-lg font-semibold text-[#0A0A0A] hover:bg-[#F7F5F2]"
            >
              <MessageCircle size={24} aria-hidden />
              {tr(CONTACT.whatsappLabel, locale)}
            </a>
          )}
          <button
            type="button"
            onClick={() => setWriting((w) => !w)}
            aria-expanded={writing}
            aria-controls="partenaire-formulaire"
            className="inline-flex items-center gap-3 rounded-full border border-white/35 px-6 py-4 text-left text-lg font-semibold hover:border-white hover:bg-white hover:text-[#0A0A0A] cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {writing ? <X size={24} aria-hidden /> : <PenLine size={24} aria-hidden />}
            <span>
              <span className="block">{tr(writing ? PARTNER.closeForm : PARTNER.write, locale)}</span>
              {!writing && <span className="block text-sm font-normal opacity-70">{tr(PARTNER.writeHint, locale)}</span>}
            </span>
          </button>
        </div>

        {writing && (
          <div id="partenaire-formulaire" className="mt-12">
            <PartnerForm locale={locale} tenders={tenders} jobs={jobs} onSubmitted={onSubmitted} />
          </div>
        )}
      </div>
    </section>
  );
}
