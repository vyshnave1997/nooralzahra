// Noor Alzahra live chat + CRM over plain HTTP, so it runs on Vercel (no WebSockets, no server memory).
//
//   Visitors (website widget)  GET  /api/chat/visitor?visitorId=…&lang=…&page=…&since=…   check for news
//                              POST /api/chat/visitor?(same)   { frame }                   send something
//   Staff (/crm console)       GET  /api/admin/live?since=…    POST /api/admin/live { frame }   (Bearer token)
//   REST                       /api/admin/*   ·   health: /api/chat/health
//
// Everything is in MongoDB: conversations, messages, and a short-lived `events` feed that browsers
// poll every few seconds (lib/chat.ts). Served by the Next.js route handlers in app/api/chat and
// app/api/admin, so `next dev`, `next start` and Vercel all run it the same way.

import crypto from 'node:crypto';
import * as bot from './bot.mjs';
import * as store from './store.mjs';
import * as crm from './crm.mjs';

const ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);
const SESSION_MS = (Number(process.env.SESSION_HOURS) || 12) * 3600_000;
const MAX_TEXT = 2000;
// Staff accounts allowed besides the main admin (the first owner).
const MAX_STAFF = Math.max(0, Number(process.env.MAX_STAFF) || 3);
// A visitor or staff member counts as online if their browser checked in this recently.
const ONLINE_MS = 30_000;
// The assistant "types" for this long before answering.
const BOT_DELAY_MS = 800;

// ---------------------------------------------------------------- helpers
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (v, max) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : '';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-z0-9._-]{3,32}$/i;

function cleanProfile(p, prev = {}) {
  const out = { name: '', phone: '', email: '', clinic: '', ...prev };
  if (!p || typeof p !== 'object') return out;
  if ('name' in p) out.name = clean(p.name, 80);
  if ('phone' in p) out.phone = clean(p.phone, 30);
  if ('email' in p) {
    const e = clean(p.email, 120);
    out.email = EMAIL_RE.test(e) ? e : '';
  }
  if ('clinic' in p) out.clinic = clean(p.clinic, 80);
  return out;
}

function findPhone(text) {
  const m = text.match(/\+?\d[\d\s().-]{6,}\d/);
  if (!m) return '';
  return m[0].replace(/[^\d+]/g, '').length >= 7 ? m[0].trim() : '';
}

// ---------------------------------------------------------------- start-up
let readyP = null;
let seededUser = null;

/** Connects to MongoDB, creates indexes and the first owner account. Runs once per server instance. */
function ready() {
  if (!readyP) {
    readyP = (async () => {
      const db = await store.ready();
      await crm.init(db);
      const seedUser = (process.env.ADMIN_USER || 'admin').toLowerCase();
      if (await store.seedOwner(seedUser, process.env.ADMIN_PASS || 'admin123')) {
        seededUser = seedUser;
        console.log(`[chat] Created owner account "${seedUser}". Sign in at /crm and change the password.`);
      }
      return db;
    })().catch((e) => {
      readyP = null;
      throw e;
    });
  }
  return readyP;
}

/** For the local server's start-up banner (server.mjs). */
export async function status() {
  const db = await ready();
  return { db: db.databaseName, chats: await store.countConversations(), seeded: seededUser, origins: ORIGINS };
}

// ---------------------------------------------------------------- one request's output
/**
 * Collects what a request sends out: events for other browsers (written to MongoDB in one go),
 * direct replies (returned in the response) and work to finish after the response (bot replies).
 */
class Out {
  constructor() {
    this.events = [];
    this.replies = [];
    this.tasks = [];
  }
  toVisitor(id, frame) { this.events.push({ to: `v:${id}`, frame }); }
  toAdmins(frame) { this.events.push({ to: 'admins', frame }); }
  reply(frame) { this.replies.push(frame); }
  later(fn) { this.tasks.push(fn); }
  async flush() {
    const list = this.events.splice(0);
    // Only the latest summary of each conversation matters.
    const lastConv = new Map();
    list.forEach((e, i) => e.frame.type === 'conversation' && lastConv.set(e.frame.conversation.id, i));
    await store.pushEvents(list.filter((e, i) => e.frame.type !== 'conversation' || lastConv.get(e.frame.conversation.id) === i));
  }
}

