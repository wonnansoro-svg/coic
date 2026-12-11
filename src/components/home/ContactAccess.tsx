import { Clock, Mail, MapPin } from 'lucide-react';
import { Locale } from '../../types/cms';
import { AUDIO, CONTACT } from '../../content/site';
import { tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';
import { PillButton } from '../ui/PillButton';

export interface ContactAccessProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

/** Venez nous voir : la carte d'abord, puis les deux villes, les horaires et les e-mails. */
export function ContactAccess({ locale, onNavigate }: ContactAccessProps) {
  const contactPath = getRoutePath('contact', locale);
  const voice = useSpeech(locale);

  return (
    <section data-header="light" className="bg-[#DDEFD9] py-20 sm:py-28" aria-labelledby="contact-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="contact-titre" className="type-impact text-[14vw] sm:text-7xl lg:text-8xl leading-[0.9] text-[#063F24]">
            {tr(CONTACT.title, locale)}
          </h2>
          {voice.available && (
            <ListenButton
              playing={voice.playing}
              onPlay={() => voice.speak([tr(CONTACT.say, locale)])}
              onStop={voice.stop}
              label={tr(AUDIO.listen, locale)}
              stopLabel={tr(AUDIO.stop, locale)}
            />
          )}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Carte stylisée */}
          <figure className="lg:col-span-6">
            <div className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)]">
              <svg viewBox="0 0 340 400" role="img" aria-label={tr(CONTACT.mapLabel, locale)} className="h-auto w-full">
                <defs>
                  <linearGradient id="ci-flag" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#F77F00" stopOpacity="0.18" />
                    <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.1" />
                    <stop offset="1" stopColor="#009E60" stopOpacity="0.18" />
                  </linearGradient>
                </defs>
                <path
                  d="M82,42 L155,34 L225,38 L280,58 L292,124 L276,188 L284,262 L268,324 L222,344 L154,354 L94,370 L56,348 L48,284 L62,216 L54,148 L66,86 Z"
                  fill="url(#ci-flag)"
                  stroke="#0A5C36"
                  strokeWidth="2"
                />
                <path d="M158,88 L212,332 M158,88 L92,356" stroke="#F77F00" strokeWidth="2" strokeDasharray="4 5" fill="none" />
                {CONTACT.mapPoints.map((p) => {
                  const office = p.id === 'korhogo' || p.id === 'abidjan';
                  return (
                    <g key={p.id}>
                      <circle cx={p.x} cy={p.y} r={office ? 10 : 6} fill={office ? '#F77F00' : '#0A5C36'} stroke="#fff" strokeWidth="2.5">
                        <title>{`${p.name} — ${tr(p.role, locale)}`}</title>
                      </circle>
                      <text x={p.x + 13} y={p.y + 5} fontSize={office ? 17 : 12} fontWeight={office ? 800 : 600} fill="#0A0A0A">
                        {p.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </figure>

          {/* Les deux villes */}
          <div className="lg:col-span-6">
            <ul className="grid gap-5">
              {CONTACT.offices.map((o) => (
                <li key={o.phone} className="flex gap-5 rounded-3xl bg-white p-6">
                  <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#F77F00] text-[#0A0A0A]">
                    <MapPin size={32} />
                  </span>
                  <address className="not-italic">
                    <p className="type-impact text-4xl leading-none">{o.city}</p>
                    <p className="mt-2 font-semibold">{tr(o.label, locale)}</p>
                    <p className="mt-1 text-sm text-black/65">{tr(o.address, locale)}</p>
                  </address>
                </li>
              ))}
            </ul>

            <p className="mt-6 flex items-center gap-4 rounded-3xl bg-white p-6 text-lg">
              <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#009E60] text-white">
                <Clock size={26} />
              </span>
              <span className="font-semibold">{tr(CONTACT.hours, locale)}</span>
            </p>

            <ul className="mt-8 grid gap-2 text-sm sm:grid-cols-2">
              {CONTACT.emails.map((e) => (
                <li key={e.value} className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#007A47]" aria-hidden="true" />
                  <span className="text-black/60">{tr(e.label, locale)}</span>
                  <a href={`mailto:${e.value}`} className="font-semibold hover:text-[#A85200]">
                    {e.value}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <PillButton variant="dark" arrow href={contactPath} onClick={() => onNavigate(contactPath)}>
                {tr(CONTACT.cta, locale)}
              </PillButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
