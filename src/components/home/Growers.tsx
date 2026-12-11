import { HandCoins, LucideIcon, Phone, Sprout, Users } from 'lucide-react';
import { Locale } from '../../types/cms';
import { GrowerIcon } from '../../types/home';
import { AUDIO, GROWERS } from '../../content/site';
import { tr } from '../../lib/format';
import { useSpeech } from '../../hooks/useSpeech';
import { ListenButton } from '../ui/ListenButton';

export interface GrowersProps {
  locale: Locale;
}

const ICONS: Record<GrowerIcon, LucideIcon> = {
  seed: Sprout,
  advisor: Users,
  money: HandCoins,
};

/** Pour les paysans : trois promesses en gros pictogrammes, lues à voix haute, et un bouton pour appeler. */
export function Growers({ locale }: GrowersProps) {
  const voice = useSpeech(locale);
  const promises = GROWERS.promises;
  const tel = `tel:${GROWERS.phone.replace(/\s/g, '')}`;

  return (
    <section data-header="dark" aria-labelledby="paysans-titre" className="bg-[#063F24] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="paysans-titre" className="type-impact max-w-4xl text-[12vw] sm:text-7xl lg:text-8xl leading-[0.9]">
            {tr(GROWERS.title, locale)}
          </h2>
          {voice.available && (
            <ListenButton
              dark
              playing={voice.playing}
              onPlay={() => voice.speak([tr(GROWERS.intro, locale), ...promises.map((p) => tr(p.say, locale))], [-1, ...promises.map((_, i) => i)])}
              onStop={voice.stop}
              label={tr(AUDIO.listen, locale)}
              stopLabel={tr(AUDIO.stop, locale)}
            />
          )}
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {promises.map((p, i) => {
            const Icon = ICONS[p.icon];
            const active = voice.active === i;
            return (
              <li key={p.icon}>
                <button
                  type="button"
                  onClick={() => (active ? voice.stop() : voice.speak([tr(p.say, locale)], [i]))}
                  disabled={!voice.available}
                  aria-label={`${tr(p.big, locale)} — ${tr(p.word, locale)}`}
                  aria-pressed={active}
                  className={`flex h-full w-full flex-col items-start gap-6 rounded-3xl bg-white/[0.07] p-7 text-left ring-1 transition cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    active ? 'ring-4 ring-[#F77F00] bg-white/[0.12]' : 'ring-white/15 hover:bg-white/[0.12]'
                  }`}
                >
                  <span aria-hidden className="grid h-24 w-24 place-items-center rounded-full bg-[#009E60]">
                    <Icon size={52} strokeWidth={2} />
                  </span>
                  <span className="type-impact text-6xl leading-none text-[#F77F00]">{tr(p.big, locale)}</span>
                  <span className="text-2xl font-semibold leading-snug">{tr(p.word, locale)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <a
          href={tel}
          className="mt-12 inline-flex flex-wrap items-center gap-4 rounded-full bg-[#009E60] py-3 pl-3 pr-8 text-[#0A0A0A] shadow-lg transition hover:bg-[#12b673] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[#0A0A0A] text-white">
            <Phone size={26} aria-hidden />
          </span>
          <span>
            <span className="block text-lg font-semibold">{tr(GROWERS.call, locale)}</span>
            <span className="block text-2xl font-bold tabular-nums">{GROWERS.phone}</span>
          </span>
        </a>
      </div>
    </section>
  );
}
