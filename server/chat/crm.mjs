// Small CRM: one record per person (patient / lead), shared with the website.
// The website's booking and contact forms write to the same `contacts` collection
// (lib/crm.ts in the Next.js app; keep the matching rule in step with phoneKey below).

import crypto from 'node:crypto';

export const STATUSES = ['new', 'contacted', 'booked', 'visited', 'lost'];
export const SOURCES = ['chat', 'booking', 'contact', 'manual', 'phone', 'walk-in'];
const ACTIVITY_TYPES = ['note', 'call', 'whatsapp', 'email', 'visit', 'status', 'chat', 'booking', 'contact', 'edit'];

let contacts;
// Website enquiries (lib/crm.ts) tell the console themselves, through the `events` feed.
export function init(db) {
  contacts = db.collection('contacts');
  return Promise.all([
    contacts.createIndex({ phoneKey: 1 }),
    contacts.createIndex({ emailKey: 1 }),
    contacts.createIndex({ updatedAt: -1 }),
    contacts.createIndex({ conversationId: 1 }),
  ]);
}

const now = () => new Date().toISOString();
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : '');
export const phoneKey = (p) => {
  const d = String(p || '').replace(/\D/g, '');
  return d.length >= 7 ? d.slice(-9) : '';
};
const toPublic = (doc) => {
  if (!doc) return null;
  const { _id, phoneKey: _p, emailKey: _e, ...rest } = doc;
  return { id: String(_id), ...rest };
};
const activityItem = (type, text, by) => ({ id: crypto.randomUUID(), at: now(), type: ACTIVITY_TYPES.includes(type) ? type : 'note', by, text: clean(text, 2000) });

export async function list() {
  const docs = await contacts.find({}, { projection: { activity: { $slice: -1 } } }).sort({ updatedAt: -1 }).limit(5000).toArray();
  return docs.map(toPublic);
}

/** Every customer with the full history, for the backup. */
export async function exportAll() {
  return (await contacts.find({}).toArray()).map(toPublic);
}

/** Adds customers from a backup. Anyone already here (same id, phone or email) is left alone. */
export async function importAll(items) {
  const iso = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : now());
  let added = 0;
  for (const c of items.slice(0, 5000)) {
    if (!c || !/^[\w-]{6,64}$/.test(c.id || '')) continue;
    const fields = editable({ name: '', phone: '', email: '', clinic: '', interest: '', notes: '', status: 'new', owner: null, followUpAt: null, tags: [], appointment: null, ...c });
    if (!fields.name && !fields.phoneKey && !fields.email) continue;
    const same = [{ _id: c.id }, ...(fields.phoneKey ? [{ phoneKey: fields.phoneKey }] : fields.email ? [{ emailKey: fields.email }] : [])];
    if (await contacts.findOne({ $or: same })) continue;
    const source = SOURCES.includes(c.source) ? c.source : 'manual';
    await contacts.insertOne({
      status: 'new',
      ...fields,
      _id: c.id,
      source,
      sources: Array.isArray(c.sources) ? c.sources.filter((s) => SOURCES.includes(s)) : [source],
      request: clean(c.request, 500),
      conversationId: clean(c.conversationId, 64) || null,
      page: clean(c.page, 200),
      createdAt: iso(c.createdAt),
      updatedAt: iso(c.updatedAt),
      lastActivityAt: iso(c.lastActivityAt),
      updatedBy: 'import',
      activity: (Array.isArray(c.activity) ? c.activity : []).slice(-300).map((a) => ({ ...activityItem(a?.type, a?.text, clean(a?.by, 60)), at: iso(a?.at) })),
    });
    added += 1;
  }
  return added;
}

export async function get(id) {
  return toPublic(await contacts.findOne({ _id: id }));
}

/** Fields staff can edit, cleaned. */
function editable(body) {
  const out = {};
  if ('name' in body) out.name = clean(body.name, 80);
  if ('phone' in body) { out.phone = clean(body.phone, 30); out.phoneKey = phoneKey(out.phone); }
  if ('email' in body) { out.email = clean(body.email, 120).toLowerCase(); out.emailKey = out.email; }
  if ('clinic' in body) out.clinic = clean(body.clinic, 80);
  if ('interest' in body) out.interest = clean(body.interest, 80);
  if ('notes' in body) out.notes = clean(body.notes, 4000);
  if ('status' in body && STATUSES.includes(body.status)) out.status = body.status;
  if (body.formPending === false) out.formPending = false; // an enquiry from a website form has been dealt with
  if ('owner' in body) out.owner = body.owner ? clean(body.owner, 64) : null;
  if ('followUpAt' in body) out.followUpAt = /^\d{4}-\d{2}-\d{2}$/.test(body.followUpAt || '') ? body.followUpAt : null;
  if ('tags' in body && Array.isArray(body.tags)) out.tags = [...new Set(body.tags.map((t) => clean(t, 30)).filter(Boolean))].slice(0, 12);
  if ('appointment' in body) {
    const a = body.appointment;
    out.appointment = a && (a.date || a.time) ? { date: clean(a.date, 20), time: clean(a.time, 20), ...(typeof a.confirmed === 'boolean' ? { confirmed: a.confirmed } : {}) } : null;
  }
  return out;
}

