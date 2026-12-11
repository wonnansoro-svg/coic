import { CampaignMetrics, JobOffer, Locale, NewsArticle, TenderItem } from '../types/cms';
import { useLiteMode } from '../hooks/useLiteMode';
import { HeroSequence } from './home/HeroSequence';
import { Manifesto } from './home/Manifesto';
import { CottonPath } from './home/CottonPath';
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

/** Accueil immersif : sections narratives, simples et visuelles. */
export function HomePage({ locale, metrics, news, tenders, jobs, onNavigate, onPartner, onSubmissionCreated }: HomePageProps) {
  const { allowMotion, isMobile, slow } = useLiteMode();
  // Mouvement réduit ou connexion lente : pas de séquences lourdes.
  const animated = allowMotion && !slow;

  return (
    <>
      <HeroSequence locale={locale} metrics={metrics} animated={animated} isMobile={isMobile} />
      <Manifesto locale={locale} metrics={metrics} animated={animated} onNavigate={onNavigate} />
      <CottonPath locale={locale} animated={animated} />
      <Offers locale={locale} animated={animated} onNavigate={onNavigate} onPartner={onPartner} />
      <Research locale={locale} metrics={metrics} />
      <CampaignDay locale={locale} animated={animated} isMobile={isMobile} />
      <NewsAgenda locale={locale} news={news} tenders={tenders} jobs={jobs} onNavigate={onNavigate} />
      <PartnerSection locale={locale} tenders={tenders} jobs={jobs} animated={animated} onSubmitted={onSubmissionCreated} />
      <ContactAccess locale={locale} onNavigate={onNavigate} />
    </>
  );
}
