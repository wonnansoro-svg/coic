import { MouseEvent, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Locale } from '../../types/cms';
import { PageKey, getRoutePath } from '../../lib/routes';
import { HEADER } from '../../content/site';
import { tr } from '../../lib/format';
import { Logo } from '../ui/Logo';
import { PillButton } from '../ui/PillButton';

export interface SiteHeaderProps {
  locale: Locale;
  currentPage: PageKey;
  onNavigate: (path: string) => void;
  onSwitchLocale: (target: Locale) => void;
  onPartner: () => void;
}

type HeaderTone = 'light' | 'dark';

/** Lit l'attribut data-header de la section qui passe sous l'en-tête. */
function detectTone(probeY: number): HeaderTone {
  const stack = document.elementsFromPoint(window.innerWidth / 2, probeY);
  for (const el of stack) {
    if (el.closest('[data-site-header]')) continue;
    const section = el.closest<HTMLElement>('[data-header]');
    if (section) return section.dataset.header === 'dark' ? 'dark' : 'light';
  }
  return 'light';
}

export function SiteHeader({ locale, currentPage, onNavigate, onSwitchLocale, onPartner }: SiteHeaderProps) {
  const [tone, setTone] = useState<HeaderTone>('light');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const update = () => {
      raf.current = 0;
      setScrolled(window.scrollY > 40);
      setTone(detectTone(36));
    };
    const onScroll = () => {
      if (!raf.current) raf.current = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf.current) window.cancelAnimationFrame(raf.current);
    };
  }, [currentPage]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const go = (e: MouseEvent, page: PageKey) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(getRoutePath(page, locale));
  };

  const dark = tone === 'dark' && !open;
  const shell = dark
    ? `${scrolled ? 'bg-black/35 backdrop-blur-md' : 'bg-transparent'} text-white border-transparent`
    : 'bg-white/85 backdrop-blur-md text-[#0A0A0A] border-[#0A0A0A]/8';
  const muted = dark ? 'text-white/55' : 'text-[#0A0A0A]/50';

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[#F77F00] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        {tr(HEADER.skip, locale)}
      </a>
      <header data-site-header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${shell}`}>
        {/* Liens secondaires discrets */}
        <div
          className={`hidden lg:block overflow-hidden transition-[max-height,opacity] duration-300 ${
            scrolled ? 'max-h-0 opacity-0' : 'max-h-8 opacity-100'
          }`}
        >
          <div className="mx-auto max-w-[1440px] px-6 lg:px-10 h-8 flex items-center justify-end gap-5 text-[11px] font-medium">
            {HEADER.secondary.map((link) => (
              <a
                key={link.page + link.label.fr}
                href={getRoutePath(link.page, locale)}
                onClick={(e) => go(e, link.page)}
                className={`${muted} hover:opacity-100 hover:text-current transition-colors`}
              >
                {tr(link.label, locale)}
              </a>
            ))}
            <span className={`h-3 w-px ${dark ? 'bg-white/25' : 'bg-black/15'}`} aria-hidden="true" />
            {(['fr', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onSwitchLocale(l)}
                aria-pressed={locale === l}
                className={`uppercase cursor-pointer ${locale === l ? 'font-bold' : muted}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 h-[68px] flex items-center justify-between gap-6">
          <a
            href={getRoutePath('home', locale)}
            onClick={(e) => go(e, 'home')}
            className="shrink-0"
            aria-label="COIC SA — accueil"
          >
            <Logo alt="COIC SA — Compagnie Ivoirienne de Coton" className="h-12 w-[4.5rem]" />
          </a>

          {/* Blocs centraux */}
          <div className="hidden xl:flex items-start gap-10">
            <nav aria-label={tr(HEADER.exploreLabel, locale)}>
              <p className={`type-label ${muted}`}>{tr(HEADER.exploreLabel, locale)}</p>
              <ul className="mt-1 flex items-center gap-4 text-[13px] font-medium">
                {HEADER.explore.map((link) => {
                  const active = currentPage === link.page;
                  return (
                    <li key={link.label.fr}>
                      <a
                        href={getRoutePath(link.page, locale)}
                        onClick={(e) => go(e, link.page)}
                        aria-current={active ? 'page' : undefined}
                        className={`relative py-0.5 after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:bg-[#F77F00] after:transition-all ${
                          active ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                        }`}
                      >
                        {tr(link.label, locale)}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div>
              <p className={`type-label ${muted}`}>{tr(HEADER.locatedLabel, locale)}</p>
              <p className="mt-1 text-[13px] font-medium">Korhogo · Abidjan</p>
            </div>
            <div>
              <p className={`type-label ${muted}`}>{tr(HEADER.contactLabel, locale)}</p>
              <a href={`tel:${HEADER.phone.replace(/\s/g, '')}`} className="mt-1 block text-[13px] font-medium tabular-nums hover:text-[#F77F00]">
                {HEADER.phone}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <PillButton variant="accent" size="sm" onClick={onPartner} className="!px-3 sm:!px-4">
              {tr(HEADER.cta, locale)}
            </PillButton>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={tr(open ? HEADER.close : HEADER.menu, locale)}
              className={`xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer ${
                dark ? 'border-white/40' : 'border-black/15'
              }`}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu plein écran (mobile / tablette) */}
      {open && (
        <div id="menu-mobile" className="fixed inset-0 z-40 bg-[#063F24] text-white pt-24 px-6 pb-8 flex flex-col overflow-y-auto">
          <nav aria-label={tr(HEADER.exploreLabel, locale)} className="flex-1">
            <p className="type-label text-white/50">{tr(HEADER.exploreLabel, locale)}</p>
            <ul className="mt-4 space-y-1">
              {HEADER.explore.map((link) => (
                <li key={link.label.fr}>
                  <a
                    href={getRoutePath(link.page, locale)}
                    onClick={(e) => go(e, link.page)}
                    className="type-impact block text-[13vw] sm:text-7xl hover:text-[#F77F00] transition-colors"
                  >
                    {tr(link.label, locale)}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
              {HEADER.secondary.map((link) => (
                <li key={link.label.fr}>
                  <a href={getRoutePath(link.page, locale)} onClick={(e) => go(e, link.page)} className="hover:text-white">
                    {tr(link.label, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
            <a href={`tel:${HEADER.phone.replace(/\s/g, '')}`} className="text-sm tabular-nums">
              {HEADER.phone}
            </a>
            <div className="flex items-center gap-3">
              {(['fr', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSwitchLocale(l);
                  }}
                  aria-pressed={locale === l}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                    locale === l ? 'bg-white text-black' : 'border border-white/30'
                  }`}
                >
                  {l}
                </button>
              ))}
              <PillButton
                variant="accent"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  onPartner();
                }}
              >
                {tr(HEADER.cta, locale)}
              </PillButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