export async function create(body, by) {
  const fields = editable(body);
  if (!fields.name && !fields.phoneKey && !fields.email) throw new Error('Enter at least a name, phone or email.');
  if (fields.phoneKey && (await contacts.findOne({ phoneKey: fields.phoneKey }))) throw new Error('A contact with this phone number already exists.');
  const source = SOURCES.includes(body.source) ? body.source : 'manual';
  const t = now();
  const doc = {
    _id: crypto.randomUUID(),
    name: '', phone: '', phoneKey: '', email: '', emailKey: '', clinic: '', interest: '', notes: '', tags: [],
    status: 'new', owner: null, followUpAt: null, appointment: null, conversationId: null, page: '',
    ...fields,
    source,
    sources: [source],
    createdAt: t,
    updatedAt: t,
    lastActivityAt: t,
    updatedBy: by,
    activity: [activityItem('edit', `Contact added by ${by}`, by)],
  };
  await contacts.insertOne(doc);
  return toPublic(doc);
}

const STATUS_LABEL = { new: 'New', contacted: 'Contacted', booked: 'Booked', visited: 'Visited', lost: 'Lost' };

export async function update(id, body, by) {
  const before = await contacts.findOne({ _id: id });
  if (!before) return null;
  const fields = editable(body);
  const log = [];
  if (fields.status && fields.status !== before.status) log.push(activityItem('status', `Status: ${STATUS_LABEL[before.status] || before.status} → ${STATUS_LABEL[fields.status]}`, by));
  if ('owner' in fields && fields.owner !== before.owner) log.push(activityItem('edit', fields.owner ? `Assigned to ${fields.owner}` : 'Unassigned', by));
  if ('followUpAt' in fields && fields.followUpAt !== before.followUpAt) log.push(activityItem('edit', fields.followUpAt ? `Follow-up set for ${fields.followUpAt}` : 'Follow-up cleared', by));
  const t = now();
  const update = { $set: { ...fields, updatedAt: t, updatedBy: by, ...(log.length ? { lastActivityAt: t } : {}) } };
  if (log.length) update.$push = { activity: { $each: log, $slice: -300 } };
  await contacts.updateOne({ _id: id }, update);
  return get(id);
}

export async function addActivity(id, type, text, by) {
  if (!clean(text, 2000)) throw new Error('Write something first.');
  const t = now();
  const r = await contacts.updateOne(
    { _id: id },
    { $set: { updatedAt: t, lastActivityAt: t, updatedBy: by }, $push: { activity: { $each: [activityItem(type, text, by)], $slice: -300 } } },
  );
  return r.matchedCount ? get(id) : null;
}

export async function remove(id) {
  const r = await contacts.deleteOne({ _id: id });
  return r.deletedCount > 0;
}

/**
 * A visitor shared their details in the chat: create or update their contact. Returns the contact or null.
 * Someone new writing from the same browser (another phone number) becomes a customer of their own.
 * `corrected`: staff fixed the details, so it is still the same person and the contact takes them over.
 */
export async function fromChat(conv, { corrected = false } = {}) {
  const p = conv.profile || {};
  const pKey = phoneKey(p.phone);
  const email = clean(p.email, 120).toLowerCase();
  if (!pKey && !email) return null;
  const t = now();
  const linked = await contacts.findOne({ conversationId: conv.id });
  const samePerson = linked && (corrected || !pKey || !linked.phoneKey || linked.phoneKey === pKey);
  const existing = samePerson ? linked : await contacts.findOne(pKey ? { phoneKey: pKey } : { emailKey: email });
  // The chat now belongs to the person writing.
  if (linked && !samePerson) await contacts.updateOne({ _id: linked._id }, { $set: { conversationId: null } });
  if (existing) {
    const $set = { updatedAt: t, updatedBy: 'chat', conversationId: conv.id };
    if (p.name && (corrected || !existing.name)) $set.name = clean(p.name, 80);
    if (p.phone && (corrected || !existing.phone)) { $set.phone = clean(p.phone, 30); $set.phoneKey = pKey; }
    if (email && (corrected || !existing.email)) { $set.email = email; $set.emailKey = email; }
    if (p.clinic) $set.clinic = clean(p.clinic, 80);
    const upd = { $set, $addToSet: { sources: 'chat' } };
    if (existing.conversationId !== conv.id) {
      $set.lastActivityAt = t;
      upd.$push = { activity: { $each: [activityItem('chat', 'Started a website chat', 'chat')], $slice: -300 } };
    }
    await contacts.updateOne({ _id: existing._id }, upd);
    return get(existing._id);
  }
  const doc = {
    _id: crypto.randomUUID(),
    name: clean(p.name, 80), phone: clean(p.phone, 30), phoneKey: pKey, email, emailKey: email,
    clinic: clean(p.clinic, 80), interest: '', notes: '', tags: [],
    status: 'new', owner: null, followUpAt: null, appointment: null,
    conversationId: conv.id, page: clean(conv.page, 200),
    source: 'chat', sources: ['chat'],
    createdAt: t, updatedAt: t, lastActivityAt: t, updatedBy: 'chat',
    activity: [activityItem('chat', 'Started a website chat', 'chat')],
  };
  await contacts.insertOne(doc);
  return toPublic(doc);
}