// ---------------------------------------------------------------- conversations
const isOnline = (c) => !!c.lastSeen && Date.now() - Date.parse(c.lastSeen) < ONLINE_MS;
const summary = (c) => ({ ...c, online: isOnline(c) });

/** Saves changed fields (and counters) atomically, then tells the console. */
async function patch(out, c, set = {}, inc = null) {
  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (inc) update.$inc = inc;
  if (!update.$set && !update.$inc) return c;
  const fresh = await store.updateConversation(c.id, update);
  if (!fresh) return c;
  Object.assign(c, fresh);
  out.toAdmins({ type: 'conversation', conversation: summary(c) });
  return c;
}

async function ensureConv(v) {
  const c = await store.getConversation(v.id);
  if (c) return c;
  return store.insertConversation({
    id: v.id,
    profile: cleanProfile(null),
    lang: v.lang,
    page: v.page,
    userAgent: v.ua,
    createdAt: now(),
    updatedAt: now(),
    lastSeen: now(),
    status: 'open',
    unread: 0,
    adminReadAt: null,
    visitorReadAt: null,
    notes: '',
    assignedTo: null,
    ackSent: false,
    hasAdminReply: false,
    messageCount: 0,
    last: null,
  });
}

async function addMessage(out, c, from, text, extra = {}) {
  const m = { id: uid(), from, text, at: now(), ...extra };
  await store.addMessage(c.id, m);
  const set = { updatedAt: m.at, last: { from, text: text.slice(0, 160), at: m.at } };
  const inc = { messageCount: 1 };
  if (from === 'admin') set.hasAdminReply = true;
  if (from === 'visitor') {
    inc.unread = 1;
    if (c.status === 'closed') {
      set.status = 'open';
      out.toVisitor(c.id, { type: 'status', status: 'open' });
    }
  }
  out.toVisitor(c.id, { type: 'message', message: m });
  out.toAdmins({ type: 'message', visitorId: c.id, message: m });
  await patch(out, c, set, inc);
  return m;
}

// The assistant answers until a staff member has replied in the conversation.
const botActive = async (c) => (await store.getSettings()).autoReply && !c.hasAdminReply;

/** Shows "typing…" now and posts the answer just after the response (on Vercel via `after`). */
function botSay(out, c, text, quickReplies, extra = {}) {
  out.toVisitor(c.id, { type: 'typing', from: 'bot' });
  const id = c.id;
  out.later(async () => {
    await sleep(BOT_DELAY_MS);
    const fresh = await store.getConversation(id);
    if (!fresh) return; // deleted meanwhile
    const o = new Out();
    await addMessage(o, fresh, 'bot', text, { ...(quickReplies ? { quickReplies } : {}), ...extra });
    await o.flush();
  });
}

/** Answer a topic. "book" comes with a date/time picker in the widget (kind: 'booking'). */
function botAnswer(out, c, id) {
  const text = bot.quickAnswer(c.lang, id);
  if (text) botSay(out, c, text, null, id === 'book' ? { kind: 'booking' } : {});
  return !!text;
}

// ---- appointment requests from the widget's picker (Dubai time) ----
const DUBAI_MS = 4 * 3600_000;
const dubaiNow = () => new Date(Date.now() + DUBAI_MS).toISOString(); // "YYYY-MM-DDTHH:MM…" in Dubai
const OPEN_FROM = '10:00';
const LAST_SLOT = '22:00';
const BOOK_DAYS = 60;

