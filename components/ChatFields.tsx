'use client';

import { useId, useMemo, useState } from 'react';
import Select from './ui/Select';
import { servicesData } from '@/data/services';
import type { Dict, Lang } from '@/lib/i18n';

/**
 * Treatment, date and time fields shared by the two forms in the chat: ChatBookingPicker and ChatRequestForm.
 * Times are clinic (Dubai) time: open 10:00, last slot 22:00, every 30 minutes, up to 60 days ahead.
 * The server checks the same rules (server/chat/index.mjs → cleanBooking).
 */
const DUBAI_MS = 4 * 3600_000;
const DAY = 86400_000;
const BOOK_DAYS = 60;
const SLOTS = Array.from({ length: 25 }, (_, i) => {
  const mins = 10 * 60 + i * 30; // 10:00 … 22:00
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${mins % 60 ? '30' : '00'}`;
});
const LOCALE: Record<string, string> = { en: 'en-GB', ar: 'ar-AE', hi: 'hi-IN', ml: 'ml-IN', fr: 'fr-FR' };
const locale = (lang: Lang) => LOCALE[lang] || 'en-GB';

const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Now in Dubai, fixed when the form opens so nothing shifts while the visitor is choosing. */
export function useDubaiNow() {
  const [iso] = useState(() => new Date(Date.now() + DUBAI_MS).toISOString());
  return { today: iso.slice(0, 10), time: iso.slice(11, 16) };
}
export type DubaiNow = ReturnType<typeof useDubaiNow>;

const slotsFor = (date: string, now: DubaiNow) => (date === now.today ? SLOTS.filter((s) => s > now.time) : SLOTS);

type Base = { lang: Lang; t: Dict; error?: string };

// ---------------------------------------------------------------- treatment
const OTHER = '__other';

/** Dropdown of treatments. "Others" opens a text field; `value` is then whatever the visitor types. */
export function ServiceField({ t, value, onChange, error, notSure }: Omit<Base, 'lang'> & { value: string; onChange: (v: string) => void; notSure?: boolean }) {
  const c = t.chat;
  const id = useId();
  const [other, setOther] = useState(false);
  const options = [
    ...(notSure ? [{ value: '', label: c.bookNotSure }] : []),
    ...servicesData.map((s) => {
      const label = t.serviceNames[s.slug]?.title || s.title;
      return { value: label, label };
    }),
    { value: OTHER, label: c.reqOther },
  ];
  return (
    <div className="nz-book-field">
      <span className="nz-book-label" id={id}>{c.bookService}{notSure ? '' : ' *'}</span>
      <Select
        value={other ? OTHER : value}
        placeholder={c.reqPickService}
        options={options}
        onChange={(v) => {
          setOther(v === OTHER);
          onChange(v === OTHER ? '' : v);
        }}
        aria-labelledby={id}
      />
      {other && (
        <input
          className="nz-book-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={c.reqOtherLabel}
          aria-label={c.reqOtherLabel}
          maxLength={80}
          dir="auto"
          autoFocus
        />
      )}
      {error && <em className="nz-chat-error">{other ? c.reqOtherErr : error}</em>}
    </div>
  );
}

const Chevron = ({ back }: { back?: boolean }) => (
  <svg className="nz-cal-chev" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d={back ? 'M15 5 8 12l7 7' : 'm9 5 7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------------------------------------------------------------- date
export function DateField({ lang, t, value, onChange, error, now }: Base & { value: string; onChange: (v: string) => void; now: DubaiNow }) {
  const c = t.chat;
  const loc = locale(lang);
  const id = useId();
  const [open, setOpen] = useState(false);
  const first = slotsFor(now.today, now).length ? now.today : isoOf(utc(now.today) + DAY);
  const last = isoOf(utc(now.today) + BOOK_DAYS * DAY);
  const [month, setMonth] = useState((value || first).slice(0, 7)); // "YYYY-MM"

  const { cells, weekdays, title } = useMemo(() => {
    const start = utc(`${month}-01`);
    const d = new Date(start);
    const count = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    const lead = (d.getUTCDay() + 6) % 7; // weeks start on Monday
    const fmt = new Intl.DateTimeFormat(loc, { weekday: 'short', timeZone: 'UTC' });
    return {
      cells: [...Array<string>(lead).fill(''), ...Array.from({ length: count }, (_, i) => isoOf(start + i * DAY))],
      weekdays: Array.from({ length: 7 }, (_, i) => fmt.format(Date.UTC(2024, 0, 1 + i))), // 1 Jan 2024 was a Monday
      title: d.toLocaleDateString(loc, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    };
  }, [month, loc]);

  const move = (by: number) => {
    const d = new Date(utc(`${month}-01`));
    d.setUTCMonth(d.getUTCMonth() + by);
    setMonth(d.toISOString().slice(0, 7));
  };
  const long = (iso: string) => new Date(utc(iso)).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <div className="nz-book-field">
      <span className="nz-book-label" id={id}>{c.reqDate} *</span>
      <button type="button" className={`nz-pick${value ? '' : ' is-empty'}${open ? ' is-open' : ''}`} aria-expanded={open} aria-labelledby={`${id} ${id}-v`} onClick={() => setOpen((o) => !o)}>
        <span id={`${id}-v`}>{value ? long(value) : c.reqPickDate}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div className="nz-cal">
          <div className="nz-cal-head">
            <button type="button" onClick={() => move(-1)} disabled={month <= first.slice(0, 7)} aria-label={c.reqPrev}><Chevron back /></button>
            <strong aria-live="polite">{title}</strong>
            <button type="button" onClick={() => move(1)} disabled={month >= last.slice(0, 7)} aria-label={c.reqNext}><Chevron /></button>
          </div>
          <div className="nz-cal-grid">
            {weekdays.map((w, i) => <span key={`w${i}`} className="nz-cal-wd">{w}</span>)}
            {cells.map((iso, i) => iso ? (
              <button
                key={iso}
                type="button"
                className={`${value === iso ? 'is-active' : ''}${iso === now.today ? ' is-today' : ''}`}
                aria-pressed={value === iso}
                aria-label={long(iso)}
                disabled={iso < first || iso > last}
                onClick={() => {
                  onChange(iso);
                  setOpen(false);
                }}
              >
                {Number(iso.slice(8)).toLocaleString(loc)}
              </button>
            ) : <span key={`e${i}`} />)}
          </div>
        </div>
      )}
      {error && !value && <em className="nz-chat-error">{error}</em>}
    </div>
  );
}

// ---------------------------------------------------------------- time
export function TimeField({ lang, t, date, value, onChange, error, now }: Base & { date: string; value: string; onChange: (v: string) => void; now: DubaiNow }) {
  const c = t.chat;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [part, setPart] = useState('');
  const slots = slotsFor(date, now);
  const groups = [
    { key: 'am', label: c.bookMorning, list: slots.filter((s) => s < '12:00') },
    { key: 'pm', label: c.bookAfternoon, list: slots.filter((s) => s >= '12:00' && s < '17:00') },
    { key: 'ev', label: c.bookEvening, list: slots.filter((s) => s >= '17:00') },
  ];
  const free = groups.filter((g) => g.list.length);
  const active = free.find((g) => g.key === part) || free.find((g) => g.list.includes(value)) || free[0];
  const label = (s: string) =>
    new Date(`2000-01-01T${s}:00Z`).toLocaleTimeString(locale(lang), { hour: 'numeric', minute: '2-digit', hour12: lang !== 'fr', timeZone: 'UTC' });

  return (
    <div className="nz-book-field">
      <span className="nz-book-label" id={id}>{c.bookTime} *</span>
      <button type="button" className={`nz-pick${value ? '' : ' is-empty'}${open ? ' is-open' : ''}`} aria-expanded={open} aria-labelledby={`${id} ${id}-v`} onClick={() => setOpen((o) => !o)}>
        <span id={`${id}-v`}>{value ? label(value) : c.bookPickTime}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (active ? (
        <div className="nz-cal">
          <div className="nz-time-tabs">
            {groups.map((g) => (
              <button key={g.key} type="button" aria-pressed={g.key === active.key} className={g.key === active.key ? 'is-active' : ''} disabled={!g.list.length} onClick={() => setPart(g.key)}>{g.label}</button>
            ))}
          </div>
          <div className="nz-book-times">
            {active.list.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={value === s}
                className={value === s ? 'is-active' : ''}
                onClick={() => {
                  onChange(s);
                  setOpen(false);
                }}
              >
                {label(s)}
              </button>
            ))}
          </div>
        </div>
      ) : <p className="nz-book-empty">{c.bookNoTimes}</p>)}
      {error && !value && <em className="nz-chat-error">{error}</em>}
    </div>
  );
}

/** Date and time together: a new date drops a time that isn't free on that day. */
export function useWhen(now: DubaiNow) {
  const [date, setDateRaw] = useState('');
  const [time, setTime] = useState('');
  const setDate = (d: string) => {
    setDateRaw(d);
    if (time && !slotsFor(d, now).includes(time)) setTime('');
  };
  return { date, time, setDate, setTime };
}
