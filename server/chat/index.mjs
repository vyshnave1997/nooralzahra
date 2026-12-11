// Noor Alzahra live chat + CRM (MongoDB), mounted inside the website's Node server (../../server.mjs).
//
//   Visitors (website widget)  ws(s)://SITE/ws?role=visitor&visitorId=…&lang=…
//   Staff (/crm console)       ws(s)://SITE/ws?role=admin&token=…   (token from POST /api/admin/login)
//   REST                       /api/admin/*   ·   health: /api/chat/health
//
// Settings come from .env.local (see .env.example), loaded by server.mjs before this file is imported.

import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import * as bot from './bot.mjs';
import * as store from './store.mjs';
import * as crm from './crm.mjs';

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || 'noorchat';
const ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);
const SESSION_MS = (Number(process.env.SESSION_HOURS) || 12) * 3600_000;
const MAX_TEXT = 2000;
// Staff accounts allowed besides the main admin (the first owner).
const MAX_STAFF = Math.max(0, Number(process.env.MAX_STAFF) || 3);

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not set. Add it to .env.local (see .env.example).');
}

// ---------------------------------------------------------------- helpers
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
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

// ---------------------------------------------------------------- sockets
const visitors = new Map(); // visitorId -> Set<ws>
const admins = new Set();

function sendTo(ws, frame) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(frame));
}
function toVisitor(id, frame) {
  visitors.get(id)?.forEach((ws) => sendTo(ws, frame));
}
function toAdmins(frame) {
  admins.forEach((ws) => sendTo(ws, frame));
}
function onlineStaff() {
  const seen = new Map();
  admins.forEach((ws) => seen.set(ws.user, ws.name));
  return [...seen].map(([username, name]) => ({ username, name }));
}
function broadcastPresence() {
  const staff = onlineStaff();
  const frame = { type: 'presence', agents: staff.length };
  visitors.forEach((set) => set.forEach((ws) => sendTo(ws, frame)));
  toAdmins({ type: 'agents', count: staff.length, staff });
}

// ---------------------------------------------------------------- conversations
function summary(c) {
  return { ...c, online: visitors.has(c.id) };
}
function changed(c) {
  store.saveConversation(c);
  toAdmins({ type: 'conversation', conversation: summary(c) });
}

function ensureConv(ws) {
  let c = store.conversations.get(ws.visitorId);
  if (!c) {
    c = {
      id: ws.visitorId,
      profile: cleanProfile(null),
      lang: ws.lang,
      page: ws.page || '',
      userAgent: ws.ua,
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
    };
    store.conversations.set(c.id, c);
  }
  return c;
}

function addMessage(c, from, text, extra = {}) {
  const m = { id: uid(), from, text, at: now(), ...extra };
  store.addMessage(c.id, m);
  c.updatedAt = m.at;
  c.messageCount += 1;
  c.last = { from, text: text.slice(0, 160), at: m.at };
  if (from === 'admin') c.hasAdminReply = true;
  if (from === 'visitor') {
    c.unread += 1;
    if (c.status === 'closed') {
      c.status = 'open';
      toVisitor(c.id, { type: 'status', status: 'open' });
    }
  }
  toVisitor(c.id, { type: 'message', message: m });
  toAdmins({ type: 'message', visitorId: c.id, message: m });
  changed(c);
  return m;
}

// The assistant answers until a staff member has replied in the conversation.
const botActive = (c) => store.settings.autoReply && !c.hasAdminReply;

function botSay(c, text, quickReplies, extra = {}) {
  toVisitor(c.id, { type: 'typing', from: 'bot' });
  setTimeout(() => {
    if (store.conversations.get(c.id) === c) addMessage(c, 'bot', text, { ...(quickReplies ? { quickReplies } : {}), ...extra });
  }, 700);
}