/** Visitor picks: must be a free slot from now on, within opening hours and the next BOOK_DAYS days. */
function cleanBooking(f) {
  const date = typeof f.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.date) ? f.date : '';
  const time = typeof f.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(f.time) ? f.time : '';
  if (!date || !time || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return null;
  const nowD = dubaiNow();
  const today = nowD.slice(0, 10);
  const last = new Date(Date.parse(`${today}T00:00:00Z`) + BOOK_DAYS * 86400_000).toISOString().slice(0, 10);
  if (date < today || date > last) return null;
  if (time < OPEN_FROM || time > LAST_SLOT) return null;
  if (date === today && time <= nowD.slice(11, 16)) return null;
  return { date, time, service: clean(f.service, 80) };
}

/** Runs a CRM update and tells the console about the contact. CRM trouble never breaks the chat. */
async function crmUpdate(out, label, work) {
  try {
    const contact = await work;
    if (contact) out.toAdmins({ type: 'contact', contact });
  } catch (e) {
    console.error(`[crm] ${label} failed:`, e.message);
  }
}

async function markRead(out, c) {
  const at = now();
  out.toVisitor(c.id, { type: 'read', at });
  await patch(out, c, { unread: 0, adminReadAt: at });
}

// ---------------------------------------------------------------- visitors
function visitorOf(url, request) {
  const id = url.searchParams.get('visitorId') || '';
  if (!/^[\w-]{6,100}$/.test(id)) return null;
  const lang = url.searchParams.get('lang');
  return {
    id,
    lang: bot.LANGS.includes(lang) ? lang : 'en',
    page: clean(url.searchParams.get('page') || '', 200),
    ua: clean(request.headers.get('user-agent') || '', 300),
  };
}

/** What a visitor's widget gets when it checks in. The first check (no `since`) also gets the history. */
async function visitorPoll(out, v, since) {
  const cursor = Date.now();
  const c = await store.getConversation(v.id);
  const frames = [];
  let events = [];
  if (!since) {
    if (c) await patch(out, c, { lastSeen: now(), lang: v.lang });
    frames.push({
      type: 'history',
      messages: c ? await store.history(v.id) : [],
      profile: c?.profile || null,
      status: c?.status || 'open',
      adminReadAt: c?.adminReadAt || null,
    });
  } else {
    events = await store.eventsFor(`v:${v.id}`, since);
    if (c && (!c.lastSeen || cursor - Date.parse(c.lastSeen) > 10_000)) {
      // Quietly, unless they had dropped off: then the console should show them online again.
      if (isOnline(c)) await store.touchConversation(c.id, { lastSeen: now() });
      else await patch(out, c, { lastSeen: now() });
    }
  }
  frames.push({ type: 'presence', agents: (await store.onlineStaff(ONLINE_MS)).length });
  return { cursor, events, frames };
}

// Best-effort flood guard (per server instance): 15 frames per 10 s per visitor.
const hits = new Map();
function rateLimited(id) {
  const t = Date.now();
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(id) || []).filter((x) => t - x < 10_000);
  list.push(t);
  hits.set(id, list);
  return list.length > 15;
}

