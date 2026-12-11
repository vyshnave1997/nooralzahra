'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DICTIONARIES, STORAGE_KEY, dirOf, isLang, type Dict, type Lang } from '@/lib/i18n';

type Ctx = { lang: Lang; dir: 'ltr' | 'rtl'; t: Dict; setLang: (l: Lang) => void };

const LanguageContext = createContext<Ctx>({
  lang: 'en',
  dir: 'ltr',
  t: DICTIONARIES.en,
  setLang: () => {},
});

function readInitial(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (isLang(fromUrl)) return fromUrl;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    /* storage can be blocked */
  }
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return isLang(nav) ? nav : 'en';
}

/** Applies lang/dir to <html> and swaps Bootstrap for its RTL build. */
function applyToDocument(lang: Lang) {
  const html = document.documentElement;
  const dir = dirOf(lang);
  html.lang = lang;
  html.dir = dir;
  const bs = document.getElementById('bootstrap') as HTMLLinkElement | null;
  if (bs) {
    const want = dir === 'rtl' ? '/css/bootstrap.rtl.min.css' : '/css/bootstrap.min.css';
    if (!bs.href.endsWith(want)) bs.href = want;
  }
}

export default function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    const initial = readInitial();
    setLangState(initial);
    applyToDocument(initial);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    applyToDocument(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent('noor:lang', { detail: l }));
  }, []);

  const value = useMemo<Ctx>(() => ({ lang, dir: dirOf(lang), t: DICTIONARIES[lang], setLang }), [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}

/** Inline script for <head>: sets lang/dir before first paint to avoid a layout flip. */
export const languageBootScript = `(function(){var l='en';try{var k='${STORAGE_KEY}',ok={en:1,ar:1,hi:1,ml:1,fr:1};var q=new URLSearchParams(location.search).get('lang');l=ok[q]?q:localStorage.getItem(k);if(!ok[l]){var n=(navigator.language||'en').slice(0,2).toLowerCase();l=ok[n]?n:'en';}}catch(e){l='en';}var h=document.documentElement;h.lang=l;h.dir=l==='ar'?'rtl':'ltr';var b=document.createElement('link');b.id='bootstrap';b.rel='stylesheet';b.href=l==='ar'?'/css/bootstrap.rtl.min.css':'/css/bootstrap.min.css';var s=document.currentScript;s.parentNode.insertBefore(b,s);})();`;
