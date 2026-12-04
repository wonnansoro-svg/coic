import { ReactNode } from 'react';
import { Locale } from '../types/cms';
import { PageKey } from '../lib/routes';
import { useLenis } from '../hooks/useLenis';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { Preloader } from './layout/Preloader';
import { Cursor } from './layout/Cursor';
import { SiteHeader } from './layout/SiteHeader';
import { SiteFooter } from './layout/SiteFooter';

interface LayoutShellProps {
  locale: Locale;
  currentPage: PageKey;
  onNavigate: (path: string) => void;
  onSwitchLocale: (target: Locale) => void;
  onPartner: () => void;
  children: ReactNode;
}

export function LayoutShell({ locale, currentPage, onNavigate, onSwitchLocale, onPartner, children }: LayoutShellProps) {
  const reduced = useReducedMotion();
  useLenis(!reduced);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <Preloader locale={locale} />
      <Cursor />
      <SiteHeader
        locale={locale}
        currentPage={currentPage}
        onNavigate={onNavigate}
        onSwitchLocale={onSwitchLocale}
        onPartner={onPartner}
      />
      {/* Les pages intérieures démarrent sous l'en-tête fixe ; l'accueil passe dessous (hero plein écran). */}
      <main id="contenu" tabIndex={-1} className={`flex-1 outline-none ${currentPage === 'home' ? '' : 'pt-[68px] lg:pt-[100px]'}`}>
        {children}
      </main>
      <SiteFooter locale={locale} onNavigate={onNavigate} />
    </div>
  );
}