async function handleVisitor(out, v, f) {
  const existing = await store.getConversation(v.id);
  switch (f.type) {
    case 'profile': {
      if (rateLimited(v.id)) return out.reply({ type: 'error', code: 'rate' });
      const c = await ensureConv(v);
      const first = !c.profile.name && !c.profile.phone;
      const set = { profile: cleanProfile(f, c.profile) };
      if (f.page) set.page = clean(f.page, 200);
      await patch(out, c, set);
      out.toVisitor(c.id, { type: 'profile', profile: c.profile });
      await crmUpdate(out, 'Chat contact', crm.fromChat(c));
      // First stage done: start the conversation.
      const opening = clean(f.message, MAX_TEXT);
      if (opening) {
        await addMessage(out, c, 'visitor', opening, { page: c.page });
        if (await botActive(c)) {
          await patch(out, c, { ackSent: true });
          const topic = bot.keywordId(opening);
          if (!(topic && botAnswer(out, c, topic))) botSay(out, c, bot.ack(c.lang));
        }
      } else if (first && c.messageCount === 0 && (await botActive(c))) {
        const w = bot.welcome(c.lang, c.profile.name.split(' ')[0]);
        botSay(out, c, w.text, w.quickReplies);
      }
      return;
    }
    case 'message': {
      const text = clean(f.text, MAX_TEXT);
      if (!text) return;
      if (rateLimited(v.id)) return out.reply({ type: 'error', code: 'rate' });
      const c = await ensureConv(v);
      const set = {};
      if (f.page) set.page = clean(f.page, 200);
      if (!c.profile.phone) {
        const phone = findPhone(text);
        if (phone) set['profile.phone'] = phone;
      }
      await patch(out, c, set);
      await addMessage(out, c, 'visitor', text, { page: c.page });
      if (await botActive(c)) {
        const topic = bot.keywordId(text);
        if (topic && botAnswer(out, c, topic)) { /* answered */ }
        else if (!c.ackSent) {
          await patch(out, c, { ackSent: true });
          botSay(out, c, bot.ack(c.lang));
        }
      }
      return;
    }
    case 'quick_reply': {
      if (!bot.QUICK_IDS.includes(f.id)) return;
      if (rateLimited(v.id)) return out.reply({ type: 'error', code: 'rate' });
      const c = await ensureConv(v);
      await addMessage(out, c, 'visitor', bot.quickLabel(c.lang, f.id), { page: c.page });
      if ((await store.getSettings()).autoReply) botAnswer(out, c, f.id);
      return;
    }
    case 'booking': {
      if (rateLimited(v.id)) return out.reply({ type: 'error', code: 'rate' });
      const b = cleanBooking(f);
      if (!b) return out.reply({ type: 'error', code: 'booking' });
      const c = await ensureConv(v);
      await patch(out, c, { booking: { ...b, status: 'requested', requestedAt: now() } });
      await addMessage(out, c, 'visitor', bot.bookingSummary(c.lang, b.date, b.time, b.service), { page: c.page, kind: 'booking_request', booking: b });
      // Always confirm: the visitor took an explicit step, even if staff already joined.
      botSay(out, c, bot.bookingDone(c.lang, b.date, b.time, b.service));
      await crmUpdate(out, 'Chat booking', crm.bookingFromChat(c, b));
      return;
    }
    case 'typing':
      if (existing) out.toAdmins({ type: 'typing', visitorId: existing.id });
      return;
    case 'lang':
      if (!bot.LANGS.includes(f.lang)) return;
      if (existing && existing.lang !== f.lang) await patch(out, existing, { lang: f.lang });
      return;
    case 'page':
      if (existing) await patch(out, existing, { page: clean(f.page, 200), lastSeen: now() });
      return;
    case 'read':
      if (existing) {
        const at = now();
        out.toAdmins({ type: 'read', visitorId: existing.id, by: 'visitor', at });
        await patch(out, existing, { visitorReadAt: at });
      }
      return;
    default:
      return;
  }
}

// ---------------------------------------------------------------- staff
/** What the console gets when it checks in. The first check (no `since`) gets everything. */
async function adminPoll(out, me, since) {
  const cursor = Date.now();
  await store.touchStaff(me.username, me.name);
  const staff = await store.onlineStaff(ONLINE_MS);
  const frames = [];
  let events = [];
  if (!since) {
    frames.push({
      type: 'init',
      user: { username: me.username, name: me.name, role: me.role },
      settings: await store.getSettings(),
      conversations: (await store.listConversations()).map(summary),
      staff,
    });
  } else {
    events = await store.eventsFor('admins', since);
    frames.push({ type: 'agents', count: staff.length, staff });
    frames.push({ type: 'online', ids: await store.onlineVisitorIds(ONLINE_MS) });
  }
  return { cursor, events, frames };
}

