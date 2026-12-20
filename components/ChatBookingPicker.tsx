'use client';

import { useState } from 'react';
import { DateField, ServiceField, TimeField, useDubaiNow, useWhen } from './ChatFields';
import type { Dict, Lang } from '@/lib/i18n';

/** Treatment, date and time, shown under the assistant's "book" reply in the chat widget. */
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
  const now = useDubaiNow();
  const { date, time, setDate, setTime } = useWhen(now);
  const [service, setService] = useState('');

  return (
    <div className="nz-book" role="group" aria-label={c.bookSend}>
      <ServiceField t={t} value={service} onChange={setService} notSure />
      <DateField lang={lang} t={t} value={date} onChange={setDate} now={now} />
      <TimeField lang={lang} t={t} date={date} value={time} onChange={setTime} now={now} />
      <button
        type="button"
        className="nz-btn nz-btn-primary nz-btn-block"
        disabled={disabled || !date || !time}
        onClick={() => onSubmit({ date, time, service: service.trim() })}
      >
        {c.bookSend}
      </button>
    </div>
  );
}