/** The visitor asked for an appointment in the chat: save it on their contact. Returns the contact or null. */
export async function bookingFromChat(conv, { date, time, service, message }) {
  const contact = await fromChat(conv);
  if (!contact) return null;
  const t = now();
  const $set = { appointment: { date, time, confirmed: false }, followUpAt: date, updatedAt: t, lastActivityAt: t, updatedBy: 'chat' };
  if (service) $set.interest = clean(service, 80);
  $set.request = clean(message, 500); // what they wrote with this appointment
  const text = `Appointment requested in chat: ${date} at ${time}${service ? ` · ${service}` : ''}${message ? `. “${clean(message, 500)}”` : ''}`;
  await contacts.updateOne({ _id: contact.id }, { $set, $push: { activity: { $each: [activityItem('booking', text, 'chat')], $slice: -300 } } });
  return get(contact.id);
}

/** Website bookings used to be saved as "04:00 PM". */
const time24 = (t) => {
  const m = /^(\d{1,2}):(\d{2}) ?([AP])M$/i.exec(t || '');
  return m ? `${String((+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0)).padStart(2, '0')}:${m[2]}` : t;
};
const dubaiToday = () => new Date(Date.now() + 4 * 3600_000).toISOString().slice(0, 10);

/**
 * Book, confirm or reschedule a contact's appointment. Marks them Booked and logs what changed.
 * Returns the contact, or null if it doesn't exist.
 */
export async function setAppointment(id, { date, time, service }, by) {
  const before = await contacts.findOne({ _id: id });
  if (!before) return null;
  const t = now();
  const $set = { appointment: { date, time, confirmed: true }, formPending: false, followUpAt: date, status: 'booked', updatedAt: t, lastActivityAt: t, updatedBy: by };
  if (service) $set.interest = clean(service, 80);
  const log = [];
  if (before.status !== 'booked') log.push(activityItem('status', `Status: ${STATUS_LABEL[before.status] || before.status} → Booked`, by));
  const old = before.appointment;
  const what = service ? ` · ${service}` : '';
  if (old?.date && (old.date !== date || time24(old.time) !== time)) {
    log.push(activityItem('booking', `Appointment rescheduled: ${old.date} ${old.time} → ${date} at ${time}${what}`, by));
  } else if (!old?.confirmed) {
    log.push(activityItem('booking', `Appointment confirmed: ${date} at ${time}${what}`, by));
  }
  await contacts.updateOne({ _id: id }, { $set, $push: { activity: { $each: log, $slice: -300 } } });
  return get(id);
}

/** Cancel a contact's appointment: clear it, follow up today, Booked → Contacted. Returns the contact or null. */
export async function clearAppointment(id, reason, by, fallback = null) {
  const before = await contacts.findOne({ _id: id });
  if (!before) return null;
  const appt = before.appointment || fallback;
  const t = now();
  const $set = { appointment: null, formPending: false, followUpAt: dubaiToday(), updatedAt: t, lastActivityAt: t, updatedBy: by };
  const log = [];
  if (before.status === 'booked') {
    $set.status = 'contacted';
    log.push(activityItem('status', 'Status: Booked → Contacted', by));
  }
  const when = appt?.date ? `${appt.date} at ${appt.time}` : '';
  log.push(activityItem('booking', `Appointment cancelled${when ? `: ${when}` : ''}${reason ? ` · ${reason}` : ''}`, by));
  await contacts.updateOne({ _id: id }, { $set, $push: { activity: { $each: log, $slice: -300 } } });
  return get(id);
}

/** Chat versions: find (or create) the chat's contact first. */
export async function confirmBookingFromChat(conv, booking, by) {
  const contact = await fromChat(conv);
  return contact ? setAppointment(contact.id, booking, by) : null;
}
export async function cancelBookingFromChat(conv, booking, reason, by) {
  const contact = await fromChat(conv);
  return contact ? clearAppointment(contact.id, reason, by, booking) : null;
}
