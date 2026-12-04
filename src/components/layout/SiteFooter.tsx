import { MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Locale } from '../../types/cms';
import { PageKey, getRoutePath } from '../../lib/routes';
import { BRAND, CONTACT, FOOTER } from '../../content/site';
import { tr } from '../../lib/format';
import { Logo } from '../ui/Logo';

export interface SiteFooterProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

export function SiteFooter({ locale, onNavigate }: SiteFooterProps) {
  const go = (e: MouseEvent, page: PageKey) => {
    e.preventDefault();
    onNavigate(getRoutePath(page, locale));
  };
  const year = new Date().getFullYear();

  return (
    <footer data-header="dark" className="relative overflow-hidden bg-[#063F24] text-white">
      {/* Liseré drapeau */}
      <div className="grid grid-cols-3 h-1.5" aria-hidden="true">
        <span className="bg-[#F77F00]" />
        <span className="bg-white" />
        <span className="bg-[#009E60]" />
      </div>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 pt-20 pb-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo alt="COIC SA" className="h-16 w-24" />
            <p className="type-elegant mt-8 text-4xl sm:text-5xl lg:text-6xl">{tr(FOOTER.phrase, locale)}</p>
            <p className="mt-6 max-w-sm text-sm text-white/70">{tr(BRAND.fullName, locale)} — {tr(BRAND.motto, locale)}</p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10">
            {FOOTER.columns.map((col) => (
              <div key={col.title.fr}>
                <p className="type-label text-white/50">{tr(col.title, locale)}</p>
                <ul className="mt-5 space-y-3 text-sm">
                  {col.links.map((link) => (
                    <li key={link.label.fr}>
                      <a
                        href={getRoutePath(link.page, locale)}
                        onClick={(e) => go(e, link.page)}
                        className="text-white/85 hover:text-[#F77F00] transition-colors"
                      >
                        {tr(link.label, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3 grid gap-6 sm:grid-cols-2 border-t border-white/15 pt-8 text-sm">
              {CONTACT.offices.map((office) => (
                <div key={office.phone}>
                  <p className="font-semibold">{tr(office.label, locale)}</p>
                  <p className="mt-1 text-white/65">{tr(office.address, locale)}</p>
                  <a href={`tel:${office.phone.replace(/\s/g, '')}`} className="mt-1 inline-block text-white/85 tabular-nums hover:text-[#F77F00]">
                    {office.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <span>{tr(FOOTER.copyright, locale).replace('{year}', String(year))}</span>
          <div className="flex flex-wrap items-center gap-5">
            {FOOTER.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                {s.label}
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
            <a href={getRoutePath('contact', locale)} onClick={(e) => go(e, 'contact')} className="hover:text-white">
              {tr(FOOTER.legal, locale)}
            </a>
            <a href="/sitemap.xml" className="hover:text-white">
              sitemap.xml
            </a>
          </div>
        </div>
      </div>

      {/* Sigle géant coupé en bas */}
      <p
        aria-hidden="true"
        className="type-impact pointer-events-none select-none whitespace-nowrap text-center text-[34vw] leading-[0.75] text-white/[0.07] translate-y-[22%]"
      >
        {BRAND.name}
      </p>
    </footer>
  );
}
