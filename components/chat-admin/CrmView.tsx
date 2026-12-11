'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react';
import Select from '@/components/ui/Select';
import { CHAT_URL } from '@/lib/chat';
import { servicesData } from '@/data/services';
import { clinicsData } from '@/data/clinics';
import Modal from './Modal';
import { SLOTS, slotLabel, bookingWhen, dubaiToday } from './appointments';

/** The CRM tab of the staff console: one record per patient / lead (server/chat/crm.mjs). */

export type Activity = { id: string; at: string; type: string; by: string; text: string };
export type Contact = {
  id: string;
  name: string;
  phone: string;
  email: string;
  clinic: string;
  interest: string;
  notes: string;
  tags: string[];
  status: Status;
  owner: string | null;
  followUpAt: string | null;
  appointment: { date: string; time: string } | null;
  conversationId: string | null;
  source: string;
  sources: string[];
  page?: string;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
  activity: Activity[];
};
type Status = 'new' | 'contacted' | 'booked' | 'visited' | 'lost';
type StaffLite = { username: string; name: string };

export const STATUS: { value: Status; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'booked', label: 'Booked' },
  { value: 'visited', label: 'Visited' },
  { value: 'lost', label: 'Lost' },
];
export const statusLabel = (s: string) => STATUS.find((x) => x.value === s)?.label || s;
const SOURCE_LABEL: Record<string, string> = { chat: 'Website chat', booking: 'Booking form', contact: 'Contact form', manual: 'Added by staff', phone: 'Phone call', 'walk-in': 'Walk-in' };
const ACTIVITY_LABEL: Record<string, string> = { note: 'Note', call: 'Call', whatsapp: 'WhatsApp', email: 'Email', visit: 'Visit', status: 'Status', chat: 'Chat', booking: 'Booking', contact: 'Contact form', edit: 'Update' };
const LOG_TYPES = [
  { value: 'note', label: 'Note' },
  { value: 'call', label: 'Call' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
  { value: 'visit', label: 'Clinic visit' },
];

const today = () => new Date().toISOString().slice(0, 10);
const dateShort = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '—');
const dateTime = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const initials = (name: string) =>
  name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const who = (c: Contact) => c.name || c.phone || c.email || 'Unnamed contact';
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, '')}`;

async function api<T = any>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(CHAT_URL + path, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body as T;
}

function csv(rows: Contact[], staff: StaffLite[]) {
  const head = ['Name', 'Phone', 'Email', 'Status', 'Interest', 'Clinic', 'Source', 'Owner', 'Follow-up', 'Appointment', 'Tags', 'Notes', 'Created', 'Last activity'];
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const name = (u: string | null) => staff.find((s) => s.username === u)?.name || u || '';
  const lines = rows.map((c) => [
    c.name, c.phone, c.email, statusLabel(c.status), c.interest, c.clinic, SOURCE_LABEL[c.source] || c.source, name(c.owner),
    c.followUpAt || '', c.appointment ? `${c.appointment.date} ${c.appointment.time}`.trim() : '', (c.tags || []).join('; '), c.notes,
    c.createdAt, c.lastActivityAt,
  ].map(esc).join(','));
  return '﻿' + [head.map(esc).join(','), ...lines].join('\r\n');
}

// ---------------------------------------------------------------- list
export default function CrmView({
  token, contacts, staff, me, onOpenChat, hasChat, open, setOpen,
}: {
  open: string | null;
  setOpen: (id: string | null) => void;
  token: string;
  contacts: Record<string, Contact>;
  staff: StaffLite[];
  me: { username: string; role: string };
  onOpenChat: (conversationId: string) => void;
  hasChat: (conversationId: string) => boolean;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'followup' | 'mine' | Status>('all');
  const [source, setSource] = useState('');

  const all = useMemo(() => Object.values(contacts), [contacts]);
  const [nowMs] = useState(() => Date.now());
  const t = today();
  const weekAgo = new Date(nowMs - 7 * 86400000).toISOString();
  const stats = {
    total: all.length,
    new: all.filter((c) => c.status === 'new').length,
    followup: all.filter((c) => c.followUpAt && c.followUpAt <= t && c.status !== 'lost' && c.status !== 'visited').length,
    booked: all.filter((c) => c.status === 'booked').length,
    visited: all.filter((c) => c.status === 'visited').length,
    week: all.filter((c) => c.createdAt >= weekAgo).length,
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((c) => {
        if (status === 'followup') { if (!(c.followUpAt && c.followUpAt <= t && c.status !== 'lost' && c.status !== 'visited')) return false; }
        else if (status === 'mine') { if (c.owner !== me.username) return false; }
        else if (status !== 'all' && c.status !== status) return false;
        if (source && !(c.sources || [c.source]).includes(source)) return false;
        if (!q) return true;
        return [c.name, c.phone, c.email, c.interest, c.clinic, c.notes, ...(c.tags || [])].some((v) => v && v.toLowerCase().includes(q));
      })
      .sort((a, b) => (a.lastActivityAt < b.lastActivityAt ? 1 : -1));
  }, [all, query, status, source, t, me.username]);

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([csv(rows, staff)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-contacts-${t}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filters: { key: typeof status; label: string; n: number }[] = [
    { key: 'all', label: 'All', n: stats.total },
    { key: 'followup', label: 'Follow-up due', n: stats.followup },
    { key: 'mine', label: 'Mine', n: all.filter((c) => c.owner === me.username).length },
    ...STATUS.map((s) => ({ key: s.value, label: s.label, n: all.filter((c) => c.status === s.value).length })),
  ];
  const ownerName = (u: string | null) => staff.find((s) => s.username === u)?.name || u || '—';

  return (
    <div className="ca-crm">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Contacts</h1>
            <p className="ca-muted">Everyone who chatted, booked or got in touch through the website, plus anyone you add.</p>
          </div>
          <div className="ca-row">
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={exportCsv} disabled={!rows.length}>Export CSV</button>
            <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => setOpen('new')}>+ Add contact</button>
          </div>
        </div>

        <div className="ca-stats">
          <button type="button" onClick={() => setStatus('all')}><strong>{stats.total}</strong><span>Contacts</span></button>
          <button type="button" onClick={() => setStatus('new')} className="is-new"><strong>{stats.new}</strong><span>New leads</span></button>
          <button type="button" onClick={() => setStatus('followup')} className={stats.followup ? 'is-alert' : ''}><strong>{stats.followup}</strong><span>Follow-ups due</span></button>
          <button type="button" onClick={() => setStatus('booked')}><strong>{stats.booked}</strong><span>Booked</span></button>
          <button type="button" onClick={() => setStatus('visited')}><strong>{stats.visited}</strong><span>Visited</span></button>
          <div><strong>{stats.week}</strong><span>Added this week</span></div>
        </div>

        <div className="ca-crm-tools">
          <div className="ca-search">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input type="search" placeholder="Search name, phone, email, treatment, notes" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search contacts" />
          </div>
          <div className="ca-crm-source">
            <Select
              value={source}
              onChange={setSource}
              aria-label="Filter by source"
              options={[{ value: '', label: 'All sources' }, ...Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label }))]}
            />
          </div>
        </div>
        <div className="ca-filters ca-crm-filters" role="tablist" aria-label="Filter contacts">
          {filters.map((f) => (
            <button key={f.key} type="button" role="tab" aria-selected={status === f.key} className={status === f.key ? 'is-active' : ''} onClick={() => setStatus(f.key)}>
              {f.label}<span>{f.n}</span>
            </button>
          ))}
        </div>

        <div className="ca-table-wrap">
          <table className="ca-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th className="ca-hide-md">Interest</th>
                <th className="ca-hide-md">Source</th>
                <th className="ca-hide-md">Owner</th>
                <th>Follow-up</th>
                <th className="ca-hide-sm">Last activity</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={7} className="ca-empty">{all.length ? 'No contacts match.' : 'No contacts yet. Website chats, bookings and contact forms appear here automatically.'}</td></tr>
              )}
              {rows.map((c) => {
                const due = c.followUpAt && c.followUpAt <= t && c.status !== 'lost' && c.status !== 'visited';
                return (
                  <tr key={c.id} className={open === c.id ? 'is-selected' : ''} onClick={() => setOpen(c.id)}>
                    <td>
                      <button type="button" className="ca-cell-name" onClick={(e) => { e.stopPropagation(); setOpen(c.id); }}>
                        <span className="ca-avatar ca-avatar-sm">{initials(who(c))}</span>
                        <span>
                          <strong dir="auto">{who(c)}</strong>
                          <small dir="ltr">{c.phone || c.email}</small>
                        </span>
                      </button>
                    </td>
                    <td><span className={`ca-status is-${c.status}`}>{statusLabel(c.status)}</span></td>
                    <td className="ca-hide-md">{c.interest || '—'}</td>
                    <td className="ca-hide-md">{SOURCE_LABEL[c.source] || c.source}</td>
                    <td className="ca-hide-md">{ownerName(c.owner)}</td>
                    <td className={due ? 'is-due' : ''}>{c.followUpAt ? dateShort(c.followUpAt) : '—'}</td>
                    <td className="ca-hide-sm ca-muted">{dateShort(c.lastActivityAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <ContactDrawer
          key={open}
          id={open === 'new' ? null : open}
          contact={open === 'new' ? null : contacts[open] || null}
          token={token}
          staff={staff}
          me={me}
          onClose={() => setOpen(null)}
          onCreated={(id) => setOpen(id)}
          onOpenChat={onOpenChat}
          hasChat={hasChat}
        />
      )}
    </div>
  );
}

/** Treatment choices; keeps a value that isn't in the list (e.g. typed by a patient in French). */
const treatmentOptions = (current: string) => {
  const list = [{ value: '', label: 'Not set' }, ...servicesData.map((s) => ({ value: s.title, label: s.title }))];
  return current && !list.some((o) => o.value === current) ? [...list, { value: current, label: current }] : list;
};

// ---------------------------------------------------------------- drawer
const EMPTY = { name: '', phone: '', email: '', clinic: '', interest: '', status: 'new' as Status, owner: '', followUpAt: '', tags: '', notes: '', source: 'manual' };
type Form = typeof EMPTY;
const toForm = (c: Contact | null): Form =>
  c
    ? {
        name: c.name || '', phone: c.phone || '', email: c.email || '', clinic: c.clinic || '', interest: c.interest || '',
        status: c.status, owner: c.owner || '', followUpAt: c.followUpAt || '',
        tags: (c.tags || []).join(', '), notes: c.notes || '', source: c.source,
      }
    : EMPTY;

function ContactDrawer({
  id, contact, token, staff, me, onClose, onCreated, onOpenChat, hasChat,
}: {
  id: string | null;
  contact: Contact | null;
  token: string;
  staff: StaffLite[];
  me: { username: string; role: string };
  onClose: () => void;
  onCreated: (id: string) => void;
  onOpenChat: (conversationId: string) => void;
  hasChat: (conversationId: string) => boolean;
}) {
  const [form, setForm] = useState<Form>(() => toForm(contact));
  const [dirty, setDirty] = useState(!id);
  const [full, setFull] = useState<Activity[] | null>(null);
  const [logType, setLogType] = useState('note');
  const [logText, setLogText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  // The list only carries the latest activity; load the whole history once.
  useEffect(() => {
    if (!id) return;
    api<{ contact: Contact }>(`/api/admin/contacts/${id}`, token)
      .then((r) => setFull(r.contact.activity))
      .catch(() => {});
  }, [id, token]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Live updates replace the history when a full record arrives.
  const activity = (contact?.activity && full && contact.activity.length > full.length ? contact.activity : full) || contact?.activity || [];

  const set = (k: keyof Form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setSaved(false);
  };
  const input = (k: keyof Form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k)(e.target.value) });

  const payload = () => ({
    name: form.name, phone: form.phone, email: form.email, clinic: form.clinic, interest: form.interest,
    status: form.status, owner: form.owner || null, followUpAt: form.followUpAt || null,
    tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean), notes: form.notes,
    ...(id ? {} : { source: form.source }),
  });

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (id) {
        await api(`/api/admin/contacts/${id}`, token, { method: 'PATCH', body: JSON.stringify(payload()) });
        setDirty(false);
        setSaved(true);
        api<{ contact: Contact }>(`/api/admin/contacts/${id}`, token).then((r) => setFull(r.contact.activity)).catch(() => {});
      } else {
        const r = await api<{ contact: Contact }>('/api/admin/contacts', token, { method: 'POST', body: JSON.stringify(payload()) });
        onCreated(r.contact.id);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quickStatus = async (s: Status) => {
    set('status')(s);
    if (!id) return;
    try {
      await api(`/api/admin/contacts/${id}`, token, { method: 'PATCH', body: JSON.stringify({ status: s }) });
      const r = await api<{ contact: Contact }>(`/api/admin/contacts/${id}`, token);
      setFull(r.contact.activity);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const log = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !logText.trim()) return;
    try {
      const r = await api<{ contact: Contact }>(`/api/admin/contacts/${id}/activity`, token, { method: 'POST', body: JSON.stringify({ type: logType, text: logText }) });
      setFull(r.contact.activity);
      setLogText('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const remove = async () => {
    if (!id || !window.confirm(`Delete ${contact ? who(contact) : 'this contact'} from the CRM? This can’t be undone.`)) return;
    try {
      await api(`/api/admin/contacts/${id}`, token, { method: 'DELETE' });
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (id && !contact) {
    return (
      <aside className="ca-drawer" aria-label="Contact">
        <div className="ca-drawer-head"><strong>Contact</strong><button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">✕</button></div>
        <p className="ca-muted">This contact was deleted.</p>
      </aside>
    );
  }

  const serviceOptions = treatmentOptions(form.interest);
  const clinicOptions = [{ value: '', label: 'Any clinic' }, ...clinicsData.filter((c) => c.area.en).map((c) => ({ value: c.area.en, label: c.area.en }))];
  const ownerOptions = [{ value: '', label: 'Unassigned' }, ...staff.map((s) => ({ value: s.username, label: s.name }))];
  const sourceOptions = Object.entries(SOURCE_LABEL).filter(([k]) => !['chat', 'booking', 'contact'].includes(k)).map(([value, label]) => ({ value, label }));

  return (
    <aside className="ca-drawer" aria-label={id ? 'Contact' : 'New contact'}>
      <div className="ca-drawer-head">
        <div className="ca-row">
          <span className="ca-avatar">{initials(form.name || form.phone || '?')}</span>
          <div>
            <strong dir="auto">{id ? (contact ? who(contact) : '') : 'New contact'}</strong>
            {contact && <small className="ca-muted ca-block">Added {dateShort(contact.createdAt)} · {SOURCE_LABEL[contact.source] || contact.source}</small>}
          </div>
        </div>
        <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>

      {id && (
        <div className="ca-pipeline" role="group" aria-label="Status">
          {STATUS.map((s) => (
            <button key={s.value} type="button" className={`is-${s.value}${form.status === s.value ? ' is-active' : ''}`} onClick={() => quickStatus(s.value)} aria-pressed={form.status === s.value}>
              {s.label}
            </button>
          ))}
        </div>
      )}

      {contact && (
        <div className="ca-contact">
          {contact.phone && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={`tel:${contact.phone}`}>Call</a>}
          {contact.phone && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={waLink(contact.phone)} target="_blank" rel="noreferrer">WhatsApp</a>}
          {contact.email && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={`mailto:${contact.email}`}>Email</a>}
          {contact.conversationId && hasChat(contact.conversationId) && (
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => onOpenChat(contact.conversationId!)}>Open chat</button>
          )}
        </div>
      )}

      {error && <p className="ca-error" role="alert">{error}</p>}

      {contact && (
        <AppointmentCard
          contact={contact}
          token={token}
          chatOpen={!!contact.conversationId && hasChat(contact.conversationId)}
          onChanged={(c) => {
            setFull(c.activity);
            setForm((f) => ({ ...f, status: c.status, followUpAt: c.followUpAt || '', interest: c.interest || f.interest }));
          }}
        />
      )}

      <form className="ca-form ca-card" onSubmit={save}>
        <div className="ca-grid2">
          <label className="ca-field"><span>Name</span><input {...input('name')} dir="auto" /></label>
          <label className="ca-field"><span>Phone</span><input {...input('phone')} dir="ltr" type="tel" placeholder="+971" /></label>
          <label className="ca-field"><span>Email</span><input {...input('email')} dir="ltr" type="email" /></label>
          <div className="ca-field"><span>Clinic</span><Select value={form.clinic} onChange={set('clinic')} options={clinicOptions} aria-label="Clinic" /></div>
          <div className="ca-field"><span>Interested in</span><Select value={form.interest} onChange={set('interest')} options={serviceOptions} aria-label="Interested in" /></div>
          <div className="ca-field"><span>Owner</span><Select value={form.owner} onChange={set('owner')} options={ownerOptions} aria-label="Owner" /></div>
          {!id && <div className="ca-field"><span>Status</span><Select value={form.status} onChange={(v) => set('status')(v)} options={STATUS} aria-label="Status" /></div>}
          {!id && <div className="ca-field"><span>Source</span><Select value={form.source} onChange={set('source')} options={sourceOptions} aria-label="Source" /></div>}
          <label className="ca-field"><span>Follow-up date</span><input {...input('followUpAt')} type="date" /></label>
          <label className="ca-field"><span>Tags</span><input {...input('tags')} placeholder="e.g. VIP, insurance" /></label>
        </div>
        <label className="ca-field"><span>Notes</span><textarea {...input('notes')} rows={3} placeholder="Anything the team should know" /></label>
        <div className="ca-row">
          <button type="submit" className="ca-btn ca-btn-primary ca-btn-sm" disabled={busy || !dirty}>{id ? (busy ? 'Saving…' : 'Save changes') : busy ? 'Adding…' : 'Add contact'}</button>
          {saved && !dirty && <span className="ca-saved">Saved</span>}
          {id && me.role === 'owner' && <button type="button" className="ca-link is-danger ca-push" onClick={remove}>Delete contact</button>}
        </div>
      </form>

      {id && (
        <div className="ca-card">
          <strong>Activity</strong>
          <form className="ca-log" onSubmit={log}>
            <div className="ca-log-type"><Select value={logType} onChange={setLogType} options={LOG_TYPES} aria-label="Activity type" /></div>
            <textarea value={logText} onChange={(e) => setLogText(e.target.value)} rows={2} placeholder="e.g. Called, booked for Monday 5 PM" aria-label="Activity details" />
            <button type="submit" className="ca-btn ca-btn-primary ca-btn-sm" disabled={!logText.trim()}>Log</button>
          </form>
          <ol className="ca-timeline">
            {[...activity].reverse().map((a) => (
              <li key={a.id} className={`is-${a.type}`}>
                <span className="ca-timeline-dot" aria-hidden="true" />
                <div>
                  <p dir="auto">{a.text}</p>
                  <small className="ca-muted">{ACTIVITY_LABEL[a.type] || a.type} · {a.by} · {dateTime(a.at)}</small>
                </div>
              </li>
            ))}
            {!activity.length && <li className="ca-muted">No activity yet.</li>}
          </ol>
        </div>
      )}
    </aside>
  );
}

// ---------------------------------------------------------------- appointment
/**
 * Book, reschedule or cancel from the Contacts tab. If the patient has a website chat, staff can
 * tell them there (in their language); the chat's booking card stays in sync either way.
 */
function AppointmentCard({
  contact, token, chatOpen, onChanged,
}: {
  contact: Contact;
  token: string;
  chatOpen: boolean;
  onChanged: (c: Contact) => void;
}) {
  const [dialog, setDialog] = useState<null | 'set' | 'cancel'>(null);
  const appt = contact.appointment;
  const past = !!appt && appt.date < dubaiToday();

  return (
    <div className={`ca-card ca-appt${appt ? ' has-appt' : ''}`}>
      <div className="ca-appt-head">
        <strong>Appointment</strong>
        {appt && contact.status === 'booked' && <span className="ca-tag ca-tag-ok">Booked</span>}
        {past && <span className="ca-tag">Past</span>}
      </div>
      {appt ? (
        <>
          <span className="ca-appt-when">{bookingWhen(appt)}</span>
          {contact.interest && <span className="ca-muted ca-small">{contact.interest}</span>}
          <div className="ca-book-actions">
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog('set')}>Reschedule</button>
            <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={() => setDialog('cancel')}>Cancel appointment</button>
          </div>
        </>
      ) : (
        <>
          <span className="ca-muted ca-small">No appointment booked.</span>
          <div className="ca-book-actions">
            <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => setDialog('set')}>Book appointment</button>
          </div>
        </>
      )}

      {dialog === 'set' && (
        <AppointmentModal
          contact={contact}
          token={token}
          chatOpen={chatOpen}
          onClose={() => setDialog(null)}
          onDone={(c) => {
            setDialog(null);
            onChanged(c);
          }}
        />
      )}
      {dialog === 'cancel' && (
        <CancelAppointmentModal
          contact={contact}
          token={token}
          chatOpen={chatOpen}
          onClose={() => setDialog(null)}
          onDone={(c) => {
            setDialog(null);
            onChanged(c);
          }}
        />
      )}
    </div>
  );
}

function AppointmentModal({
  contact, token, chatOpen, onClose, onDone,
}: {
  contact: Contact;
  token: string;
  chatOpen: boolean;
  onClose: () => void;
  onDone: (c: Contact) => void;
}) {
  const today = dubaiToday();
  const appt = contact.appointment;
  const [date, setDate] = useState(appt && appt.date >= today ? appt.date : today);
  const [time, setTime] = useState(appt?.time && SLOTS.includes(appt.time) ? appt.time : '10:00');
  const [service, setService] = useState(contact.interest || '');
  const [notify, setNotify] = useState(chatOpen);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const serviceOptions = treatmentOptions(service);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api<{ contact: Contact }>(`/api/admin/contacts/${contact.id}/appointment`, token, {
        method: 'POST',
        body: JSON.stringify({ date, time, service, notify }),
      });
      onDone(r.contact);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={appt ? `Reschedule ${who(contact)}` : `Book ${who(contact)}`} onClose={onClose}>
      <form className="ca-form" onSubmit={submit}>
        {appt && <p className="ca-book-modal-when">Now: <strong>{bookingWhen(appt)}</strong></p>}
        <div className="ca-grid2">
          <label className="ca-field">
            <span>Day</span>
            <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <div className="ca-field">
            <span id="appt-time">Time</span>
            <Select value={time} onChange={setTime} options={SLOTS.map((t) => ({ value: t, label: slotLabel(t) }))} aria-labelledby="appt-time" />
          </div>
        </div>
        <div className="ca-field">
          <span id="appt-service">Treatment</span>
          <Select value={service} onChange={setService} options={serviceOptions} aria-labelledby="appt-service" />
        </div>
        {chatOpen ? (
          <label className="ca-check">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
            <span>Message {who(contact)} in their website chat ({appt ? 'new time' : 'confirmation'}, in their language)</span>
          </label>
        ) : (
          <p className="ca-muted ca-small">This contact has no website chat, so let them know by phone or WhatsApp.</p>
        )}
        {error && <p className="ca-error" role="alert">{error}</p>}
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy || !date || !time}>
            {busy ? 'Saving…' : appt ? 'Reschedule' : 'Book appointment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CancelAppointmentModal({
  contact, token, chatOpen, onClose, onDone,
}: {
  contact: Contact;
  token: string;
  chatOpen: boolean;
  onClose: () => void;
  onDone: (c: Contact) => void;
}) {
  const [reason, setReason] = useState('');
  const [notify, setNotify] = useState(chatOpen);
  const [offerNew, setOfferNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api<{ contact: Contact }>(`/api/admin/contacts/${contact.id}/appointment/cancel`, token, {
        method: 'POST',
        body: JSON.stringify({ reason: reason.trim(), notify, offerNew: notify && offerNew }),
      });
      onDone(r.contact);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Cancel ${who(contact)}’s appointment?`} onClose={onClose}>
      <form className="ca-form" onSubmit={submit}>
        {contact.appointment && <p className="ca-book-modal-when"><strong>{bookingWhen(contact.appointment)}</strong>{contact.interest ? ` · ${contact.interest}` : ''}</p>}
        <label className="ca-field">
          <span>Reason (optional{chatOpen ? ', the patient will see it' : ''})</span>
          <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="e.g. The doctor is away that day" autoFocus />
        </label>
        {chatOpen ? (
          <>
            <label className="ca-check">
              <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
              <span>Tell {who(contact)} in their website chat</span>
            </label>
            {notify && (
              <label className="ca-check">
                <input type="checkbox" checked={offerNew} onChange={(e) => setOfferNew(e.target.checked)} />
                <span>Offer a new time (shows them the day and time picker again)</span>
              </label>
            )}
          </>
        ) : (
          <p className="ca-muted ca-small">This contact has no website chat, so let them know by phone or WhatsApp.</p>
        )}
        <p className="ca-muted ca-small">The appointment is cleared, the contact goes back to Contacted and gets a follow-up for today.</p>
        {error && <p className="ca-error" role="alert">{error}</p>}
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Keep it</button>
          <button type="submit" className="ca-btn ca-btn-danger" disabled={busy}>{busy ? 'Cancelling…' : 'Cancel appointment'}</button>
        </div>
      </form>
    </Modal>
  );
}
