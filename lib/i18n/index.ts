import en, { type Dict } from './en';
import ar from './ar';
import hi from './hi';
import ml from './ml';
import fr from './fr';

export type Lang = 'en' | 'ar' | 'hi' | 'ml' | 'fr';

export const LANGUAGES: { code: Lang; name: string; short: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', name: 'English', short: 'EN', dir: 'ltr' },
  { code: 'ar', name: 'العربية', short: 'ع', dir: 'rtl' },
  { code: 'hi', name: 'हिन्दी', short: 'हि', dir: 'ltr' },
  { code: 'ml', name: 'മലയാളം', short: 'മ', dir: 'ltr' },
  { code: 'fr', name: 'Français', short: 'FR', dir: 'ltr' },
];

export const DICTIONARIES: Record<Lang, Dict> = { en, ar, hi, ml, fr };

export const STORAGE_KEY = 'noor-lang';

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && v in DICTIONARIES;
}

export function dirOf(lang: Lang) {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export type { Dict };
