export type Locale = 'en' | 'fr' | 'nl' | 'ru';

export const LOCALES: readonly Locale[] = ['en', 'fr', 'nl', 'ru'];

export interface I18nText {
  en: string;
  fr: string;
  nl: string;
  ru: string;
}

export interface Collection {
  id: string;
  slug: string;
  title_i18n: I18nText;
  description_i18n: I18nText;
  sort_order: number;
  is_visible: boolean;
  artwork_count: number;
}

export interface ArtworkMedia {
  id: string;
  role: string;
  storage_key: string;
  width: number;
  height: number;
  max_width: number;
  mime: string;
  alt_i18n: I18nText;
  sort_order: number;
}

export type ArtworkAvailability = 'available' | 'sold' | 'on_request' | 'not_for_sale';

export interface Artwork {
  id: string;
  slug: string;
  reference_code: string;
  collection_id: string | null;
  collection_slug: string | null;
  title_i18n: I18nText;
  story_i18n: I18nText;
  medium_i18n: I18nText;
  city: string | null;
  year: number | null;
  width_cm: number | null;
  height_cm: number | null;
  area_m2: number | null;
  surface: string | null;
  for_sale: boolean;
  availability: ArtworkAvailability;
  price_label: string | null;
  featured_hero: boolean;
  sort_order: number;
  published: boolean;
  media: ArtworkMedia[];
}

export interface Slide {
  id: string;
  artwork_id: string | null;
  artwork_slug: string | null;
  image_key: string;
  image_max_width: number;
  headline_i18n: I18nText;
  subtitle_i18n: I18nText;
  caption_i18n: I18nText;
  cta_route: string;
  sort_order: number;
  active: boolean;
}

export interface PublisherSettings {
  name: string;
  alternateName?: string;
  url: string;
  locality: string;
  kvk?: string;
  vatId?: string;
  serviceAreas?: string[];
}

export interface PublicSettings {
  publisher?: PublisherSettings;
  artist_cities?: string[];
  wall?: { enabled: boolean; url: string };
  mailConfigured?: boolean;
  preferredLocale?: Locale;
}

export function pickI18n(text: I18nText | undefined, locale: Locale): string {
  if (!text) return '';
  return (text[locale] && text[locale].trim()) ? text[locale] : text.en;
}

export function responsiveSrcSet(storageKey: string, maxWidth: number): string {
  const parts: string[] = [];
  if (maxWidth >= 480) parts.push(`${storageKey}-480.webp 480w`);
  if (maxWidth >= 1080) parts.push(`${storageKey}-1080.webp 1080w`);
  if (maxWidth >= 1920) parts.push(`${storageKey}-full.webp 1920w`);
  return parts.join(', ');
}

export function primarySrc(storageKey: string, maxWidth: number): string {
  if (maxWidth >= 1920) return `${storageKey}-full.webp`;
  if (maxWidth >= 1080) return `${storageKey}-1080.webp`;
  return `${storageKey}-480.webp`;
}
