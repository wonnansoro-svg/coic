import type { Locale } from './cms';
import type { ImageKey } from '../lib/images';
import type { PageKey } from '../lib/routes';

/** Texte bilingue : chaque chaîne existe en FR et en EN. */
export type Bilingual = Record<Locale, string>;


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

export type CottonIcon = 'field' | 'truck' | 'factory' | 'bale' | 'cloth';

export interface CottonStep {
  icon: CottonIcon;
  image: PhotoKey;
  /** Un ou deux mots, affichés en très grand. */
  word: Bilingual;
  /** Phrase courte lue à voix haute. */
  say: Bilingual;
}

export type PictoIcon = 'fibre' | 'seed' | 'help' | 'cloth';

/** Tuile illustrée : photo, icône, un mot, une phrase lue à voix haute. */
export interface PictoItem {
  icon: PictoIcon;
  image: PhotoKey;
  word: Bilingual;
  say: Bilingual;
}

export type GrowerIcon = 'seed' | 'advisor' | 'money';

export interface GrowerPromise {
  icon: GrowerIcon;
  /** Chiffre ou mot affiché en très grand. */
  big: Bilingual;
  word: Bilingual;
  say: Bilingual;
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
  city: string;
  label: Bilingual;
  address: Bilingual;
  phone: string;
}

export interface SocialLink {
  label: string;
  url: string;
}
