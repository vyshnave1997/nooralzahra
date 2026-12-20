'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react';
import Select from '@/components/ui/Select';
import { CHAT_URL } from '@/lib/chat';
import { servicesData } from '@/data/services';
import Modal from './Modal';
import { SLOTS, slotLabel, time24, bookingWhen, dubaiToday } from './appointments';
import { BRANCHES, branchOf, dayTitle, downloadCsv, inBranch, isAccepted, isDue, timeLabel } from './shared';

/** The Customers section of the staff console: one record per patient / lead (server/chat/crm.mjs). */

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
  appointment: { date: string; time: string; /** Accepted by staff. Missing on old records: see isAccepted. */ confirmed?: boolean } | null;
  /** What they wrote when they asked for the appointment. */
  request?: string;
  /** A website form (`lastForm`, sent at `formAt`) nobody has marked as done yet. */
  formPending?: boolean;
  lastForm?: 'booking' | 'contact';
  formAt?: string;
  updatedBy?: string;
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
export const SOURCE_LABEL: Record<string, string> = { chat: 'Website chat', booking: 'Booking form', contact: 'Contact form', manual: 'Added by staff', phone: 'Phone call', 'walk-in': 'Walk-in' };
const ACTIVITY_LABEL: Record<string, string> = { note: 'Note', call: 'Call', whatsapp: 'WhatsApp', email: 'Email', visit: 'Visit', status: 'Status', chat: 'Chat', booking: 'Booking', contact: 'Contact form', edit: 'Update' };
const LOG_TYPES = [
  { value: 'note', label: 'Note' },
  { value: 'call', label: 'Call' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
  { value: 'visit', label: 'Clinic visit' },
];

/** Day in Dubai, "YYYY-MM-DD". */
const localDay = (iso: string) => new Date(Date.parse(iso) + 4 * 3600_000).toISOString().slice(0, 10);
const dateShort = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '—');
const dateTime = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const initials = (name: string) =>
  name.replace(/^(mr|mrs|ms|dr)\.? /i, '').replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const who = (c: Contact) => c.name || c.phone || c.email || 'Unnamed contact';
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, '')}`;

async function api<T = any>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(CHAT_URL + path, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body as T;
}

// ---------------------------------------------------------------- list
const NO_FILTERS = { source: '', treatment: '', owner: '', appointment: '', from: '', to: '' };
const UNASSIGNED = 'none';

export default function CrmView({
  token, contacts, branch, initialStatus, staff, me, onOpenChat, hasChat, open, setOpen,
}: {
  open: string | null;
  setOpen: (id: string | null) => void;
  token: string;
  contacts: Record<string, Contact>;
  /** Branch chosen at the top of the console ('' = all). */
  branch: string;
  initialStatus: string;
  staff: StaffLite[];
  me: { username: string; role: string };
  onOpenChat: (conversationId: string) => void;
  hasChat: (conversationId: string) => boolean;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [f, setF] = useState(NO_FILTERS);
  const [sort, setSort] = useState('activity');
  const [more, setMore] = useState(false);
  const set = (k: keyof typeof NO_FILTERS) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const all = useMemo(() => Object.values(contacts).filter((c) => inBranch(branch, c.clinic)), [contacts, branch]);
  const treatments = useMemo(() => [...new Set(all.map((c) => c.interest).filter(Boolean))].sort(), [all]);
  const t = dubaiToday();

  // Everything except the status chips, so the chips can show how many match the other filters.
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((c) => {
      if (f.source && !(c.sources || [c.source]).includes(f.source)) return false;
      if (f.treatment && c.interest !== f.treatment) return false;
      if (f.owner && (f.owner === UNASSIGNED ? !!c.owner : c.owner !== f.owner)) return false;
      if (f.appointment === 'upcoming' && !(c.appointment && c.appointment.date >= t)) return false;
      if (f.appointment === 'past' && !(c.appointment && c.appointment.date < t)) return false;
      if (f.appointment === 'without' && c.appointment) return false;
      const added = localDay(c.createdAt);
      if (f.from && added < f.from) return false;
      if (f.to && added > f.to) return false;
      if (!q) return true;
      return [c.name, c.phone, c.email, c.interest, c.clinic, c.notes, ...(c.tags || [])].some((v) => v && v.toLowerCase().includes(q));
    });
  }, [all, query, f, t]);

  const byStatus = (key: string) => matching.filter((c) => (key === 'all' ? true : key === 'followup' ? isDue(c) : key === 'mine' ? c.owner === me.username : c.status === key));
  const rows = byStatus(status).sort((a, b) => {
    if (sort === 'name') return who(a).localeCompare(who(b));
    if (sort === 'followup') return (a.followUpAt || '9999') < (b.followUpAt || '9999') ? -1 : 1;
    if (sort === 'created') return a.createdAt < b.createdAt ? 1 : -1;
    return a.lastActivityAt < b.lastActivityAt ? 1 : -1;
  });

  const chips = [
    { key: 'all', label: 'All' },
    { key: 'followup', label: 'Follow-up due' },
    { key: 'mine', label: 'Mine' },
    ...STATUS.map((s) => ({ key: s.value as string, label: s.label })),
  ];
  const active = Object.values(f).filter(Boolean).length;
  const filtered = active > 0 || !!query || status !== 'all';
  const clear = () => {
    setQuery('');
    setStatus('all');
    setF(NO_FILTERS);
  };
  const ownerName = (u: string | null) => staff.find((s) => s.username === u)?.name || u || '—';

  const exportCsv = () => downloadCsv(
    'customers',
    ['Name', 'Phone', 'Email', 'Branch', 'Status', 'Treatment', 'Source', 'Assigned to', 'Follow-up', 'Appointment date', 'Appointment time', 'Tags', 'Notes', 'Added', 'Last activity'],
    rows.map((c) => [
      c.name, c.phone, c.email, branchOf(c.clinic), statusLabel(c.status), c.interest, SOURCE_LABEL[c.source] || c.source, c.owner ? ownerName(c.owner) : '',
      c.followUpAt, c.appointment?.date, c.appointment?.time, (c.tags || []).join('; '), c.notes, localDay(c.createdAt), localDay(c.lastActivityAt),
    ]),
  );

  return (
    <div className="ca-crm">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Customers</h1>
            <p className="ca-muted">Everyone who chatted, booked or filled in a form on the website is added here by itself.</p>
          </div>
          <div className="ca-row">
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={exportCsv} disabled={!rows.length}>Export {rows.length} to Excel (CSV)</button>
            <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => setOpen('new')}>Add customer</button>
          </div>
        </div>

        <div className="ca-tabset" role="group" aria-label="Status">
          {chips.map((x) => (
            <button key={x.key} type="button" aria-pressed={status === x.key} className={`is-${x.key}${status === x.key ? ' is-active' : ''}`} onClick={() => setStatus(x.key)}>
              <strong>{byStatus(x.key).length}</strong><span>{x.label}</span>
            </button>
          ))}
        </div>
        <div className="ca-filterbar">
          <div className="ca-search">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input type="search" placeholder="Search name, phone, email, notes" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search customers" />
          </div>
          <Select value={sort} onChange={setSort} aria-label="Sort" options={[{ value: 'activity', label: 'Latest activity first' }, { value: 'created', label: 'Newest customers first' }, { value: 'followup', label: 'Next follow-up first' }, { value: 'name', label: 'Name A to Z' }]} />
          <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" aria-expanded={more} onClick={() => setMore((o) => !o)}>{more ? 'Hide filters' : 'More filters'}{active > 0 && <span className="ca-badge">{active}</span>}</button>
          {filtered && <button type="button" className="ca-link" onClick={clear}>Clear all</button>}
        </div>
        {more && (
          <div className="ca-morefilters">
            <div className="ca-field"><span>Source</span><Select value={f.source} onChange={set('source')} aria-label="Source" options={[{ value: '', label: 'Any source' }, ...Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label }))]} /></div>
            <div className="ca-field"><span>Treatment</span><Select value={f.treatment} onChange={set('treatment')} aria-label="Treatment" options={[{ value: '', label: 'Any treatment' }, ...treatments.map((x) => ({ value: x, label: x }))]} /></div>
            <div className="ca-field"><span>Assigned to</span><Select value={f.owner} onChange={set('owner')} aria-label="Assigned to" options={[{ value: '', label: 'Anyone' }, { value: UNASSIGNED, label: 'Nobody yet' }, ...staff.map((s) => ({ value: s.username, label: s.name }))]} /></div>
            <div className="ca-field"><span>Appointment</span><Select value={f.appointment} onChange={set('appointment')} aria-label="Appointment" options={[{ value: '', label: 'With or without' }, { value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'In the past' }, { value: 'without', label: 'None' }]} /></div>
            <label className="ca-field"><span>Added from</span><input type="date" value={f.from} max={f.to || undefined} onChange={(e) => set('from')(e.target.value)} /></label>
            <label className="ca-field"><span>Added until</span><input type="date" value={f.to} min={f.from || undefined} onChange={(e) => set('to')(e.target.value)} /></label>
          </div>
        )}

        <div className="ca-table-wrap">
          <table className="ca-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th className="ca-hide-md">Branch</th>
                <th className="ca-hide-md">Treatment</th>
                <th className="ca-hide-md">Appointment</th>
                <th className="ca-hide-md">Assigned to</th>
                <th className="ca-hide-sm">Follow-up</th>
                <th className="ca-hide-sm">Last activity</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={8} className="ca-empty">{all.length ? 'No customers match these filters.' : 'No customers yet. Website chats, bookings and contact forms appear here automatically.'}</td></tr>
              )}
              {rows.map((c) => (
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
                  <td className="ca-hide-md">{branchOf(c.clinic) || <span className="ca-muted">Not set</span>}</td>
                  <td className="ca-hide-md" dir="auto">{c.interest || '—'}</td>
                  <td className="ca-hide-md">{c.appointment?.date ? `${dayTitle(c.appointment.date)}, ${timeLabel(c.appointment.time)}` : '—'}</td>
                  <td className="ca-hide-md">{ownerName(c.owner)}</td>
                  <td className={`ca-hide-sm${isDue(c) ? ' is-due' : ''}`}>{c.followUpAt ? dateShort(c.followUpAt) : '—'}</td>
                  <td className="ca-hide-sm ca-muted">{dateShort(c.lastActivityAt)}</td>
                </tr>
              ))}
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
    // Escape closes the appointment window on top first, then this one.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.ca-modal-back') && onClose();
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
    if (!id || !window.confirm(`Delete ${contact ? who(contact) : 'this contact'} from your customers? This can’t be undone.`)) return;
    try {
      await api(`/api/admin/contacts/${id}`, token, { method: 'DELETE' });
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (id && !contact) {
    return (
      <div className="ca-cust-back" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
        <div className="ca-cust is-small" role="dialog" aria-modal="true" aria-label="Customer">
          <div className="ca-cust-head"><strong>Customer</strong><button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">✕</button></div>
          <p className="ca-muted ca-cust-gone">This customer was deleted or moved to another branch.</p>
        </div>
      </div>
    );
  }

  const serviceOptions = treatmentOptions(form.interest);
  const clinicOptions = [{ value: '', label: 'Not set' }, ...BRANCHES];
  const ownerOptions = [{ value: '', label: 'Unassigned' }, ...staff.map((s) => ({ value: s.username, label: s.name }))];
  const sourceOptions = Object.entries(SOURCE_LABEL).filter(([k]) => !['chat', 'booking', 'contact'].includes(k)).map(([value, label]) => ({ value, label }));

  return (
    <div className="ca-cust-back" onPointerDown={(e) => e.target === e.currentTarget && !dirty && onClose()}>
    <div className={`ca-cust${id ? '' : ' is-small'}`} role="dialog" aria-modal="true" aria-label={id ? 'Customer' : 'New customer'}>
      <div className="ca-cust-head">
        <div className="ca-cust-who">
          <span className="ca-avatar">{initials(form.name || form.phone || '?')}</span>
          <div>
            <strong dir="auto">{id ? (contact ? who(contact) : '') : 'New customer'}</strong>
            {contact && <small className="ca-muted ca-block">Added {dateShort(contact.createdAt)} · {SOURCE_LABEL[contact.source] || contact.source}</small>}
          </div>
        </div>
        <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>

      <div className="ca-cust-scroll">
      {id && (
        <div className="ca-cust-bar">
        <div className="ca-pipeline" role="group" aria-label="Status">
          {STATUS.map((s) => (
            <button key={s.value} type="button" className={`is-${s.value}${form.status === s.value ? ' is-active' : ''}`} onClick={() => quickStatus(s.value)} aria-pressed={form.status === s.value}>
              {s.label}
            </button>
          ))}
        </div>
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
        </div>
      )}

      {error && <p className="ca-error" role="alert">{error}</p>}

      <div className="ca-cust-body">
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
          <div className="ca-field"><span>Branch</span><Select value={branchOf(form.clinic)} onChange={set('clinic')} options={clinicOptions} aria-label="Branch" /></div>
          <div className="ca-field"><span>Interested in</span><Select value={form.interest} onChange={set('interest')} options={serviceOptions} aria-label="Interested in" /></div>
          <div className="ca-field"><span>Assigned to</span><Select value={form.owner} onChange={set('owner')} options={ownerOptions} aria-label="Assigned to" /></div>
          {!id && <div className="ca-field"><span>Status</span><Select value={form.status} onChange={(v) => set('status')(v)} options={STATUS} aria-label="Status" /></div>}
          {!id && <div className="ca-field"><span>Source</span><Select value={form.source} onChange={set('source')} options={sourceOptions} aria-label="Source" /></div>}
          <label className="ca-field"><span>Follow-up date</span><input {...input('followUpAt')} type="date" /></label>
          <label className="ca-field"><span>Tags</span><input {...input('tags')} placeholder="e.g. VIP, insurance" /></label>
        </div>
        <label className="ca-field"><span>Notes</span><textarea {...input('notes')} rows={3} placeholder="Anything the team should know" /></label>
        <div className="ca-row">
          <button type="submit" className="ca-btn ca-btn-primary ca-btn-sm" disabled={busy || !dirty}>{id ? (busy ? 'Saving…' : 'Save changes') : busy ? 'Adding…' : 'Add customer'}</button>
          {saved && !dirty && <span className="ca-saved">Saved</span>}
          {id && me.role === 'owner' && <button type="button" className="ca-link is-danger ca-push" onClick={remove}>Delete customer</button>}
        </div>
      </form>

      {id && (
        <div className="ca-card ca-cust-activity">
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
      </div>
      </div>
    </div>
    </div>
  );
}

// ---------------------------------------------------------------- appointment
/** Accept a requested appointment as it is. With `notify`, the patient is told in their website chat. */
export async function acceptAppointment(c: Contact, token: string, notify: boolean) {
  const a = c.appointment;
  const r = await api<{ contact: Contact }>(`/api/admin/contacts/${c.id}/appointment`, token, {
    method: 'POST', body: JSON.stringify({ date: a?.date, time: time24(a?.time || ''), service: c.interest, notify }),
  });
  return r.contact;
}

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
  const accepted = isAccepted(contact);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const accept = async () => {
    setBusy(true);
    setError('');
    try {
      onChanged(await acceptAppointment(contact, token, chatOpen));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`ca-card ca-appt${appt ? ' has-appt' : ''}`}>
      <div className="ca-appt-head">
        <strong>Appointment</strong>
        {appt && !past && <span className={`ca-tag ${accepted ? 'ca-tag-ok' : 'ca-tag-book'}`}>{accepted ? 'Confirmed' : 'To confirm'}</span>}
        {past && <span className="ca-tag">Past</span>}
      </div>
      {appt ? (
        <>
          <span className="ca-appt-when">{bookingWhen(appt)}</span>
          <dl className="ca-dl ca-book-details">
            <dt>Treatment</dt><dd dir="auto">{contact.interest || 'Not chosen'}</dd>
            <dt>Branch</dt><dd>{branchOf(contact.clinic) || 'No branch yet'}</dd>
            {contact.request && <><dt>Message</dt><dd dir="auto">{contact.request}</dd></>}
          </dl>
          {error && <p className="ca-error" role="alert">{error}</p>}
          <div className="ca-book-actions">
            {!accepted && !past && <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" disabled={busy} onClick={accept}>{busy ? 'Accepting…' : 'Accept'}</button>}
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog('set')}>{accepted ? 'Reschedule' : 'Change time'}</button>
            <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={() => setDialog('cancel')}>{accepted ? 'Cancel appointment' : 'Decline'}</button>
            {accepted && !past && contact.phone && (
              <a className="ca-btn ca-btn-ghost ca-btn-sm" target="_blank" rel="noreferrer" href={`${waLink(contact.phone)}?text=${encodeURIComponent(`Hello${contact.name ? ` ${contact.name}` : ''}, your appointment at Noor Alzahra Dental Clinic is confirmed: ${bookingWhen(appt)}${contact.interest ? `, ${contact.interest}` : ''}${branchOf(contact.clinic) ? `, ${branchOf(contact.clinic)}` : ''}. See you then!`)}`}>Send confirmation on WhatsApp</a>
            )}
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
  const [time, setTime] = useState(appt?.time && SLOTS.includes(time24(appt.time)) ? time24(appt.time) : '10:00');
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
