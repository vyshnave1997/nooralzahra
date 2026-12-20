import 'server-only';
import crypto from 'node:crypto';
import type { Db } from 'mongodb';
import { getDb } from './mongo';
import { time24 } from '@/components/chat-admin/appointments';

/**
 * CRM contacts, shared with the live chat (server/chat/crm.mjs uses the same
 * collection and the same matching rule; keep the two in step).
 * A person is matched by phone number (digits only), or by email when there is no phone.
 */
export type LeadInput = {
  source: 'booking' | 'contact';
  name?: string;
  phone?: string;
  email?: string;
  clinic?: string;
  service?: string;
  date?: string;
  time?: string;
  message?: string;
  page?: string;
};

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max) : '');
export const phoneKey = (p: string) => {
  const d = p.replace(/\D/g, '');
  return d.length >= 7 ? d.slice(-9) : ''; // last 9 digits: ignores +971 / 0 prefixes
};

/**
 * Show the contact in the /crm console straight away: the console polls the chat's `events` feed
 * (server/chat/store.mjs). Best effort; the Contacts tab also loads everything when opened.
 */
async function tellConsole(db: Db, id: string) {
  try {
    const doc = await db.collection('contacts').findOne({ _id: id as never });
    if (!doc) return;
    const { _id, phoneKey: _p, emailKey: _e, ...rest } = doc; // eslint-disable-line @typescript-eslint/no-unused-vars
    await db.collection('events').insertOne({ to: 'admins', frame: { type: 'contact', contact: { id: String(_id), ...rest } }, at: new Date(), n: 0 });
  } catch (e) {
    console.error('[crm] Could not notify the console:', (e as Error).message);
  }
}

/** Save a website enquiry as a CRM contact (new, or added to the person's existing record). */
export async function saveLead(input: LeadInput) {
  const db = await getDb();
  if (!db) return { saved: false as const, reason: 'MONGODB_URI is not set' };
  const contacts = db.collection('contacts');

  const name = clean(input.name, 80);
  const phone = clean(input.phone, 30);
  const email = clean(input.email, 120).toLowerCase();
  const clinic = clean(input.clinic, 80);
  const service = clean(input.service, 80);
  const date = clean(input.date, 20);
  const time = time24(clean(input.time, 20));
  const message = clean(input.message, 2000);
  const pKey = phoneKey(phone);
  if (!pKey && !email) return { saved: false as const, reason: 'no phone or email' };

  const now = new Date().toISOString();
  const what = input.source === 'booking'
    ? `Booking request${service ? `: ${service}` : ''}${date ? ` on ${date}` : ''}${time ? ` at ${time}` : ''}${clinic ? ` (${clinic})` : ''}`
    : 'Contact form message';
  const activity = {
    id: crypto.randomUUID(),
    at: now,
    type: input.source,
    by: 'website',
    text: message ? `${what}\n“${message}”` : what,
  };

  const existing = await contacts.findOne(pKey ? { phoneKey: pKey } : { emailKey: email });
  if (existing) {
    // formPending: waits under "Website forms" in the inbox until staff mark it as done.
    const $set: Record<string, unknown> = { updatedAt: now, lastActivityAt: now, updatedBy: 'website', formPending: true, lastForm: input.source, formAt: now };
    if (message) $set.request = message.slice(0, 500);
    if (name && !existing.name) $set.name = name;
    if (phone && !existing.phone) { $set.phone = phone; $set.phoneKey = pKey; }
    if (email && !existing.email) { $set.email = email; $set.emailKey = email; }
    if (clinic) $set.clinic = clinic;
    if (service) $set.interest = service;
    if (input.source === 'booking' && (date || time)) {
      $set.appointment = { date, time, confirmed: false }; // until staff accept it
      if (!message) $set.request = '';
    }
    if (existing.status === 'lost') $set.status = 'new';
    await contacts.updateOne(
      { _id: existing._id },
      { $set, $addToSet: { sources: input.source }, $push: { activity: { $each: [activity], $slice: -300 } } } as never,
    );
    await tellConsole(db, String(existing._id));
    return { saved: true as const, id: String(existing._id), created: false };
  }

  const id = crypto.randomUUID();
  await contacts.insertOne({
    _id: id as never,
    name,
    phone,
    phoneKey: pKey,
    email,
    emailKey: email,
    clinic,
    interest: service,
    status: 'new',
    source: input.source,
    sources: [input.source],
    owner: null,
    followUpAt: null,
    appointment: input.source === 'booking' && (date || time) ? { date, time, confirmed: false } : null,
    request: message.slice(0, 500),
    formPending: true,
    lastForm: input.source,
    formAt: now,
    notes: '',
    tags: [],
    conversationId: null,
    page: clean(input.page, 200),
    createdAt: now,
    updatedAt: now,
    lastActivityAt: now,
    updatedBy: 'website',
    activity: [activity],
  });
  await tellConsole(db, id);
  return { saved: true as const, id, created: true };
}
