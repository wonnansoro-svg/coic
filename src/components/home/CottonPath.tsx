import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Factory, LucideIcon, Package, Shirt, Sprout, Square, Truck, Volume2 } from 'lucide-react';
import { Locale } from '../../types/cms';
import { CottonIcon } from '../../types/home';
import { COTTON_PATH } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { tr } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/motion';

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

const LANG: Record<Locale, string> = { fr: 'fr-FR', en: 'en-US' };

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Le chemin du coton, pour un public qui lit peu : grandes photos, une icône,
 * un ou deux mots par étape, et la lecture à voix haute de chaque étape.
 */
export function CottonPath({ locale, animated }: CottonPathProps) {
  const section = useRef<HTMLElement>(null);
  const steps = COTTON_PATH.steps;
  /** Étape en cours de lecture : -1 = intro, null = silence. */
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [voiceOk, setVoiceOk] = useState(false);

  useEffect(() => {
    setVoiceOk(canSpeak());
    return () => {
      if (canSpeak()) window.speechSynthesis.cancel();
    };
  }, []);

  // Changer de langue coupe la lecture en cours.
  useEffect(() => {
    if (canSpeak()) window.speechSynthesis.cancel();
    setSpeaking(null);
  }, [locale]);

  const utter = (text: string, onStart: () => void, onEnd?: () => void) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG[locale];
    u.rate = 0.9;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
    if (voice) u.voice = voice;
    u.onstart = onStart;
    u.onend = () => (onEnd ? onEnd() : setSpeaking(null));
    u.onerror = () => setSpeaking(null);
    window.speechSynthesis.speak(u);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(null);
  };

  const speakStep = (i: number) => {
    window.speechSynthesis.cancel();
    utter(tr(steps[i].say, locale), () => setSpeaking(i));
  };

  /** Lit tout le chemin, étape par étape, en surlignant l'étape lue. */
  const speakAll = () => {
    window.speechSynthesis.cancel();
    const next = (i: number) => {
      if (i >= steps.length) return setSpeaking(null);
      utter(tr(steps[i].say, locale), () => setSpeaking(i), () => next(i + 1));
    };
    utter(tr(COTTON_PATH.intro, locale), () => setSpeaking(-1), () => next(0));
  };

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

  const playing = speaking !== null;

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
          {voiceOk && (
            <button
              type="button"
              onClick={playing ? stop : speakAll}
              className="inline-flex items-center gap-3 rounded-full bg-[#F77F00] px-7 py-4 text-lg font-semibold text-[#0A0A0A] shadow-lg transition hover:bg-[#ff9426] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#063F24]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0A0A0A] text-white">
                {playing ? <Square size={18} fill="currentColor" aria-hidden /> : <Volume2 size={22} aria-hidden />}
              </span>
              {tr(playing ? COTTON_PATH.stop : COTTON_PATH.listenAll, locale)}
            </button>
          )}
        </div>

        <ol data-steps className="mt-12 grid gap-7 lg:grid-cols-5 lg:gap-3">
          {steps.map((s, i) => {
            const Icon = ICONS[s.icon];
            const active = speaking === i;
            const last = i === steps.length - 1;
            return (
              <li key={s.icon} data-step className="relative">
                <button
                  type="button"
                  onClick={() => (voiceOk ? (active ? stop() : speakStep(i)) : undefined)}
                  aria-label={`${i + 1}. ${tr(s.word, locale)}${voiceOk ? ` — ${tr(COTTON_PATH.listenAll, locale)}` : ''}`}
                  aria-pressed={voiceOk ? active : undefined}
                  className={`group block w-full overflow-hidden rounded-3xl bg-white text-left shadow-sm transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#063F24] ${
                    active ? 'ring-4 ring-[#F77F00] scale-[1.02]' : 'hover:-translate-y-1 hover:shadow-lg'
                  } ${voiceOk ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div className="relative aspect-[4/3] lg:aspect-[3/4]">
                    <img
                      src={COIC_IMAGES[s.image]}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <span
                      aria-hidden
                      className="type-impact absolute left-3 top-3 grid h-14 w-14 place-items-center rounded-full bg-[#F77F00] text-3xl text-[#0A0A0A] shadow"
                    >
                      {i + 1}
                    </span>
                    {voiceOk && (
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
