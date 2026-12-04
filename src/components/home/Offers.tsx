import { useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Locale } from '../../types/cms';
import { OFFERS } from '../../content/site';
import { tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { gsap, useGSAP } from '../../lib/motion';
import type { OfferCategory, OfferClient, OfferMarket } from '../../types/home';
import { Barcode } from '../ui/Barcode';
import { PillButton } from '../ui/PillButton';
import { Reveal } from '../ui/Reveal';

export interface OffersProps {
  locale: Locale;
  animated: boolean;
  onNavigate: (path: string) => void;
  onPartner: () => void;
}

interface FilterGroupProps<T extends string> {
  label: string;
  allLabel: string;
  options: Record<T, { fr: string; en: string }>;
  value: T | null;
  onChange: (v: T | null) => void;
  locale: Locale;
}

function FilterGroup<T extends string>({ label, allLabel, options, value, onChange, locale }: FilterGroupProps<T>) {
  const keys = Object.keys(options) as T[];
  const pill = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm transition-colors cursor-pointer ${
      active ? 'bg-[#0A0A0A] text-white' : 'bg-white text-black/75 hover:bg-black/5 border border-black/10'
    }`;
  return (
    <fieldset>
      <legend className="type-label text-black/50">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={pill(value === null)}>
          {allLabel}
        </button>
        {keys.map((k) => (
          <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={pill(value === k)}>
            {options[k][locale]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const CARD_STYLES = ['bg-[#F77F00] text-[#0A0A0A]', 'bg-[#009E60] text-[#0A0A0A]', 'bg-[#0A5C36] text-white'];
const TILTS = [
  { rotate: -12, x: 40, y: 60 },
  { rotate: 7, x: 0, y: -20 },
  { rotate: -5, x: -40, y: 90 },
];

/** Produits & services : catalogue filtrable + cartes inclinées qui se redressent au scroll. */
export function Offers({ locale, animated, onNavigate, onPartner }: OffersProps) {
  const section = useRef<HTMLElement>(null);
  const [category, setCategory] = useState<OfferCategory | null>(null);
  const [market, setMarket] = useState<OfferMarket | null>(null);
  const [client, setClient] = useState<OfferClient | null>(null);

  const items = useMemo(
    () =>
      OFFERS.items.filter(
        (o) => (!category || o.category === category) && (!market || o.market === market) && (!client || o.client === client)
      ),
    [category, market, client]
  );

  useGSAP(
    () => {
      if (!animated) return;
      const cards = gsap.utils.toArray<HTMLElement>('[data-offer-card]');
      cards.forEach((card, i) => {
        const base = TILTS[i % TILTS.length];
        // Inclinaison plus douce sur mobile pour rester dans l'écran.
        const k = window.innerWidth < 768 ? 0.35 : 1;
        const t = { rotate: base.rotate * k, x: base.x * k, y: base.y * k };
        gsap.fromTo(
          card,
          { rotate: t.rotate, x: t.x, y: t.y },
          {
            rotate: 0,
            x: 0,
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: '[data-offer-cards]', start: 'top 85%', end: 'center 55%', scrub: 0.8 },
          }
        );
      });
    },
    { scope: section, dependencies: [animated] }
  );

  return (
    <section ref={section} data-header="light" className="overflow-x-clip bg-[#F7F5F2] py-24 sm:py-36" aria-labelledby="offres-titre">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal as="h2" className="type-impact text-[16vw] sm:text-[10vw] lg:col-span-8 lg:text-[8vw]">
            <span id="offres-titre">{tr(OFFERS.title, locale)}</span>
          </Reveal>
          <p className="text-lg leading-relaxed text-black/70 lg:col-span-4">{tr(OFFERS.intro, locale)}</p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <FilterGroup label={tr(OFFERS.filterGroups.category, locale)} allLabel={tr(OFFERS.filterAll, locale)} options={OFFERS.categories} value={category} onChange={setCategory} locale={locale} />
          <FilterGroup label={tr(OFFERS.filterGroups.market, locale)} allLabel={tr(OFFERS.filterAll, locale)} options={OFFERS.markets} value={market} onChange={setMarket} locale={locale} />
          <FilterGroup label={tr(OFFERS.filterGroups.client, locale)} allLabel={tr(OFFERS.filterAll, locale)} options={OFFERS.clients} value={client} onChange={setClient} locale={locale} />
        </div>

        <ul className="mt-12 border-t border-black/15" aria-live="polite">
          {items.length === 0 && <li className="py-10 text-black/60">{tr(OFFERS.empty, locale)}</li>}
          {items.map((o) => {
            const path = getRoutePath(o.page, locale);
            return (
              <li key={o.id} className="border-b border-black/15">
                <a
                  href={path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(path);
                  }}
                  className="group grid grid-cols-12 items-center gap-4 py-6 transition-colors hover:bg-white/70 sm:px-4"
                >
                  <span className="col-span-12 text-xl font-semibold sm:col-span-4 sm:text-2xl">{tr(o.title, locale)}</span>
                  <span className="col-span-6 text-sm text-black/65 sm:col-span-3">{tr(o.spec, locale)}</span>
                  <span className="col-span-6 text-sm sm:col-span-2">
                    <span className="rounded-full bg-[#DDEFD9] px-3 py-1 text-xs">{tr(OFFERS.markets[o.market], locale)}</span>
                  </span>
                  <span className="col-span-10 text-sm text-black/65 sm:col-span-2">{tr(o.outlet, locale)}</span>
                  <ArrowRight className="col-span-2 h-5 w-5 justify-self-end transition-transform group-hover:translate-x-1 sm:col-span-1" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Cartes inclinées */}
        <div data-offer-cards className="mt-24 grid gap-6 md:grid-cols-3">
          {OFFERS.cards.map((card, i) => (
            <article key={card.id} data-offer-card className={`flex flex-col rounded-[28px] p-7 shadow-xl ${CARD_STYLES[i % CARD_STYLES.length]}`}>
              <div className="flex items-center justify-between">
                <span className="type-label opacity-75">{tr(card.tag, locale)}</span>
                <span className="font-mono text-xs opacity-70">COIC SA</span>
              </div>
              <h3 className="type-impact mt-8 text-7xl">{tr(card.title, locale)}</h3>
              <p className="mt-2 text-sm font-semibold opacity-85">{tr(card.spec, locale)}</p>
              <ul className="mt-6 space-y-2 text-sm">
                {card.points.map((pt) => (
                  <li key={pt.fr} className="flex gap-2">
                    <span aria-hidden="true">✦</span>
                    {tr(pt, locale)}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-end justify-between gap-4 pt-10">
                <Barcode code={card.code} className="w-32" />
                <PillButton variant={i === 2 ? 'light' : 'dark'} size="sm" arrow onClick={onPartner}>
                  {tr(card.cta, locale)}
                </PillButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
