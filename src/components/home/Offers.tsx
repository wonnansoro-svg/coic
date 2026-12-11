import { useRef } from 'react';
import { HandHeart, LucideIcon, Package, Shirt, Sprout, Volume2 } from 'lucide-react';
import { Locale } from '../../types/cms';
import { PictoIcon } from '../../types/home';
import { AUDIO, OFFERS } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { gsap, useGSAP } from '../../lib/motion';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';
import { PillButton } from '../ui/PillButton';

export interface OffersProps {
  locale: Locale;
  animated: boolean;
  onNavigate: (path: string) => void;
}

const ICONS: Record<PictoIcon, LucideIcon> = {
  fibre: Package,
  seed: Sprout,
  help: HandHeart,
  cloth: Shirt,
};

/** Ce que COIC fait avec le coton : quatre grandes images, un mot chacune, lues à voix haute. */
export function Offers({ locale, animated, onNavigate }: OffersProps) {
  const section = useRef<HTMLElement>(null);
  const items = OFFERS.items;
  const voice = useSpeech(locale);
  const proPath = getRoutePath('pro', locale);

  useGSAP(
    () => {
      if (!animated) return;
      gsap.from('[data-offer]', {
        y: 50,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-offers]', start: 'top 80%' },
      });
    },
    { scope: section, dependencies: [animated] }
  );

  return (
    <section ref={section} id="produits" data-header="light" aria-labelledby="produits-titre" className="bg-[#F7F5F2] py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="produits-titre" className="type-impact text-[13vw] sm:text-7xl lg:text-8xl leading-[0.9] text-[#0A0A0A]">
            {tr(OFFERS.title, locale)}
          </h2>
          {voice.available && (
            <ListenButton
              playing={voice.playing}
              onPlay={() => voice.speak([tr(OFFERS.intro, locale), ...items.map((x) => tr(x.say, locale))], [-1, ...items.map((_, i) => i)])}
              onStop={voice.stop}
              label={tr(AUDIO.listen, locale)}
              stopLabel={tr(AUDIO.stop, locale)}
            />
          )}
        </div>

        <ul data-offers className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x, i) => {
            const Icon = ICONS[x.icon];
            const active = voice.active === i;
            return (
              <li key={x.icon} data-offer>
                <button
                  type="button"
                  onClick={() => (active ? voice.stop() : voice.speak([tr(x.say, locale)], [i]))}
                  disabled={!voice.available}
                  aria-label={`${tr(x.word, locale)} — ${tr(AUDIO.listen, locale)}`}
                  aria-pressed={active}
                  className={`group relative block w-full overflow-hidden rounded-3xl text-left shadow-sm transition cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#063F24] ${
                    active ? 'ring-4 ring-[#F77F00]' : 'hover:-translate-y-1 hover:shadow-lg'
                  }`}
                >
                  <img src={COIC_IMAGES[x.image]} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  {voice.available && (
                    <span
                      aria-hidden
                      className={`absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full shadow ${
                        active ? 'bg-[#F77F00] text-[#0A0A0A] animate-pulse' : 'bg-white/90 text-[#063F24]'
                      }`}
                    >
                      <Volume2 size={24} />
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-5">
                    <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F77F00] text-[#0A0A0A]">
                      <Icon size={30} strokeWidth={2.2} />
                    </span>
                    <span className="type-impact text-3xl sm:text-4xl leading-none text-white">{tr(x.word, locale)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-10">
          <PillButton variant="outline" arrow href={proPath} onClick={() => onNavigate(proPath)}>
            {tr(OFFERS.more, locale)}
          </PillButton>
        </div>
      </div>
    </section>
  );
}