// ---- appointment changes made by staff (from a chat or from the Contacts tab) ----
function reopenSet(out, c) {
  if (c.status !== 'closed') return {};
  out.toVisitor(c.id, { type: 'status', status: 'open' });
  return { status: 'open' };
}

/** Confirm (or move) the chat's appointment and tell the visitor in their language. */
async function confirmInChat(out, c, b, by) {
  const prev = c.booking;
  const moved = prev?.status === 'confirmed' && (prev.date !== b.date || prev.time !== b.time);
  await patch(out, c, {
    ...reopenSet(out, c),
    booking: { ...b, status: 'confirmed', requestedAt: prev?.requestedAt || null, confirmedAt: now(), confirmedBy: by },
  });
  await addMessage(out, c, 'admin', bot.bookingConfirmed(c.lang, b.date, b.time, b.service, c.profile.clinic, moved), { by, kind: 'booking_confirmed', booking: b });
}

/** Cancel the chat's appointment, tell the visitor, and optionally offer the picker again. */
async function cancelInChat(out, c, reason, offerNew, by, fallback = null) {
  const b = c.booking && c.booking.status !== 'cancelled' ? c.booking : fallback;
  if (!b) return;
  await patch(out, c, { ...reopenSet(out, c), booking: { ...b, status: 'cancelled', cancelledAt: now(), cancelledBy: by, reason } });
  await addMessage(out, c, 'admin', bot.bookingCancelled(c.lang, b.date, b.time, reason), { by, kind: 'booking_cancelled', booking: { date: b.date, time: b.time, service: b.service || '' } });
  if (offerNew) botSay(out, c, bot.bookingRebook(c.lang), null, { kind: 'booking' });
}

async function handleAdmin(out, me, f) {
  const by = me.name || me.username;
  if (f.type === 'settings') {
    const settings = typeof f.autoReply === 'boolean' ? await store.saveSettings({ autoReply: f.autoReply }) : await store.getSettings();
    return out.toAdmins({ type: 'settings', settings });
  }
  const c = typeof f.visitorId === 'string' ? await store.getConversation(f.visitorId) : null;
  if (!c) return out.reply({ type: 'error', code: 'not_found', visitorId: f.visitorId });

  switch (f.type) {
    case 'open':
      out.reply({ type: 'history', visitorId: c.id, messages: await store.history(c.id) });
      await markRead(out, c);
      return;
    case 'read':
      await markRead(out, c);
      return;
    case 'message': {
      const text = clean(f.text, MAX_TEXT);
      if (!text) return;
      const set = reopenSet(out, c);
      if (!c.assignedTo) set.assignedTo = me.username;
      await patch(out, c, set);
      await addMessage(out, c, 'admin', text, { by });
      await markRead(out, c);
      return;
    }
    case 'typing':
      out.toVisitor(c.id, { type: 'typing', from: 'admin' });
      return;
    case 'status':
      if (f.status !== 'open' && f.status !== 'closed') return;
      if (c.status === f.status) return;
      out.toVisitor(c.id, { type: 'status', status: f.status });
      await patch(out, c, { status: f.status });
      if (f.status === 'closed') await addMessage(out, c, 'bot', bot.closedNotice(c.lang), { kind: 'closed' });
      return;
    case 'assign':
      await patch(out, c, { assignedTo: typeof f.username === 'string' && f.username ? clean(f.username, 32) : null });
      return;
    case 'confirm_booking': {
      const b = cleanBooking(f); // same rules as the visitor picker
      if (!b) return out.reply({ type: 'error', code: 'booking', visitorId: c.id });
      if (!c.assignedTo) await patch(out, c, { assignedTo: me.username });
      await confirmInChat(out, c, b, by);
      await markRead(out, c);
      await crmUpdate(out, 'Confirm booking', crm.confirmBookingFromChat(c, b, by));
      return;
    }
    case 'cancel_booking': {
      const b = c.booking;
      if (!b || b.status === 'cancelled') return out.reply({ type: 'error', code: 'booking_cancel', visitorId: c.id });
      const reason = clean(f.reason, 300);
      await cancelInChat(out, c, reason, !!f.offerNew, by);
      await markRead(out, c);
      await crmUpdate(out, 'Cancel booking', crm.cancelBookingFromChat(c, { date: b.date, time: b.time }, reason, by));
      return;
    }
    case 'notes':
      await patch(out, c, { notes: clean(f.notes, 4000) });
      return;
    case 'profile':
      await patch(out, c, { profile: cleanProfile(f.profile, c.profile) });
      out.toVisitor(c.id, { type: 'profile', profile: c.profile });
      await crmUpdate(out, 'Chat contact', crm.fromChat(c));
      return;
    case 'delete':
      await store.deleteConversation(c.id);
      out.toVisitor(c.id, { type: 'reset' });
      out.toAdmins({ type: 'removed', visitorId: c.id });
      return;
    default:
      return;
  }
}

