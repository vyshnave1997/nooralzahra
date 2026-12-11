// Small CRM: one record per person (patient / lead), shared with the website.
// The website's booking and contact forms write to the same `contacts` collection
// (lib/crm.ts in the Next.js app; keep the matching rule in step with phoneKey below).

import crypto from 'node:crypto';

export const STATUSES = ['new', 'contacted', 'booked', 'visited', 'lost'];
export const SOURCES = ['chat', 'booking', 'contact', 'manual', 'phone', 'walk-in'];
const ACTIVITY_TYPES = ['note', 'call', 'whatsapp', 'email', 'visit', 'status', 'chat', 'booking', 'contact', 'edit'];

let contacts;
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
  if ('owner' in body) out.owner = body.owner ? clean(body.owner, 32) : null;
  if ('followUpAt' in body) out.followUpAt = /^\d{4}-\d{2}-\d{2}$/.test(body.followUpAt || '') ? body.followUpAt : null;
  if ('tags' in body && Array.isArray(body.tags)) out.tags = [...new Set(body.tags.map((t) => clean(t, 30)).filter(Boolean))].slice(0, 12);
  if ('appointment' in body) {
    const a = body.appointment;
    out.appointment = a && (a.date || a.time) ? { date: clean(a.date, 20), time: clean(a.time, 20) } : null;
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

/** A visitor shared their details in the chat: create or update their contact. Returns the contact or null. */
export async function fromChat(conv) {
  const p = conv.profile || {};
  const pKey = phoneKey(p.phone);
  const email = clean(p.email, 120).toLowerCase();
  if (!pKey && !email) return null;
  const t = now();
  const existing =
    (await contacts.findOne({ conversationId: conv.id })) ||
    (await contacts.findOne(pKey ? { phoneKey: pKey } : { emailKey: email }));
  if (existing) {
    const $set = { updatedAt: t, updatedBy: 'chat', conversationId: conv.id };
    if (p.name && !existing.name) $set.name = clean(p.name, 80);
    if (p.phone && !existing.phone) { $set.phone = clean(p.phone, 30); $set.phoneKey = pKey; }
    if (email && !existing.email) { $set.email = email; $set.emailKey = email; }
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
export async function bookingFromChat(conv, { date, time, service }) {
  const contact = await fromChat(conv);
  if (!contact) return null;
  const t = now();
  const $set = { appointment: { date, time }, followUpAt: date, updatedAt: t, lastActivityAt: t, updatedBy: 'chat' };
  if (service) $set.interest = clean(service, 80);
  const text = `Appointment requested in chat: ${date} at ${time}${service ? ` · ${service}` : ''}`;
  await contacts.updateOne({ _id: contact.id }, { $set, $push: { activity: { $each: [activityItem('booking', text, 'chat')], $slice: -300 } } });
  return get(contact.id);
}

const dubaiToday = () => new Date(Date.now() + 4 * 3600_000).toISOString().slice(0, 10);

/**
 * Book, confirm or reschedule a contact's appointment. Marks them Booked and logs what changed.
 * Returns the contact, or null if it doesn't exist.
 */
export async function setAppointment(id, { date, time, service }, by) {
  const before = await contacts.findOne({ _id: id });
  if (!before) return null;
  const t = now();
  const $set = { appointment: { date, time }, followUpAt: date, status: 'booked', updatedAt: t, lastActivityAt: t, updatedBy: by };
  if (service) $set.interest = clean(service, 80);
  const log = [];
  if (before.status !== 'booked') log.push(activityItem('status', `Status: ${STATUS_LABEL[before.status] || before.status} → Booked`, by));
  const old = before.appointment;
  const what = service ? ` · ${service}` : '';
  if (old?.date && (old.date !== date || old.time !== time)) {
    log.push(activityItem('booking', `Appointment rescheduled: ${old.date} ${old.time} → ${date} at ${time}${what}`, by));
  } else {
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
  const $set = { appointment: null, followUpAt: dubaiToday(), updatedAt: t, lastActivityAt: t, updatedBy: by };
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

/**
 * Tell the console about contacts the website creates or changes (booking / contact forms).
 * Uses a MongoDB change stream (Atlas supports these); falls back to polling every 20 s.
 */
export function watchWebsite(onContact) {
  let since = now();
  const poll = async () => {
    const t = now();
    const docs = await contacts.find({ updatedBy: 'website', updatedAt: { $gt: since } }).toArray().catch(() => []);
    since = t;
    docs.forEach((d) => onContact(toPublic(d)));
  };
  try {
    const stream = contacts.watch([{ $match: { 'fullDocument.updatedBy': 'website' } }], { fullDocument: 'updateLookup' });
    stream.on('change', (ch) => ch.fullDocument && onContact(toPublic(ch.fullDocument)));
    stream.on('error', (e) => {
      console.warn('[crm] Change stream stopped, polling instead:', e.message);
      setInterval(poll, 20_000);
    });
    return 'change stream';
  } catch (e) {
    console.warn('[crm] Change streams unavailable, polling instead:', e.message);
    setInterval(poll, 20_000);
    return 'polling';
  }
}
