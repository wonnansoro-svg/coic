import { useRef } from 'react';
import { ArrowDown, ArrowRight, Factory, LucideIcon, Package, Shirt, Sprout, Truck, Volume2 } from 'lucide-react';
import { Locale } from '../../types/cms';
import { CottonIcon } from '../../types/home';
import { AUDIO, COTTON_PATH } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { tr } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/motion';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';

export interface CottonPathProps {
  locale: Locale;
  animated: boolean;
}

const ICONS: Record<CottonIcon, LucideIcon> = {
  field: Sprout,
  truck: Truck,
  factory: Factory,
  bale: Package,
  cloth: Shirt,
};

/**
 * Le chemin du coton, pour un public qui lit peu : grandes photos, une icône,
 * un ou deux mots par étape, et la lecture à voix haute de chaque étape.
 */
export function CottonPath({ locale, animated }: CottonPathProps) {
  const section = useRef<HTMLElement>(null);
  const steps = COTTON_PATH.steps;
  const voice = useSpeech(locale);

  /** Intro (index -1) puis chaque étape, en surlignant l'étape lue. */
  const speakAll = () =>
    voice.speak([tr(COTTON_PATH.intro, locale), ...steps.map((s) => tr(s.say, locale))], [-1, ...steps.map((_, i) => i)]);

  useGSAP(
    () => {
      if (!animated) return;
      gsap.from('[data-step]', {
        y: 60,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-steps]', start: 'top 80%' },
      });
    },
    { scope: section, dependencies: [animated] }
  );

  return (
    <section
      ref={section}
      id="chemin-du-coton"
      data-header="light"
      aria-labelledby="chemin-titre"
      className="bg-[#DDEFD9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="chemin-titre" className="type-impact text-[14vw] sm:text-7xl lg:text-8xl leading-[0.9] text-[#063F24]">
            {tr(COTTON_PATH.title, locale)}
          </h2>
          {voice.available && (
            <ListenButton
              playing={voice.playing}
              onPlay={speakAll}
              onStop={voice.stop}
              label={tr(AUDIO.listen, locale)}
              stopLabel={tr(AUDIO.stop, locale)}
            />
          )}
        </div>

        <ol data-steps className="mt-12 grid gap-7 lg:grid-cols-5 lg:gap-3">
          {steps.map((s, i) => {
            const Icon = ICONS[s.icon];
            const active = voice.active === i;
            const last = i === steps.length - 1;
            return (
              <li key={s.icon} data-step className="relative">
                <button
                  type="button"
                  onClick={() => (active ? voice.stop() : voice.speak([tr(s.say, locale)], [i]))}
                  disabled={!voice.available}
                  aria-label={`${i + 1}. ${tr(s.word, locale)} — ${tr(AUDIO.listen, locale)}`}
                  aria-pressed={active}
                  className={`group block w-full overflow-hidden rounded-3xl bg-white text-left shadow-sm transition cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#063F24] ${
                    active ? 'ring-4 ring-[#F77F00] scale-[1.02]' : 'hover:-translate-y-1 hover:shadow-lg'
                  }`}
                >
                  <div className="relative aspect-[4/3] lg:aspect-[3/4]">
                    <img src={COIC_IMAGES[s.image]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <span
                      aria-hidden
                      className="type-impact absolute left-3 top-3 grid h-14 w-14 place-items-center rounded-full bg-[#F77F00] text-3xl text-[#0A0A0A] shadow"
                    >
                      {i + 1}
                    </span>
                    {voice.available && (
                      <span
                        aria-hidden
                        className={`absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full shadow transition ${
                          active ? 'bg-[#F77F00] text-[#0A0A0A] animate-pulse' : 'bg-white/90 text-[#063F24] group-hover:bg-white'
                        }`}
                      >
                        <Volume2 size={24} />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 p-4">
                    <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#009E60] text-white">
                      <Icon size={30} strokeWidth={2.2} />
                    </span>
                    <span className="type-impact text-3xl sm:text-4xl lg:text-3xl xl:text-4xl leading-none text-[#0A0A0A]">
                      {tr(s.word, locale)}
                    </span>
                  </div>
                </button>
                {!last && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 -bottom-4 z-10 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full bg-[#063F24] text-white lg:left-auto lg:-right-[1.15rem] lg:bottom-auto lg:top-[38%] lg:translate-x-0"
                  >
                    <ArrowDown size={18} className="lg:hidden" />
                    <ArrowRight size={18} className="hidden lg:block" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
