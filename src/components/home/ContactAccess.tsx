import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Locale } from '../../types/cms';
import { CONTACT } from '../../content/site';
import { tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { PillButton } from '../ui/PillButton';
import { Reveal } from '../ui/Reveal';

export interface ContactAccessProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

/** Contact & accès : adresses, e-mails, horaires et carte stylisée des implantations. */
export function ContactAccess({ locale, onNavigate }: ContactAccessProps) {
  const contactPath = getRoutePath('contact', locale);
  return (
    <section data-header="light" className="bg-[#DDEFD9] py-24 sm:py-36" aria-labelledby="contact-titre">
      <div className="mx-auto grid max-w-[1440px] gap-16 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-7">
          <Reveal as="h2" className="type-impact text-[17vw] sm:text-[11vw] lg:text-[8.5vw]">
            <span id="contact-titre">{tr(CONTACT.title, locale)}</span>
          </Reveal>

          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {CONTACT.offices.map((o) => (
              <address key={o.phone} className="not-italic">
                <p className="flex items-center gap-2 font-semibold">
                  <MapPin className="h-4 w-4 text-[#007A47]" aria-hidden="true" />
                  {tr(o.label, locale)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-black/70">{tr(o.address, locale)}</p>
                <a href={`tel:${o.phone.replace(/\s/g, '')}`} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold tabular-nums hover:text-[#A85200]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {o.phone}
                </a>
              </address>
            ))}
          </div>

          <ul className="mt-10 grid gap-3 border-t border-black/15 pt-8 sm:grid-cols-2">
            {CONTACT.emails.map((e) => (
              <li key={e.value} className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 shrink-0 text-[#007A47]" aria-hidden="true" />
                <span className="text-black/60">{tr(e.label, locale)}</span>
                <a href={`mailto:${e.value}`} className="font-semibold hover:text-[#A85200]">
                  {e.value}
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-8 flex items-center gap-3 text-sm">
            <Clock className="h-4 w-4 text-[#007A47]" aria-hidden="true" />
            <span className="text-black/60">{tr(CONTACT.hoursLabel, locale)}</span>
            <span className="font-semibold">{tr(CONTACT.hours, locale)}</span>
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <PillButton variant="dark" arrow href={contactPath} onClick={() => onNavigate(contactPath)}>
              {tr(CONTACT.cta, locale)}
            </PillButton>
            {CONTACT.whatsapp && (
              <PillButton variant="green" href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}`}>
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {tr(CONTACT.whatsappLabel, locale)}
                </span>
              </PillButton>
            )}
          </div>
        </div>

        {/* Carte stylisée */}
        <figure className="lg:col-span-5">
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
              <path d="M66,86 L82,42 L155,34 L225,38 L280,58 L272,144 L76,144 Z" fill="#009E60" fillOpacity="0.1" />
              <path d="M158,88 L212,332 M158,88 L92,356" stroke="#F77F00" strokeWidth="1.75" strokeDasharray="4 5" fill="none" />
              {CONTACT.mapPoints.map((p) => (
                <g key={p.id}>
                  <circle cx={p.x} cy={p.y} r={p.id === 'korhogo' || p.id === 'abidjan' ? 7 : 5} fill={p.id === 'abidjan' || p.id === 'sanpedro' ? '#F77F00' : '#0A5C36'} stroke="#fff" strokeWidth="2">
                    <title>{`${p.name} — ${tr(p.role, locale)}`}</title>
                  </circle>
                  <text x={p.x + 10} y={p.y + 4} fontSize="11" fontWeight="600" fill="#0A0A0A">
                    {p.name}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <figcaption className="mt-4 grid gap-1 text-xs text-black/60 sm:grid-cols-2">
            {CONTACT.mapPoints.map((p) => (
              <span key={p.id}>
                <strong className="text-black">{p.name}</strong> — {tr(p.role, locale)}
              </span>
            ))}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
