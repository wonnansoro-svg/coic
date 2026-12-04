import type { Locale } from './cms';
import type { ImageKey } from '../lib/images';
import type { PageKey } from '../lib/routes';

/** Texte bilingue : chaque chaîne existe en FR et en EN. */
export type Bilingual = Record<Locale, string>;

export type Vec3 = [number, number, number];

export type PhotoKey = Exclude<ImageKey, 'none'>;

/**
 * Les textes peuvent contenir des jetons remplacés par les indicateurs du CMS :
 * {producers} {plants} {tons} {tracks} {yield} {outturn} {export} {uniwax} {season}
 */
export type MetricToken =
  | 'producers'
  | 'plants'
  | 'tons'
  | 'tracks'
  | 'yield'
  | 'outturn'
  | 'export'
  | 'uniwax'
  | 'season';

export interface NavLink {
  label: Bilingual;
  page: PageKey;
}

export interface HeroScene {
  image: PhotoKey;
  /** Position dans la séquence (0 → 1). */
  start: number;
  end: number;
  /** Point de zoom de la caméra (0 → 1 sur l'image). */
  focusX: number;
  focusY: number;
}

export interface HeroCaption {
  start: number;
  end: number;
  style: 'impact' | 'elegant';
  align: 'left' | 'right';
  lines: Bilingual[];
}

export interface HeroCounter {
  token: MetricToken;
  label: Bilingual;
}

export interface Hotspot {
  id: string;
  position: Vec3;
  label: Bilingual;
  stat?: Bilingual;
}

export interface SiteZone {
  id: string;
  num: string;
  title: Bilingual;
  description: Bilingual;
  target: Vec3;
  zoom: number;
  image: PhotoKey;
  page: PageKey;
  hotspots: Hotspot[];
}

export interface GinneryStage {
  num: string;
  title: Bilingual;
  detail: Bilingual;
}

export interface ExportMarket {
  code: string;
  city: Bilingual;
  country: Bilingual;
  coords: { lat: number; lng: number };
  product: Bilingual;
  port: Bilingual;
  transit: Bilingual;
}

export type OfferCategory = 'fibre' | 'graine' | 'services' | 'textile';
export type OfferMarket = 'export' | 'local';
export type OfferClient = 'mills' | 'industry' | 'growers' | 'retail';

export interface Offer {
  id: string;
  title: Bilingual;
  category: OfferCategory;
  market: OfferMarket;
  client: OfferClient;
  spec: Bilingual;
  outlet: Bilingual;
  page: PageKey;
}

export interface OfferCard {
  id: string;
  tag: Bilingual;
  title: Bilingual;
  spec: Bilingual;
  points: Bilingual[];
  code: string;
  cta: Bilingual;
}

export interface ResearchProject {
  id: string;
  image: PhotoKey;
  domain: Bilingual;
  title: Bilingual;
  lead: Bilingual;
  stat: Bilingual;
  statLabel: Bilingual;
}

export interface DaySlide {
  time: string;
  image: PhotoKey;
  title: Bilingual;
  caption: Bilingual;
}

export interface Testimonial {
  id: string;
  quote: Bilingual;
  author: Bilingual;
  role: Bilingual;
  /** true = témoignage d'exemple, à remplacer par un vrai témoignage recueilli. */
  sample: boolean;
}

export type PartnerProfile = 'export' | 'supplier' | 'grower' | 'candidate' | 'press';

export interface PartnerProfileOption {
  id: PartnerProfile;
  label: Bilingual;
  hint: Bilingual;
}

export interface SiteMapPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  role: Bilingual;
}

export interface OfficeContact {
  label: Bilingual;
  address: Bilingual;
  phone: string;
}

export interface SocialLink {
  label: string;
  url: string;
}
