import type { CampaignMetrics, Locale } from '../types/cms';
import type { Bilingual, MetricToken } from '../types/home';

export function tr(text: Bilingual, locale: Locale): string {
  return text[locale];
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-US').format(value);
}

/** Valeur d'affichage d'un indicateur du CMS. */
export function metricValue(token: MetricToken, metrics: CampaignMetrics, locale: Locale): string {
  switch (token) {
    case 'producers':
      return formatNumber(metrics.producersCount, locale);
    case 'plants':
      return String(metrics.ginningPlants).padStart(2, '0');
    case 'tons':
      return formatNumber(metrics.seedCottonTons, locale);
    case 'tracks':
      return formatNumber(metrics.ruralTracksKm, locale);
    case 'yield':
      return formatNumber(metrics.yieldKgPerHa, locale);
    case 'outturn':
      return metrics.ginningOutturn;
    case 'export':
      return metrics.fiberExportShare;
    case 'uniwax':
      return metrics.uniwaxOwnership;
    case 'season':
      return metrics.season;
  }
}

/** Valeur numérique brute (pour les compteurs animés). */
export function metricNumber(token: MetricToken, metrics: CampaignMetrics): number | null {
  switch (token) {
    case 'producers':
      return metrics.producersCount;
    case 'plants':
      return metrics.ginningPlants;
    case 'tons':
      return metrics.seedCottonTons;
    case 'tracks':
      return metrics.ruralTracksKm;
    case 'yield':
      return metrics.yieldKgPerHa;
    default:
      return null;
  }
}

const TOKEN_RE = /\{(producers|plants|tons|tracks|yield|outturn|export|uniwax|season)\}/g;

/** Traduit un texte bilingue et remplace les jetons {producers}… par les chiffres du CMS. */
export function fill(text: Bilingual, locale: Locale, metrics: CampaignMetrics): string {
  return text[locale].replace(TOKEN_RE, (_m, token: MetricToken) => metricValue(token, metrics, locale));
}

export function formatDate(iso: string, locale: Locale): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}