// ---------------------------------------------------------------- http
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function readBody(request) {
  const text = await request.text().catch(() => '');
  if (text.length > 20_000) return {};
  try {
    const v = JSON.parse(text || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

const bearer = (request) => (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
const clientIp = (request) =>
  (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'local';
const frameOf = (body) => (body.frame && typeof body.frame === 'object' && typeof body.frame.type === 'string' ? body.frame : null);

async function route(request, out) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/$/, '');
  const method = request.method;

  if (p === '/api/chat/health') {
    return json(200, { ok: true, staffOnline: (await store.onlineStaff(ONLINE_MS)).length });
  }

  // ---------- website widget ----------
  if (p === '/api/chat/visitor' && (method === 'GET' || method === 'POST')) {
    const v = visitorOf(url, request);
    if (!v) return json(400, { error: 'bad visitorId' });
    if (method === 'GET') return json(200, await visitorPoll(out, v, Number(url.searchParams.get('since')) || 0));
    const f = frameOf(await readBody(request));
    if (f) await handleVisitor(out, v, f);
    return json(200, { frames: out.replies });
  }

  if (p === '/api/admin/login' && method === 'POST') {
    const ip = clientIp(request);
    if (await store.loginBlocked(ip)) return json(429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const body = await readBody(request);
    const username = clean(body.username, 32);
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
    const admin = username && password ? await store.verifyLogin(username, password) : null;
    if (!admin) {
      await store.loginFailed(ip);
      return json(401, { error: 'Wrong username or password.' });
    }
    await store.loginOk(ip);
    const token = await store.createSession(admin.username, SESSION_MS);
    return json(200, { token, user: { username: admin.username, name: admin.name, role: admin.role }, expiresIn: SESSION_MS });
  }

  // Everything below needs a signed-in staff member.
  if (!p.startsWith('/api/admin/')) return json(404, { error: 'Not found' });
  const token = bearer(request);
  const me = await store.getSession(token);
  if (!me) return json(401, { error: 'Not signed in.' });
  const isOwner = me.role === 'owner';
  const by = me.name || me.username;

  // ---------- live console ----------
  if (p === '/api/admin/live' && method === 'GET') {
    return json(200, await adminPoll(out, me, Number(url.searchParams.get('since')) || 0));
  }
  if (p === '/api/admin/live' && method === 'POST') {
    const f = frameOf(await readBody(request));
    if (f) await handleAdmin(out, me, f);
    return json(200, { frames: out.replies });
  }

  if (p === '/api/admin/me' && method === 'GET') {
    return json(200, { user: { username: me.username, name: me.name, role: me.role } });
  }

  if (p === '/api/admin/logout' && method === 'POST') {
    await store.deleteSession(token);
    await store.dropStaff(me.username);
    return json(200, { ok: true });
  }

  if (p === '/api/admin/password' && method === 'POST') {
    const body = await readBody(request);
    if (!(await store.checkOwnPassword(me.username, String(body.current || '')))) {
      return json(400, { error: 'Your current password is not correct.' });
    }
    const next = String(body.next || '');
    if (next.length < 8) return json(400, { error: 'Use at least 8 characters for the new password.' });
    await store.updateAdmin(me.username, { password: next });
    return json(200, { ok: true });
  }

  if (p === '/api/admin/admins' && method === 'GET') {
    return json(200, { admins: await store.listAdmins(), maxStaff: MAX_STAFF });
  }

  if (p === '/api/admin/admins' && method === 'POST') {
    if (!isOwner) return json(403, { error: 'Only owners can add staff accounts.' });
    const body = await readBody(request);
    const username = clean(body.username, 32).toLowerCase();
    const name = clean(body.name, 60);
    const role = body.role === 'owner' ? 'owner' : 'agent';
    const password = String(body.password || '');
    if (!USERNAME_RE.test(username)) return json(400, { error: 'Username: 3 to 32 letters, numbers, dots, dashes or underscores.' });
    if (password.length < 8) return json(400, { error: 'Use at least 8 characters for the password.' });
    if ((await store.countAdmins()) >= MAX_STAFF + 1) {
      return json(400, { error: `You can have up to ${MAX_STAFF} staff accounts. Delete one to add another.` });
    }
    try {
      return json(201, { admin: await store.createAdmin({ username, name, role, password }) });
    } catch (e) {
      return json(400, { error: e.message });
    }
  }

  const m = p.match(/^\/api\/admin\/admins\/([^/]+)$/);
  if (m && (method === 'PATCH' || method === 'DELETE')) {
    if (!isOwner) return json(403, { error: 'Only owners can change staff accounts.' });
    const username = decodeURIComponent(m[1]);
    const target = await store.getAdmin(username);
    if (!target) return json(404, { error: 'No such account.' });

    if (method === 'DELETE') {
      if (username === me.username) return json(400, { error: 'You can’t delete your own account.' });
      if (target.role === 'owner' && (await store.countOwners()) <= 1) return json(400, { error: 'Keep at least one owner.' });
      await store.deleteAdmin(username);
      store.forgetSessionsOf(username);
      return json(200, { ok: true });
    }

    const body = await readBody(request);
    const patchFields = {};
    if (typeof body.name === 'string') patchFields.name = clean(body.name, 60) || username;
    if (body.role === 'owner' || body.role === 'agent') {
      if (target.role === 'owner' && body.role === 'agent' && (await store.countOwners()) <= 1) {
        return json(400, { error: 'Keep at least one owner.' });
      }
      patchFields.role = body.role;
    }
    if (typeof body.password === 'string' && body.password) {
      if (body.password.length < 8) return json(400, { error: 'Use at least 8 characters for the password.' });
      patchFields.password = body.password;
    }
    const admin = await store.updateAdmin(username, patchFields);
    store.forgetSessionsOf(username);
    return json(200, { admin });
  }

  // ---------- CRM ----------
  if (p === '/api/admin/contacts' && method === 'GET') {
    return json(200, { contacts: await crm.list(), statuses: crm.STATUSES, sources: crm.SOURCES });
  }
  if (p === '/api/admin/contacts' && method === 'POST') {
    try {
      const contact = await crm.create(await readBody(request), by);
      out.toAdmins({ type: 'contact', contact });
      return json(201, { contact });
    } catch (e) {
      return json(400, { error: e.message });
    }
  }
  // Appointment actions from the Contacts tab. With notify, the patient is told in their chat (if they have one).
  const am = p.match(/^\/api\/admin\/contacts\/([\w-]+)\/appointment(\/cancel)?$/);
  if (am && method === 'POST') {
    const id = am[1];
    const body = await readBody(request);
    const before = await crm.get(id);
    if (!before) return json(404, { error: 'No such contact.' });
    const conv = before.conversationId ? await store.getConversation(before.conversationId) : null;
    let contact;
    if (am[2]) {
      if (!before.appointment && !(conv?.booking && conv.booking.status !== 'cancelled')) return json(400, { error: 'There is no appointment to cancel.' });
      const reason = clean(body.reason, 300);
      if (conv && body.notify) await cancelInChat(out, conv, reason, !!body.offerNew, by, before.appointment);
      else if (conv?.booking && conv.booking.status !== 'cancelled') {
        await patch(out, conv, { booking: { ...conv.booking, status: 'cancelled', cancelledAt: now(), cancelledBy: by, reason } });
      }
      contact = await crm.clearAppointment(id, reason, by);
    } else {
      const b = cleanBooking(body);
      if (!b) return json(400, { error: 'Pick a day and time from now on, between 10:00 am and 10:00 pm.' });
      if (conv && body.notify) await confirmInChat(out, conv, b, by);
      else if (conv) {
        // Keep the chat's booking card in sync without messaging the patient.
        await patch(out, conv, { booking: { ...b, status: 'confirmed', requestedAt: conv.booking?.requestedAt || null, confirmedAt: now(), confirmedBy: by } });
      }
      contact = await crm.setAppointment(id, b, by);
    }
    out.toAdmins({ type: 'contact', contact });
    return json(200, { contact, notified: !!(conv && body.notify) });
  }

  const cm = p.match(/^\/api\/admin\/contacts\/([\w-]+)(\/activity)?$/);
  if (cm) {
    const id = cm[1];
    if (cm[2] && method === 'POST') {
      const body = await readBody(request);
      try {
        const contact = await crm.addActivity(id, body.type, body.text, by);
        if (!contact) return json(404, { error: 'No such contact.' });
        out.toAdmins({ type: 'contact', contact });
        return json(200, { contact });
      } catch (e) {
        return json(400, { error: e.message });
      }
    }
    if (!cm[2] && method === 'GET') {
      const contact = await crm.get(id);
      return contact ? json(200, { contact }) : json(404, { error: 'No such contact.' });
    }
    if (!cm[2] && method === 'PATCH') {
      const contact = await crm.update(id, await readBody(request), by);
      if (!contact) return json(404, { error: 'No such contact.' });
      out.toAdmins({ type: 'contact', contact });
      return json(200, { contact });
    }
    if (!cm[2] && method === 'DELETE') {
      if (!isOwner) return json(403, { error: 'Only owners can delete contacts.' });
      if (!(await crm.remove(id))) return json(404, { error: 'No such contact.' });
      out.toAdmins({ type: 'contact_removed', id });
      return json(200, { ok: true });
    }
  }

  if (p === '/api/admin/export' && method === 'GET') {
    const messages = await store.allMessages();
    const byConv = new Map();
    for (const { conversationId, _id, ...rest } of messages) {
      if (!byConv.has(conversationId)) byConv.set(conversationId, []);
      byConv.get(conversationId).push({ id: _id, ...rest });
    }
    const conversations = (await store.allConversations()).map((c) => ({ ...c, messages: byConv.get(c.id) || [] }));
    return json(200, { exportedAt: now(), conversations });
  }

  return json(404, { error: 'Not found' });
}

function corsHeaders(request) {
  const origin = request.headers.get('origin');
  if (!origin || (ORIGINS.length && !ORIGINS.includes(origin.replace(/\/$/, '')))) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  };
}

/**
 * Answers a chat / CRM request (a web Request → Response).
 * `defer(fn)` runs work after the response is sent (Next's `after`); without it the work is awaited first.
 */
export async function handle(request, { defer } = {}) {
  const cors = corsHeaders(request);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const out = new Out();
  let res;
  try {
    await ready();
    res = await route(request, out);
    await out.flush();
  } catch (e) {
    console.error('[chat] Request failed:', e);
    res = json(500, { error: 'Server error.' });
  }
  if (out.tasks.length) {
    const run = () => Promise.all(out.tasks.map((t) => t().catch((e) => console.error('[chat] Bot reply failed:', e.message))));
    if (defer) defer(run);
    else await run();
  }
  Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}