/** Answer a topic. "book" comes with a date/time picker in the widget (kind: 'booking'). */
function botAnswer(c, id) {
  const text = bot.quickAnswer(c.lang, id);
  if (text) botSay(c, text, null, id === 'book' ? { kind: 'booking' } : {});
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

/** Keep the CRM contact for this chat up to date. */
function syncContact(c) {
  crm.fromChat(c)
    .then((contact) => contact && toAdmins({ type: 'contact', contact }))
    .catch((e) => console.error('[crm] Chat contact failed:', e.message));
}

function markRead(c) {
  c.unread = 0;
  c.adminReadAt = now();
  toVisitor(c.id, { type: 'read', at: c.adminReadAt });
  changed(c);
}

// ---------------------------------------------------------------- visitor frames
async function onVisitor(ws, params, req) {
  const id = params.get('visitorId') || '';
  if (!/^[\w-]{6,100}$/.test(id)) return ws.close(4000, 'bad visitorId');
  ws.role = 'visitor';
  ws.visitorId = id;
  ws.lang = bot.LANGS.includes(params.get('lang')) ? params.get('lang') : 'en';
  ws.ua = clean(req.headers['user-agent'], 300);
  ws.times = [];
  if (!visitors.has(id)) visitors.set(id, new Set());
  visitors.get(id).add(ws);

  // Frames that arrive while history loads are handled afterwards, in order.
  const queue = [];
  let ready = false;
  ws.on('message', (raw) => {
    let f;
    try { f = JSON.parse(raw); } catch { return; }
    if (!f || typeof f.type !== 'string') return;
    if (ready) handleVisitor(ws, f);
    else queue.push(f);
  });
  ws.on('close', () => {
    const set = visitors.get(id);
    set?.delete(ws);
    if (set && set.size === 0) visitors.delete(id);
    const conv = store.conversations.get(id);
    if (conv) {
      conv.lastSeen = now();
      changed(conv);
    }
  });

  const c = store.conversations.get(id);
  if (c) {
    c.lastSeen = now();
    c.lang = ws.lang;
    changed(c);
  }
  let messages = [];
  try { if (c) messages = await store.history(id); } catch (e) { console.error('[chat] History failed:', e.message); }
  sendTo(ws, {
    type: 'history',
    messages,
    profile: c?.profile || null,
    status: c?.status || 'open',
    adminReadAt: c?.adminReadAt || null,
  });
  sendTo(ws, { type: 'presence', agents: onlineStaff().length });
  ready = true;
  queue.splice(0).forEach((f) => handleVisitor(ws, f));
}

function rateLimited(ws) {
  const t = Date.now();
  ws.times = ws.times.filter((x) => t - x < 10_000);
  ws.times.push(t);
  return ws.times.length > 15;
}

function handleVisitor(ws, f) {
  const existing = store.conversations.get(ws.visitorId);
  switch (f.type) {
    case 'profile': {
      if (rateLimited(ws)) return sendTo(ws, { type: 'error', code: 'rate' });
      const c = ensureConv(ws);
      const first = !c.profile.name && !c.profile.phone;
      c.profile = cleanProfile(f, c.profile);
      if (f.page) c.page = clean(f.page, 200);
      changed(c);
      toVisitor(c.id, { type: 'profile', profile: c.profile });
      syncContact(c);
      // First stage done: start the conversation.
      const opening = clean(f.message, MAX_TEXT);
      if (opening) {
        addMessage(c, 'visitor', opening, { page: c.page });
        if (botActive(c)) {
          c.ackSent = true;
          const topic = bot.keywordId(opening);
          if (!(topic && botAnswer(c, topic))) botSay(c, bot.ack(c.lang));
        }
      } else if (first && c.messageCount === 0 && botActive(c)) {
        const w = bot.welcome(c.lang, c.profile.name.split(' ')[0]);
        botSay(c, w.text, w.quickReplies);
      }
      return;
    }
    case 'message': {
      const text = clean(f.text, MAX_TEXT);
      if (!text) return;
      if (rateLimited(ws)) return sendTo(ws, { type: 'error', code: 'rate' });
      const c = ensureConv(ws);
      if (f.page) c.page = clean(f.page, 200);
      if (!c.profile.phone) {
        const phone = findPhone(text);
        if (phone) c.profile.phone = phone;
      }
      addMessage(c, 'visitor', text, { page: c.page });
      if (botActive(c)) {
        const topic = bot.keywordId(text);
        if (topic && botAnswer(c, topic)) { /* answered */ }
        else if (!c.ackSent) {
          c.ackSent = true;
          botSay(c, bot.ack(c.lang));
        }
      }
      return;
    }
    case 'quick_reply': {
      if (!bot.QUICK_IDS.includes(f.id)) return;
      if (rateLimited(ws)) return sendTo(ws, { type: 'error', code: 'rate' });
      const c = ensureConv(ws);
      addMessage(c, 'visitor', bot.quickLabel(c.lang, f.id), { page: c.page });
      if (store.settings.autoReply) botAnswer(c, f.id);
      return;
    }
    case 'booking': {
      if (rateLimited(ws)) return sendTo(ws, { type: 'error', code: 'rate' });
      const b = cleanBooking(f);
      if (!b) return sendTo(ws, { type: 'error', code: 'booking' });
      const c = ensureConv(ws);
      c.booking = { ...b, status: 'requested', requestedAt: now() };
      addMessage(c, 'visitor', bot.bookingSummary(c.lang, b.date, b.time, b.service), { page: c.page, kind: 'booking_request', booking: b });
      // Always confirm: the visitor took an explicit step, even if staff already joined.
      botSay(c, bot.bookingDone(c.lang, b.date, b.time, b.service));
      crm.bookingFromChat(c, b)
        .then((contact) => contact && toAdmins({ type: 'contact', contact }))
        .catch((e) => console.error('[crm] Chat booking failed:', e.message));
      return;
    }
    case 'typing':
      if (existing) toAdmins({ type: 'typing', visitorId: existing.id });
      return;
    case 'lang':
      if (!bot.LANGS.includes(f.lang)) return;
      ws.lang = f.lang;
      if (existing) {
        existing.lang = f.lang;
        changed(existing);
      }
      return;
    case 'page':
      ws.page = clean(f.page, 200);
      if (existing) {
        existing.page = ws.page;
        existing.lastSeen = now();
        changed(existing);
      }
      return;
    case 'read':
      if (existing) {
        existing.visitorReadAt = now();
        toAdmins({ type: 'read', visitorId: existing.id, by: 'visitor', at: existing.visitorReadAt });
        changed(existing);
      }
      return;
    default:
      return;
  }
}

// ---------------------------------------------------------------- staff frames
async function onAdmin(ws, params) {
  const token = params.get('token');
  const s = await store.getSession(token).catch(() => null);
  if (!s) return ws.close(4001, 'unauthorized');
  ws.role = 'admin';
  ws.user = s.username;
  ws.name = s.name;
  ws.staffRole = s.role;
  ws.token = token;
  admins.add(ws);

  const list = [...store.conversations.values()]
    .filter((c) => c.messageCount || c.profile.name || c.profile.phone)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .map(summary);
  sendTo(ws, {
    type: 'init',
    user: { username: s.username, name: s.name, role: s.role },
    settings: store.settings,
    conversations: list,
    staff: onlineStaff(),
  });
  broadcastPresence();

  ws.on('message', async (raw) => {
    let f;
    try { f = JSON.parse(raw); } catch { return; }
    if (!f || typeof f.type !== 'string') return;
    if (!(await store.getSession(ws.token).catch(() => null))) return ws.close(4001, 'session expired');
    handleAdmin(ws, f).catch((e) => console.error('[chat] Staff frame failed:', e.message));
  });
  ws.on('close', () => {
    admins.delete(ws);
    broadcastPresence();
  });
}

// ---- appointment changes made by staff (from a chat or from the Contacts tab) ----
function reopen(c) {
  if (c.status !== 'closed') return;
  c.status = 'open';
  toVisitor(c.id, { type: 'status', status: 'open' });
}

/** Confirm (or move) the chat's appointment and tell the visitor in their language. */
function confirmInChat(c, b, by) {
  reopen(c);
  const prev = c.booking;
  const moved = prev?.status === 'confirmed' && (prev.date !== b.date || prev.time !== b.time);
  c.booking = { ...b, status: 'confirmed', requestedAt: prev?.requestedAt || null, confirmedAt: now(), confirmedBy: by };
  addMessage(c, 'admin', bot.bookingConfirmed(c.lang, b.date, b.time, b.service, c.profile.clinic, moved), { by, kind: 'booking_confirmed', booking: b });
}

/** Cancel the chat's appointment, tell the visitor, and optionally offer the picker again. */
function cancelInChat(c, reason, offerNew, by, fallback = null) {
  const b = c.booking && c.booking.status !== 'cancelled' ? c.booking : fallback;
  if (!b) return;
  reopen(c);
  c.booking = { ...b, status: 'cancelled', cancelledAt: now(), cancelledBy: by, reason };
  addMessage(c, 'admin', bot.bookingCancelled(c.lang, b.date, b.time, reason), { by, kind: 'booking_cancelled', booking: { date: b.date, time: b.time, service: b.service || '' } });
  if (offerNew) botSay(c, bot.bookingRebook(c.lang), null, { kind: 'booking' });
}

async function handleAdmin(ws, f) {
  if (f.type === 'settings') {
    if (typeof f.autoReply === 'boolean') await store.saveSettings({ autoReply: f.autoReply });
    return toAdmins({ type: 'settings', settings: store.settings });
  }
  const c = store.conversations.get(f.visitorId);
  if (!c) return sendTo(ws, { type: 'error', code: 'not_found', visitorId: f.visitorId });

  switch (f.type) {
    case 'open':
      sendTo(ws, { type: 'history', visitorId: c.id, messages: await store.history(c.id) });
      markRead(c);
      return;
    case 'read':
      markRead(c);
      return;
    case 'message': {
      const text = clean(f.text, MAX_TEXT);
      if (!text) return;
      if (c.status === 'closed') {
        c.status = 'open';
        toVisitor(c.id, { type: 'status', status: 'open' });
      }
      if (!c.assignedTo) c.assignedTo = ws.user;
      addMessage(c, 'admin', text, { by: ws.name || ws.user });
      markRead(c);
      return;
    }
    case 'typing':
      toVisitor(c.id, { type: 'typing', from: 'admin' });
      return;
    case 'status':
      if (f.status !== 'open' && f.status !== 'closed') return;
      if (c.status === f.status) return;
      c.status = f.status;
      toVisitor(c.id, { type: 'status', status: c.status });
      if (c.status === 'closed') addMessage(c, 'bot', bot.closedNotice(c.lang), { kind: 'closed' });
      else changed(c);
      return;
    case 'assign':
      c.assignedTo = typeof f.username === 'string' && f.username ? clean(f.username, 32) : null;
      changed(c);
      return;
    case 'confirm_booking': {
      const b = cleanBooking(f); // same rules as the visitor picker
      if (!b) return sendTo(ws, { type: 'error', code: 'booking', visitorId: c.id });
      if (!c.assignedTo) c.assignedTo = ws.user;
      confirmInChat(c, b, ws.name || ws.user);
      markRead(c);
      crm.confirmBookingFromChat(c, b, ws.name || ws.user)
        .then((contact) => contact && toAdmins({ type: 'contact', contact }))
        .catch((e) => console.error('[crm] Confirm booking failed:', e.message));
      return;
    }
    case 'cancel_booking': {
      const b = c.booking;
      if (!b || b.status === 'cancelled') return sendTo(ws, { type: 'error', code: 'booking_cancel', visitorId: c.id });
      const by = ws.name || ws.user;
      const reason = clean(f.reason, 300);
      cancelInChat(c, reason, !!f.offerNew, by);
      markRead(c);
      crm.cancelBookingFromChat(c, { date: b.date, time: b.time }, reason, by)
        .then((contact) => contact && toAdmins({ type: 'contact', contact }))
        .catch((e) => console.error('[crm] Cancel booking failed:', e.message));
      return;
    }
    case 'notes':
      c.notes = clean(f.notes, 4000);
      changed(c);
      return;
    case 'profile':
      c.profile = cleanProfile(f.profile, c.profile);
      toVisitor(c.id, { type: 'profile', profile: c.profile });
      changed(c);
      syncContact(c);
      return;
    case 'delete':
      await store.deleteConversation(c.id);
      toVisitor(c.id, { type: 'reset' });
      toAdmins({ type: 'removed', visitorId: c.id });
      return;
    default:
      return;
  }
}

// ---------------------------------------------------------------- http
function allowedOrigin(origin) {
  if (!origin) return true;
  return ORIGINS.length === 0 || ORIGINS.includes(origin.replace(/\/$/, ''));
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 10_000) req.destroy();
    });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

