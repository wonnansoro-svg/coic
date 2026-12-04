import { CampaignMetrics, JobOffer, Locale, NewsArticle, TenderItem } from '../types/cms';
import { useLiteMode } from '../hooks/useLiteMode';
import { HeroSequence } from './home/HeroSequence';
import { Manifesto } from './home/Manifesto';
import { IndustrialMap } from './home/IndustrialMap';
import { GinneryCutaway } from './home/GinneryCutaway';
import { ExportGlobe } from './home/ExportGlobe';
import { Offers } from './home/Offers';
import { Research } from './home/Research';
import { CampaignDay } from './home/CampaignDay';
import { NewsAgenda } from './home/NewsAgenda';
import { PartnerSection } from './home/PartnerSection';
import { ContactAccess } from './home/ContactAccess';

interface HomePageProps {
  locale: Locale;
  metrics: CampaignMetrics;
  news: NewsArticle[];
  tenders: TenderItem[];
  jobs: JobOffer[];
  onNavigate: (path: string) => void;
  onPartner: () => void;
  onSubmissionCreated: () => void;
}

/** Accueil immersif : 11 sections narratives, de la graine au textile. */
export function HomePage({ locale, metrics, news, tenders, jobs, onNavigate, onPartner, onSubmissionCreated }: HomePageProps) {
  const { allow3d, allowMotion, isMobile, slow } = useLiteMode();
  // Mouvement réduit ou connexion lente : pas de séquences lourdes.
  const animated = allowMotion && !slow;
  const use3d = allow3d && allowMotion;

  return (
    <>
      <HeroSequence locale={locale} metrics={metrics} animated={animated} isMobile={isMobile} />
      <Manifesto locale={locale} metrics={metrics} animated={animated} onNavigate={onNavigate} />
      <IndustrialMap locale={locale} metrics={metrics} use3d={use3d} animated={animated} onNavigate={onNavigate} />
      <GinneryCutaway locale={locale} use3d={use3d} animated={animated} />
      <ExportGlobe locale={locale} metrics={metrics} use3d={use3d} animated={animated} onNavigate={onNavigate} />
      <Offers locale={locale} animated={animated} onNavigate={onNavigate} onPartner={onPartner} />
      <Research locale={locale} metrics={metrics} />
      <CampaignDay locale={locale} animated={animated} isMobile={isMobile} />
      <NewsAgenda locale={locale} news={news} tenders={tenders} jobs={jobs} onNavigate={onNavigate} />
      <PartnerSection locale={locale} tenders={tenders} jobs={jobs} animated={animated} onSubmitted={onSubmissionCreated} />
      <ContactAccess locale={locale} onNavigate={onNavigate} />
    </>
  );
}
