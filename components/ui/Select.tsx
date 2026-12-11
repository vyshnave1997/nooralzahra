'use client';

import { useEffect, useId, useRef, useState } from 'react';

export type SelectOption = { value: string; label: string; hint?: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Shown when no option matches `value`. */
  placeholder?: string;
  /** Id for the trigger button, so a <label htmlFor> can point at it. */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * Custom dropdown (listbox pattern). Replaces the browser's <select> so it can match the site.
 * Keyboard: arrows / Home / End move, Enter or Space picks, Escape closes, typing jumps to a match.
 */
export default function Select({ value, onChange, options, placeholder = '', id, className = '', disabled, ...aria }: Props) {
  const auto = useId();
  const listId = `${auto}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });

  const selectedIdx = options.findIndex((o) => o.value === value);
  const selected = options[selectedIdx];

  const show = () => {
    if (disabled) return;
    const r = btnRef.current?.getBoundingClientRect();
    // Open upwards when there isn't room below.
    setUp(!!r && window.innerHeight - r.bottom < 240 && r.top > window.innerHeight - r.bottom);
    setActive(selectedIdx >= 0 ? selectedIdx : 0);
    setOpen(true);
  };
  const hide = (focusButton = true) => {
    setOpen(false);
    if (focusButton) btnRef.current?.focus();
  };
  const pick = (i: number) => {
    const o = options[i];
    if (o) onChange(o.value);
    hide();
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    listRef.current?.focus();
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((a) => Math.min(last, a + 1)); return;
      case 'ArrowUp': e.preventDefault(); setActive((a) => Math.max(0, a - 1)); return;
      case 'Home': e.preventDefault(); setActive(0); return;
      case 'End': e.preventDefault(); setActive(last); return;
      case 'Enter':
      case ' ': e.preventDefault(); pick(active); return;
      case 'Escape': e.preventDefault(); e.stopPropagation(); hide(); return;
      case 'Tab': setOpen(false); return;
      default:
        if (e.key.length === 1) {
          const t = e.timeStamp;
          typed.current = { text: (t - typed.current.at > 700 ? '' : typed.current.text) + e.key.toLowerCase(), at: t };
          const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
          if (i >= 0) setActive(i);
        }
    }
  };

  const onButtonKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      show();
    }
  };

  return (
    <div ref={rootRef} className={`nz-select${open ? ' is-open' : ''}${up ? ' is-up' : ''}${disabled ? ' is-disabled' : ''} ${className}`}>
      <button
        ref={btnRef}
        id={id}
        type="button"
        className="nz-select-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onButtonKey}
        {...aria}
      >
        <span className={`nz-select-value${selected ? '' : ' is-placeholder'}`}>{selected ? selected.label : placeholder}</span>
        <svg className="nz-select-caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          className="nz-select-list"
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKey}
          {...(aria['aria-label'] ? { 'aria-label': aria['aria-label'] } : {})}
          {...(aria['aria-labelledby'] ? { 'aria-labelledby': aria['aria-labelledby'] } : {})}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              data-i={i}
              role="option"
              aria-selected={o.value === value}
              className={`nz-select-option${i === active ? ' is-active' : ''}${o.value === value ? ' is-selected' : ''}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span>
                {o.label}
                {o.hint && <small>{o.hint}</small>}
              </span>
              {o.value === value && (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