const bearer = (req) => (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
const failures = new Map(); // ip -> { count, until }

function closeSocketsOf(username) {
  store.forgetSessionsOf(username);
  admins.forEach((ws) => ws.user === username && ws.close(4001, 'account changed'));
}

async function route(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;

  if (p === '/api/chat/health') {
    return json(res, 200, { ok: true, staffOnline: onlineStaff().length, visitorsOnline: visitors.size });
  }

  if (p === '/api/admin/login' && req.method === 'POST') {
    const ip = req.socket.remoteAddress || '?';
    const fail = failures.get(ip);
    if (fail && fail.count >= 5 && fail.until > Date.now()) {
      return json(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    }
    const body = await readBody(req);
    const username = clean(body.username, 32);
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
    const admin = username && password ? await store.verifyLogin(username, password) : null;
    if (!admin) {
      const count = fail && fail.until > Date.now() ? fail.count + 1 : 1;
      failures.set(ip, { count, until: Date.now() + 15 * 60_000 });
      return json(res, 401, { error: 'Wrong username or password.' });
    }
    failures.delete(ip);
    const token = await store.createSession(admin.username, SESSION_MS);
    return json(res, 200, { token, user: { username: admin.username, name: admin.name, role: admin.role }, expiresIn: SESSION_MS });
  }

  // Everything below needs a signed-in staff member.
  if (!p.startsWith('/api/admin/')) return json(res, 404, { error: 'Not found' });
  const token = bearer(req);
  const me = await store.getSession(token);
  if (!me) return json(res, 401, { error: 'Not signed in.' });
  const isOwner = me.role === 'owner';

  if (p === '/api/admin/me' && req.method === 'GET') {
    return json(res, 200, { user: { username: me.username, name: me.name, role: me.role } });
  }

  if (p === '/api/admin/logout' && req.method === 'POST') {
    await store.deleteSession(token);
    admins.forEach((ws) => ws.token === token && ws.close(4001, 'signed out'));
    return json(res, 200, { ok: true });
  }

  if (p === '/api/admin/password' && req.method === 'POST') {
    const body = await readBody(req);
    if (!(await store.checkOwnPassword(me.username, String(body.current || '')))) {
      return json(res, 400, { error: 'Your current password is not correct.' });
    }
    const next = String(body.next || '');
    if (next.length < 8) return json(res, 400, { error: 'Use at least 8 characters for the new password.' });
    await store.updateAdmin(me.username, { password: next });
    return json(res, 200, { ok: true });
  }

  if (p === '/api/admin/admins' && req.method === 'GET') {
    return json(res, 200, { admins: await store.listAdmins(), maxStaff: MAX_STAFF });
  }

  if (p === '/api/admin/admins' && req.method === 'POST') {
    if (!isOwner) return json(res, 403, { error: 'Only owners can add staff accounts.' });
    const body = await readBody(req);
    const username = clean(body.username, 32).toLowerCase();
    const name = clean(body.name, 60);
    const role = body.role === 'owner' ? 'owner' : 'agent';
    const password = String(body.password || '');
    if (!USERNAME_RE.test(username)) return json(res, 400, { error: 'Username: 3 to 32 letters, numbers, dots, dashes or underscores.' });
    if (password.length < 8) return json(res, 400, { error: 'Use at least 8 characters for the password.' });
    if ((await store.countAdmins()) >= MAX_STAFF + 1) {
      return json(res, 400, { error: `You can have up to ${MAX_STAFF} staff accounts. Delete one to add another.` });
    }
    try {
      return json(res, 201, { admin: await store.createAdmin({ username, name, role, password }) });
    } catch (e) {
      return json(res, 400, { error: e.message });
    }
  }

  const m = p.match(/^\/api\/admin\/admins\/([^/]+)$/);
  if (m && (req.method === 'PATCH' || req.method === 'DELETE')) {
    if (!isOwner) return json(res, 403, { error: 'Only owners can change staff accounts.' });
    const username = decodeURIComponent(m[1]);
    const target = await store.getAdmin(username);
    if (!target) return json(res, 404, { error: 'No such account.' });

    if (req.method === 'DELETE') {
      if (username === me.username) return json(res, 400, { error: 'You can’t delete your own account.' });
      if (target.role === 'owner' && (await store.countOwners()) <= 1) return json(res, 400, { error: 'Keep at least one owner.' });
      await store.deleteAdmin(username);
      closeSocketsOf(username);
      return json(res, 200, { ok: true });
    }

    const body = await readBody(req);
    const patch = {};
    if (typeof body.name === 'string') patch.name = clean(body.name, 60) || username;
    if (body.role === 'owner' || body.role === 'agent') {
      if (target.role === 'owner' && body.role === 'agent' && (await store.countOwners()) <= 1) {
        return json(res, 400, { error: 'Keep at least one owner.' });
      }
      patch.role = body.role;
    }
    if (typeof body.password === 'string' && body.password) {
      if (body.password.length < 8) return json(res, 400, { error: 'Use at least 8 characters for the password.' });
      patch.password = body.password;
    }
    const admin = await store.updateAdmin(username, patch);
    closeSocketsOf(username); // they reconnect with their new role/name
    return json(res, 200, { admin });
  }

  // ---------- CRM ----------
  if (p === '/api/admin/contacts' && req.method === 'GET') {
    return json(res, 200, { contacts: await crm.list(), statuses: crm.STATUSES, sources: crm.SOURCES });
  }
  if (p === '/api/admin/contacts' && req.method === 'POST') {
    try {
      const contact = await crm.create(await readBody(req), me.name || me.username);
      toAdmins({ type: 'contact', contact });
      return json(res, 201, { contact });
    } catch (e) {
      return json(res, 400, { error: e.message });
    }
  }
  // Appointment actions from the Contacts tab. With notify, the patient is told in their chat (if they have one).
  const am = p.match(/^\/api\/admin\/contacts\/([\w-]+)\/appointment(\/cancel)?$/);
  if (am && req.method === 'POST') {
    const id = am[1];
    const body = await readBody(req);
    const by = me.name || me.username;
    const before = await crm.get(id);
    if (!before) return json(res, 404, { error: 'No such contact.' });
    const conv = before.conversationId ? store.conversations.get(before.conversationId) : null;
    let contact;
    if (am[2]) {
      if (!before.appointment && !(conv?.booking && conv.booking.status !== 'cancelled')) return json(res, 400, { error: 'There is no appointment to cancel.' });
      const reason = clean(body.reason, 300);
      if (conv && body.notify) cancelInChat(conv, reason, !!body.offerNew, by, before.appointment);
      else if (conv?.booking && conv.booking.status !== 'cancelled') {
        conv.booking = { ...conv.booking, status: 'cancelled', cancelledAt: now(), cancelledBy: by, reason };
        changed(conv);
      }
      contact = await crm.clearAppointment(id, reason, by);
    } else {
      const b = cleanBooking(body);
      if (!b) return json(res, 400, { error: 'Pick a day and time from now on, between 10:00 am and 10:00 pm.' });
      if (conv && body.notify) confirmInChat(conv, b, by);
      else if (conv) {
        // Keep the chat's booking card in sync without messaging the patient.
        conv.booking = { ...b, status: 'confirmed', requestedAt: conv.booking?.requestedAt || null, confirmedAt: now(), confirmedBy: by };
        changed(conv);
      }
      contact = await crm.setAppointment(id, b, by);
    }
    toAdmins({ type: 'contact', contact });
    return json(res, 200, { contact, notified: !!(conv && body.notify) });
  }

  const cm = p.match(/^\/api\/admin\/contacts\/([\w-]+)(\/activity)?$/);
  if (cm) {
    const id = cm[1];
    if (cm[2] && req.method === 'POST') {
      const body = await readBody(req);
      try {
        const contact = await crm.addActivity(id, body.type, body.text, me.name || me.username);
        if (!contact) return json(res, 404, { error: 'No such contact.' });
        toAdmins({ type: 'contact', contact });
        return json(res, 200, { contact });
      } catch (e) {
        return json(res, 400, { error: e.message });
      }
    }
    if (!cm[2] && req.method === 'GET') {
      const contact = await crm.get(id);
      return contact ? json(res, 200, { contact }) : json(res, 404, { error: 'No such contact.' });
    }
    if (!cm[2] && req.method === 'PATCH') {
      const contact = await crm.update(id, await readBody(req), me.name || me.username);
      if (!contact) return json(res, 404, { error: 'No such contact.' });
      toAdmins({ type: 'contact', contact });
      return json(res, 200, { contact });
    }
    if (!cm[2] && req.method === 'DELETE') {
      if (!isOwner) return json(res, 403, { error: 'Only owners can delete contacts.' });
      if (!(await crm.remove(id))) return json(res, 404, { error: 'No such contact.' });
      toAdmins({ type: 'contact_removed', id });
      return json(res, 200, { ok: true });
    }
  }

  if (p === '/api/admin/export' && req.method === 'GET') {
    const messages = await store.allMessages();
    const byConv = new Map();
    for (const { conversationId, _id, ...rest } of messages) {
      if (!byConv.has(conversationId)) byConv.set(conversationId, []);
      byConv.get(conversationId).push({ id: _id, ...rest });
    }
    const conversations = [...store.conversations.values()].map((c) => ({ ...c, messages: byConv.get(c.id) || [] }));
    return json(res, 200, { exportedAt: now(), conversations });
  }

  return json(res, 404, { error: 'Not found' });
}

// ---------------------------------------------------------------- mount
/** Paths this module answers; everything else goes to Next.js. */
const isChatPath = (p) => p.startsWith('/api/admin/') || p === '/api/chat/health';

/** Handles chat/CRM HTTP requests. Returns false when the request is not ours. */
export function handleRequest(req, res) {
  const p = new URL(req.url, 'http://x').pathname;
  if (!isChatPath(p)) return false;
  const origin = req.headers.origin;
  if (origin && allowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return true;
  }
  route(req, res).catch((e) => {
    console.error('[chat] Request failed:', e);
    if (!res.headersSent) json(res, 500, { error: 'Server error.' });
  });
  return true;
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });

/** Takes over WebSocket upgrades for /ws. Returns false for anything else (e.g. Next's dev reload socket). */
export function handleUpgrade(req, socket, head) {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/ws') return false;
  if (!allowedOrigin(req.headers.origin)) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
    socket.destroy();
    return true;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });
    const run = url.searchParams.get('role') === 'admin' ? onAdmin(ws, url.searchParams) : onVisitor(ws, url.searchParams, req);
    run.catch((e) => {
      console.error('[chat] Connection failed:', e.message);
      ws.close(1011, 'server error');
    });
  });
  return true;
}

let sweeper = null;

/**
 * Connects to MongoDB, seeds the first owner and starts the CRM watcher. Call once before serving.
 * Returns a summary for the startup banner (server.mjs prints it).
 */
export async function startChat() {
  const dbName = await store.connect(MONGODB_URI, MONGODB_DB);
  await crm.init(store.database);
  const mode = crm.watchWebsite((contact) => toAdmins({ type: 'contact', contact }));

  const seedUser = (process.env.ADMIN_USER || 'admin').toLowerCase();
  const seeded = await store.seedOwner(seedUser, process.env.ADMIN_PASS || 'admin123') ? seedUser : null;

  // Drop dead connections and expired staff sessions.
  sweeper = setInterval(() => {
    wss.clients.forEach(async (ws) => {
      if (ws.role === 'admin' && !(await store.getSession(ws.token).catch(() => null))) return ws.close(4001, 'session expired');
      if (!ws.isAlive) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30_000);

  return { db: dbName, chats: store.conversations.size, watch: mode, seeded, origins: ORIGINS };
}

export async function stopChat() {
  if (sweeper) clearInterval(sweeper);
  wss.clients.forEach((ws) => ws.terminate());
  try { await store.close(); } catch (e) { console.error('[chat] Shutdown:', e.message); }
}
