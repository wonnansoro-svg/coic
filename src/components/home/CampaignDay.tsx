import { useEffect, useRef, useState } from 'react';
import { Quote } from 'lucide-react';
import { Locale } from '../../types/cms';
import { DAY } from '../../content/site';
import { COIC_IMAGES } from '../../lib/images';
import { tr } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/motion';

export interface CampaignDayProps {
  locale: Locale;
  animated: boolean;
  isMobile: boolean;
}

/** « Une journée de campagne » : galerie horizontale pilotée par le scroll + témoignages. */
export function CampaignDay({ locale, animated, isMobile }: CampaignDayProps) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  const [quote, setQuote] = useState(0);
  const [paused, setPaused] = useState(false);
  const horizontal = animated && !isMobile;
  const total = DAY.slides.length;

  useGSAP(
    () => {
      const t = track.current;
      if (!horizontal || !t || !section.current) return;
      const distance = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => setCurrent(Math.min(total - 1, Math.round(self.progress * (total - 1)))),
        },
      });
    },
    { scope: section, dependencies: [horizontal, total] }
  );

  useEffect(() => {
    if (paused || !animated) return;
    const id = window.setInterval(() => setQuote((q) => (q + 1) % DAY.testimonials.length), 6500);
    return () => window.clearInterval(id);
  }, [paused, animated]);

  const t = DAY.testimonials[quote];

  return (
    <>
      <section ref={section} data-header="light" className="overflow-hidden bg-white" aria-labelledby="journee-titre">
        <div className={`flex flex-col ${horizontal ? 'h-[100svh] justify-center pt-20' : 'py-24'}`}>
          <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-6 lg:px-10">
            <div>
              <h2 id="journee-titre" className="type-elegant text-5xl sm:text-7xl">
                {tr(DAY.title, locale)}
              </h2>
              <p className="mt-3 text-black/60">{tr(DAY.intro, locale)}</p>
            </div>
            <p className="type-impact text-4xl tabular-nums sm:text-6xl" aria-hidden="true">
              {String(current + 1).padStart(2, '0')}
              <span className="text-black/25">/{String(total).padStart(2, '0')}</span>
            </p>
          </div>

          <ol
            ref={track}
            className={`mt-10 flex gap-5 px-6 lg:px-10 ${horizontal ? 'w-max' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto pb-4'}`}
            onScroll={
              horizontal
                ? undefined
                : (e) => {
                    const el = e.currentTarget;
                    const first = el.firstElementChild as HTMLElement | null;
                    const w = (first?.offsetWidth ?? 1) + 20;
                    setCurrent(Math.min(total - 1, Math.round(el.scrollLeft / w)));
                  }
            }
          >
            {DAY.slides.map((s) => (
              <li key={s.time} className="relative w-[78vw] shrink-0 snap-start overflow-hidden rounded-[28px] sm:w-[46vw] lg:w-[34vw]">
                <img src={COIC_IMAGES[s.image]} alt={tr(s.title, locale)} loading="lazy" className="aspect-[3/4] w-full object-cover sm:aspect-[4/5]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="type-impact text-5xl text-[#F77F00]">{s.time}</p>
                  <h3 className="mt-2 text-xl font-semibold">{tr(s.title, locale)}</h3>
                  <p className="mt-1 text-sm text-white/80">{tr(s.caption, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Témoignages */}
      <section
        data-header="light"
        className="bg-white pb-28 pt-8"
        aria-labelledby="temoignages-titre"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <h2 id="temoignages-titre" className="type-label text-[#A85200]">
            {tr(DAY.testimonialsTitle, locale)}
          </h2>
          <figure key={t.id} className="mt-8 grid gap-8 animate-[fadeIn_.6s_ease] lg:grid-cols-12" aria-live="polite">
            <Quote className="h-10 w-10 text-[#009E60] lg:col-span-1" aria-hidden="true" />
            <blockquote className="type-elegant text-3xl leading-tight sm:text-5xl lg:col-span-9">
              « {tr(t.quote, locale)} »
            </blockquote>
            <figcaption className="lg:col-span-2 lg:self-end">
              <p className="font-semibold">{tr(t.author, locale)}</p>
              <p className="text-sm text-black/60">{tr(t.role, locale)}</p>
              {t.sample && (
                <p className="mt-2 inline-block rounded-full border border-dashed border-black/30 px-2 py-0.5 text-[10px] text-black/50">
                  {tr(DAY.sampleBadge, locale)}
                </p>
              )}
            </figcaption>
          </figure>
          <div className="mt-10 flex gap-2">
            {DAY.testimonials.map((tm, i) => (
              <button
                key={tm.id}
                type="button"
                onClick={() => setQuote(i)}
                aria-label={`${i + 1} / ${DAY.testimonials.length}`}
                aria-pressed={i === quote}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${i === quote ? 'w-10 bg-[#0A0A0A]' : 'w-5 bg-black/15'}`}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
