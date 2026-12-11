'use client';

import { useMemo, useState } from 'react';
import Select from './ui/Select';
import { servicesData } from '@/data/services';
import type { Lang } from '@/lib/i18n';
import type { Dict } from '@/lib/i18n';

/**
 * Day + time picker shown under the assistant's "book" reply in the chat widget.
 * Times are clinic (Dubai) time: open 10:00, last slot 22:00, every 30 minutes.
 * The server checks the same rules (server/chat/index.mjs → cleanBooking).
 */
const DUBAI_MS = 4 * 3600_000;
const DAYS = 14;
const SLOTS = Array.from({ length: 25 }, (_, i) => {
  const mins = 10 * 60 + i * 30; // 10:00 … 22:00
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${mins % 60 ? '30' : '00'}`;
});
const LOCALE: Record<string, string> = { en: 'en-GB', ar: 'ar-AE', hi: 'hi-IN', ml: 'ml-IN', fr: 'fr-FR' };

const dubaiNow = (ms: number) => new Date(ms + DUBAI_MS).toISOString(); // "YYYY-MM-DDTHH:MM…" in Dubai

export default function ChatBookingPicker({
  lang,
  t,
  disabled,
  onSubmit,
}: {
  lang: Lang;
  t: Dict;
  disabled: boolean;
  onSubmit: (b: { date: string; time: string; service: string }) => void;
}) {
  const c = t.chat;
  const loc = LOCALE[lang] || 'en-GB';
  // Fixed when the picker opens, so the list doesn't shift while the visitor is choosing.
  const [nowIso] = useState(() => dubaiNow(Date.now()));
  const today = nowIso.slice(0, 10);
  const nowTime = nowIso.slice(11, 16);

  const days = useMemo(() => {
    const start = Date.parse(`${today}T00:00:00Z`);
    return Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(start + i * 86400_000);
      const iso = d.toISOString().slice(0, 10);
      const top = i === 0 ? c.bookToday : i === 1 ? c.bookTomorrow : d.toLocaleDateString(loc, { weekday: 'short', timeZone: 'UTC' });
      const bottom = d.toLocaleDateString(loc, { day: 'numeric', month: 'short', timeZone: 'UTC' });
      return { iso, top, bottom };
    });
  }, [today, loc, c.bookToday, c.bookTomorrow]);

  const freeToday = SLOTS.some((s) => s > nowTime);
  const [date, setDate] = useState(freeToday ? today : days[1].iso);
  const [time, setTime] = useState('');
  const [service, setService] = useState('');

  const slots = date === today ? SLOTS.filter((s) => s > nowTime) : SLOTS;
  const groups = [
    { label: c.bookMorning, list: slots.filter((s) => s < '12:00') },
    { label: c.bookAfternoon, list: slots.filter((s) => s >= '12:00' && s < '17:00') },
    { label: c.bookEvening, list: slots.filter((s) => s >= '17:00') },
  ].filter((g) => g.list.length);

  const timeLabel = (s: string) =>
    new Date(`2000-01-01T${s}:00Z`).toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit', hour12: lang !== 'fr', timeZone: 'UTC' });

  const serviceOptions = [
    { value: '', label: c.bookNotSure },
    ...servicesData.map((s) => {
      const label = t.serviceNames[s.slug]?.title || s.title;
      return { value: label, label };
    }),
  ];

  const pickDate = (iso: string) => {
    setDate(iso);
    setTime('');
  };

  return (
    <div className="nz-book" role="group" aria-label={c.bookSend}>
      <div className="nz-book-field">
        <span className="nz-book-label" id="nz-book-service">{c.bookService}</span>
        <Select value={service} onChange={setService} options={serviceOptions} aria-labelledby="nz-book-service" />
      </div>

      <div className="nz-book-field">
        <span className="nz-book-label">{c.bookDay}</span>
        <div className="nz-book-days" role="listbox" aria-label={c.bookDay}>
          {days.map((d) => {
            const full = d.iso === today && !freeToday;
            return (
              <button
                key={d.iso}
                type="button"
                role="option"
                aria-selected={date === d.iso}
                className={date === d.iso ? 'is-active' : ''}
                onClick={() => pickDate(d.iso)}
                disabled={full}
              >
                <span>{d.top}</span>
                <strong>{d.bottom}</strong>
              </button>
            );
          })}
        </div>
      </div>

      <div className="nz-book-field">
        <span className="nz-book-label">{c.bookTime}</span>
        {groups.length === 0 ? (
          <p className="nz-book-empty">{c.bookNoTimes}</p>
        ) : (
          groups.map((g) => (
            <div key={g.label} className="nz-book-group">
              <span className="nz-book-group-label">{g.label}</span>
              <div className="nz-book-times" role="listbox" aria-label={`${c.bookTime}: ${g.label}`}>
                {g.list.map((s) => (
                  <button key={s} type="button" role="option" aria-selected={time === s} className={time === s ? 'is-active' : ''} onClick={() => setTime(s)}>
                    {timeLabel(s)}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        className="nz-btn nz-btn-primary nz-btn-block"
        disabled={disabled || !time}
        onClick={() => onSubmit({ date, time, service })}
      >
        {time ? c.bookSend : c.bookPickTime}
      </button>
    </div>
  );
}
