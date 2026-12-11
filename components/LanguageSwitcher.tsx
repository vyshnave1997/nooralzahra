'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { LANGUAGES, type Lang } from '@/lib/i18n';
import { useI18n } from './LanguageProvider';

function GlobeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}

/** Dropdown language picker used in the header. */
export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = LANGUAGES.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (code: Lang) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <div className="nz-lang" ref={ref}>
      <button
        type="button"
        className="nz-lang-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t.nav.language}: ${current.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <GlobeIcon />
        <span className={compact ? 'nz-lang-short' : ''}>{compact ? current.short : current.name}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="nz-lang-caret">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <ul className="nz-lang-list" role="listbox" id={listId} aria-label={t.nav.language}>
          {LANGUAGES.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button type="button" lang={l.code} dir={l.dir} onClick={() => choose(l.code)}>
                <span>{l.name}</span>
                {l.code === lang && (
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Inline row of language chips (hero, mobile drawer). */
export function LanguageChips({ label }: { label?: string }) {
  const { lang, setLang } = useI18n();
  return (
    <div className="nz-chips" role="group" aria-label={label}>
      {label && <span className="nz-chips-label">{label}</span>}
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          dir={l.dir}
          className={`nz-chip${l.code === lang ? ' is-active' : ''}`}
          aria-pressed={l.code === lang}
          onClick={() => setLang(l.code)}
        >
          {l.name}
        </button>
      ))}
    </div>
  );
}
