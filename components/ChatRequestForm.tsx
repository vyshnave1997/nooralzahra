'use client';

import { useId, useState } from 'react';
import Select from './ui/Select';
import { DateField, ServiceField, TimeField, useDubaiNow, useWhen } from './ChatFields';
import { clinicsData } from '@/data/clinics';
import type { ChatProfile } from '@/lib/chat';
import type { Dict, Lang } from '@/lib/i18n';

export type ChatRequest = ChatProfile & { service: string; date: string; time: string; message: string };
type Errors = Partial<Record<'name' | 'phone' | 'email' | 'clinic' | 'service' | 'date' | 'time', string>>;

export const validName = (v: string) => v.trim().length >= 2;
export const validPhone = (v: string) => v.replace(/[^\d]/g, '').length >= 7;
export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Branch dropdown. The value is the clinic's English area name, which is also how staff accounts store their branch. */
export function BranchField({ lang, t, value, onChange, error }: { lang: Lang; t: Dict; value: string; onChange: (v: string) => void; error?: string }) {
  const id = useId();
  return (
    <div className="nz-chat-field">
      <span id={id}>{t.chat.reqBranch} *</span>
      <Select
        value={value}
        onChange={onChange}
        placeholder={t.chat.reqPickBranch}
        aria-labelledby={id}
        options={clinicsData.map((c) => ({ value: c.area.en, label: c.area[lang] || c.area.en }))}
      />
      {error && <em className="nz-chat-error">{error}</em>}
    </div>
  );
}

/**
 * The full enquiry form: shown when no one from the team is online, or when nobody has answered yet.
 * Everything goes out as one `request` frame and shows up in the chat and in the CRM.
 */
export default function ChatRequestForm({
  lang, t, title, body, initial, state, onSubmit, onTouch, onKeepChatting,
}: {
  lang: Lang;
  t: Dict;
  title: string;
  body: string;
  initial: ChatProfile;
  state: 'idle' | 'sending' | 'failed' | 'slot';
  onSubmit: (r: ChatRequest) => void;
  onTouch?: () => void;
  onKeepChatting?: () => void;
}) {
  const c = t.chat;
  const now = useDubaiNow();
  const when = useWhen(now);
  const [f, setF] = useState({ ...initial, service: '', message: '' });
  const [tried, setTried] = useState(false);

  const set = (k: keyof typeof f, v: string) => {
    onTouch?.();
    setF((p) => ({ ...p, [k]: v }));
  };
  const found: Errors = {
    ...(validName(f.name) ? {} : { name: c.formNameError }),
    ...(validPhone(f.phone) ? {} : { phone: c.formPhoneError }),
    ...(validEmail(f.email) ? {} : { email: c.formEmailError }),
    ...(f.clinic ? {} : { clinic: c.reqBranchErr }),
    ...(f.service.trim() ? {} : { service: c.reqServiceErr }),
    ...(when.date ? {} : { date: c.reqDateErr }),
    ...(when.time ? {} : { time: c.reqTimeErr }),
  };
  const errors: Errors = tried ? found : {};

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(found).length) {
      const form = e.currentTarget;
      setTimeout(() => form.querySelector('.nz-chat-error')?.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
      return;
    }
    onSubmit({
      name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), clinic: f.clinic,
      service: f.service.trim(), date: when.date, time: when.time, message: f.message.trim(),
    });
  };

  const input = (k: 'name' | 'phone' | 'email') => ({
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
    'aria-invalid': !!errors[k],
    required: true,
  });

  return (
    <form className="nz-chat-profile nz-chat-start nz-chat-request" onSubmit={submit} noValidate>
      <p className="nz-chat-profile-title">{title}</p>
      <p>{body}</p>
      <label>
        <span>{c.formName} *</span>
        <input {...input('name')} autoComplete="name" maxLength={80} />
        {errors.name && <em className="nz-chat-error">{errors.name}</em>}
      </label>
      <label>
        <span>{c.formPhone} *</span>
        <input {...input('phone')} type="tel" autoComplete="tel" dir="ltr" placeholder="+971" maxLength={30} />
        {errors.phone && <em className="nz-chat-error">{errors.phone}</em>}
      </label>
      <label>
        <span>{c.reqEmail} *</span>
        <input {...input('email')} type="email" autoComplete="email" dir="ltr" maxLength={120} />
        {errors.email && <em className="nz-chat-error">{errors.email}</em>}
      </label>
      <BranchField lang={lang} t={t} value={f.clinic} onChange={(v) => set('clinic', v)} error={errors.clinic} />
      <ServiceField t={t} value={f.service} onChange={(v) => set('service', v)} error={errors.service} />
      <DateField lang={lang} t={t} value={when.date} onChange={(v) => { onTouch?.(); when.setDate(v); }} error={errors.date} now={now} />
      <TimeField lang={lang} t={t} date={when.date} value={when.time} onChange={(v) => { onTouch?.(); when.setTime(v); }} error={errors.time} now={now} />
      <label>
        <span>{c.formMessage}</span>
        <textarea value={f.message} onChange={(e) => set('message', e.target.value)} rows={2} dir="auto" maxLength={1000} />
      </label>
      {(state === 'failed' || state === 'slot') && <p className="nz-book-error" role="alert">{state === 'slot' ? c.bookError : c.reqSendErr}</p>}
      <button type="submit" className="nz-btn nz-btn-primary nz-btn-block" disabled={state === 'sending'}>{state === 'sending' ? c.reqSending : c.reqSend}</button>
      {onKeepChatting && <button type="button" className="nz-chat-keep" onClick={onKeepChatting}>{c.reqKeep}</button>}
      <p className="nz-chat-privacy">{c.formPrivacy}</p>
    </form>
  );
}
