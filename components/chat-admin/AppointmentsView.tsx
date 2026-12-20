'use client';

import { useMemo, useState } from 'react';
import Select from '@/components/ui/Select';
import { dubaiToday } from './appointments';
import { SOURCE_LABEL, type Contact } from './CrmView';
import { branchOf, dayTitle, downloadCsv, timeLabel, type Appointment } from './shared';

/** Every appointment, grouped by day. Clicking one opens the customer, where it can be moved or cancelled. */
export default function AppointmentsView({ appointments, staff, onAccept, onOpenContact, onOpenChat, hasChat }: {
  onAccept: (c: Contact) => void;
  appointments: Appointment[];
  staff: { username: string; name: string }[];
  onOpenContact: (id: string) => void;
  onOpenChat: (id: string) => void;
  hasChat: (id: string) => boolean;
}) {
  const [when, setWhen] = useState<'upcoming' | 'today' | 'past' | 'all'>('upcoming');
  const [state, setState] = useState('');
  const [treatment, setTreatment] = useState('');
  const [query, setQuery] = useState('');
  const today = dubaiToday();

  const inTime = (a: Appointment, w: typeof when) => (w === 'all' ? true : w === 'today' ? a.date === today : w === 'past' ? a.date < today : a.date >= today);
  const treatments = useMemo(() => [...new Set(appointments.map((a) => a.contact.interest).filter(Boolean))].sort(), [appointments]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = appointments.filter((a) =>
      (when === 'all' || (when === 'today' ? a.date === today : when === 'past' ? a.date < today : a.date >= today)) &&
      (!state || a.state === state) &&
      (!treatment || a.contact.interest === treatment) &&
      (!q || [a.contact.name, a.contact.phone, a.contact.email].some((v) => v?.toLowerCase().includes(q))));
    return when === 'past' ? list.reverse() : list;
  }, [appointments, when, state, treatment, query, today]);
  const days = [...new Set(rows.map((a) => a.date))];

  const assigned = (a: Appointment) => (a.contact.owner ? staff.find((s) => s.username === a.contact.owner)?.name || a.contact.owner : '');

  const exportCsv = () => downloadCsv('appointments', ['Date', 'Time', 'Status', 'Name', 'Phone', 'Email', 'Branch', 'Treatment', 'Message', 'Assigned to', 'Came from'],
    rows.map((a) => [a.date, a.time, a.state === 'confirmed' ? 'Confirmed' : 'To confirm', a.contact.name, a.contact.phone, a.contact.email, branchOf(a.contact.clinic), a.contact.interest, a.contact.request, assigned(a), SOURCE_LABEL[a.contact.source] || a.contact.source]));

  return (
    <section className="ca-crm">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Appointments</h1>
            <p className="ca-muted">Accept new requests, or open one to move or cancel it. Times are Dubai time.</p>
          </div>
          <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={exportCsv} disabled={!rows.length}>Export {rows.length} to Excel (CSV)</button>
        </div>
        <div className="ca-tabset" role="group" aria-label="When">
          {(['upcoming', 'today', 'past', 'all'] as const).map((w) => (
            <button key={w} type="button" aria-pressed={when === w} className={when === w ? 'is-active' : ''} onClick={() => setWhen(w)}>
              <strong>{appointments.filter((a) => inTime(a, w)).length}</strong><span>{w[0].toUpperCase() + w.slice(1)}</span>
            </button>
          ))}
        </div>
        <div className="ca-filterbar">
          <div className="ca-search"><input type="search" placeholder="Search name, phone or email" aria-label="Search appointments" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          <Select value={state} onChange={setState} aria-label="Status" options={[{ value: '', label: 'Any status' }, { value: 'requested', label: 'To confirm' }, { value: 'confirmed', label: 'Confirmed' }]} />
          <Select value={treatment} onChange={setTreatment} aria-label="Treatment" options={[{ value: '', label: 'Any treatment' }, ...treatments.map((t) => ({ value: t, label: t }))]} />
        </div>

        {rows.length === 0 && <p className="ca-panel ca-panel-empty">{appointments.length ? 'No appointments match these filters.' : 'No appointments yet. Requests from the website chat and booking form appear here.'}</p>}
        {days.map((d) => (
          <div key={d} className="ca-day-group">
            <h2>{dayTitle(d)}</h2>
            <ul className="ca-appts">
              {rows.filter((a) => a.date === d).map((a) => (
                <li key={a.contact.id} className="ca-panel">
                  <div className="ca-appts-top">
                    <strong className="ca-appts-time">{timeLabel(a.time)}</strong>
                    <button type="button" className="ca-appts-name" dir="auto" onClick={() => onOpenContact(a.contact.id)}>{a.contact.name || a.contact.phone || a.contact.email}</button>
                    <span className={`ca-tag ${a.state === 'confirmed' ? 'ca-tag-ok' : 'ca-tag-book'}`}>{a.state === 'confirmed' ? 'Confirmed' : 'To confirm'}</span>
                  </div>
                  <dl className="ca-appts-info">
                    <div><dt>Treatment</dt><dd dir="auto">{a.contact.interest || 'Not chosen'}</dd></div>
                    <div><dt>Branch</dt><dd>{branchOf(a.contact.clinic) || 'No branch yet'}</dd></div>
                    <div><dt>Phone</dt><dd>{a.contact.phone ? <a href={`tel:${a.contact.phone}`} dir="ltr">{a.contact.phone}</a> : 'Not given'}</dd></div>
                    <div><dt>Email</dt><dd>{a.contact.email ? <a href={`mailto:${a.contact.email}`}>{a.contact.email}</a> : 'Not given'}</dd></div>
                    <div><dt>Assigned to</dt><dd>{assigned(a) || 'Nobody yet'}</dd></div>
                    <div><dt>Came from</dt><dd>{SOURCE_LABEL[a.contact.source] || a.contact.source}</dd></div>
                    {a.contact.request && <div className="is-wide"><dt>Message</dt><dd dir="auto">{a.contact.request}</dd></div>}
                  </dl>
                  <div className="ca-row">
                    {a.state === 'requested' && a.date >= today && <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => onAccept(a.contact)}>Accept</button>}
                    <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => onOpenContact(a.contact.id)}>{a.state === 'confirmed' ? 'Change or cancel' : 'Change or decline'}</button>
                    {a.contact.conversationId && hasChat(a.contact.conversationId) && (
                      <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => onOpenChat(a.contact.conversationId!)}>Open chat</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
