import en from './en.json';
import bn from './bn.json';
import hi from './hi.json';

export const LOCALES = ['en', 'bn', 'hi'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, { short: string; native: string }> = {
  en: { short: 'EN', native: 'English' },
  bn: { short: 'বাং', native: 'বাংলা' },
  hi: { short: 'हि', native: 'हिन्दी' },
};

const DICTS: Record<Locale, Record<string, string>> = { en, bn, hi };

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'bn' || value === 'hi';
}

export function t(locale: Locale, key: string): string {
  return DICTS[locale]?.[key] ?? DICTS.en[key] ?? key;
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const parts = clean.split('/').filter(Boolean);
  if (parts.length > 0 && isLocale(parts[0])) {
    parts[0] = targetLocale;
    return `/${parts.join('/')}/`.replace(/\/+$/, '/');
  }
  return `/${targetLocale}${clean}`.replace(/\/+$/, '/');
}

export function getLocaleStaticPaths() {
  return LOCALES.map((locale) => ({ params: { locale } }));
}
