import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CampaignMetrics, Locale } from '../../types/cms';
import { AUDIO, MANIFESTO } from '../../content/site';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';
import { COIC_IMAGES } from '../../lib/images';
import { fill, tr } from '../../lib/format';
import { getRoutePath } from '../../lib/routes';
import { gsap, SplitText, useGSAP } from '../../lib/motion';

export interface ManifestoProps {
  locale: Locale;
  metrics: CampaignMetrics;
  animated: boolean;
  onNavigate: (path: string) => void;
}

/** Texte de mission révélé mot par mot au fil du scroll. */
export function Manifesto({ locale, metrics, animated, onNavigate }: ManifestoProps) {
  const section = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!animated || !text.current) return;
      const split = SplitText.create(text.current, { type: 'words' });
      gsap.fromTo(
        split.words,
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: text.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
        }
      );
      return () => split.revert();
    },
    { scope: section, dependencies: [animated, locale, metrics.producersCount], revertOnUpdate: true }
  );

  const groupPath = getRoutePath('group', locale);
  const voice = useSpeech(locale);

  return (
    <section ref={section} data-header="light" className="bg-[#F7F5F2] py-28 sm:py-40">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="type-label text-[#A85200]">{tr(MANIFESTO.kicker, locale)}</p>
        <p ref={text} className="type-elegant mt-8 text-[8.5vw] sm:text-[5.2vw] lg:text-[4.4vw] leading-[1.08] text-[#0A0A0A]">
          {fill(MANIFESTO.text, locale, metrics)}
        </p>

        {voice.available && (
          <ListenButton
            className="mt-10"
            playing={voice.playing}
            onPlay={() => voice.speak([fill(MANIFESTO.text, locale, metrics)])}
            onStop={voice.stop}
            label={tr(AUDIO.listen, locale)}
            stopLabel={tr(AUDIO.stop, locale)}
          />
        )}

        <div className="mt-16 flex flex-wrap items-center gap-5">
          <img
            src={COIC_IMAGES.chairman}
            alt={MANIFESTO.signatureName}
            loading="lazy"
            className="h-16 w-16 rounded-full object-cover grayscale"
          />
          <div>
            <p className="text-sm font-semibold">{MANIFESTO.signatureName}</p>
            <p className="text-sm text-black/60">{tr(MANIFESTO.signatureRole, locale)}</p>
          </div>
          <a
            href={groupPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(groupPath);
            }}
            className="group ml-0 sm:ml-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#007A47] underline decoration-[#009E60]/40 underline-offset-4 hover:decoration-[#009E60]"
          >
            {tr(MANIFESTO.signatureLink, locale)}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
