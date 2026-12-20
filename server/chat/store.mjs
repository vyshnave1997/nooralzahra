// MongoDB storage for the live chat. Nothing important is kept in server memory, so it works on
// Vercel, where every request may run on a different machine.
//
// Collections
//   admins         { _id: email they sign in with, name, role: 'owner' | 'agent', job, branch, mustChange, passwordHash, createdAt, lastLoginAt }
//                 branch = English area name of a clinic in data/clinics.ts, as in a chat's profile.clinic ('' = all branches); mustChange = still on a password someone else chose
//   sessions       { _id: sha256(token), username, exp }                 (TTL removes expired ones)
//   conversations  { _id: visitorId, profile, lang, page, status, unread, notes, last, lastSeen, ... }
//   messages       { _id: messageId, conversationId, from, text, at, by?, page?, quickReplies? }
//   settings       { _id: 'global', autoReply }
//   events         { to: 'admins' | 'v:<visitorId>', frame, at, n }       (what browsers poll; TTL 10 min)
//   presence       { _id: username, name, at }                            (staff with the console open)
//   loginFailures  { _id: ip, count, until }                              (TTL)

import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { MongoClient } from 'mongodb';

const scrypt = promisify(crypto.scrypt);
const g = globalThis;

/** One client per process, shared with lib/mongo.ts (same global) and kept across hot reloads. */
function client() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Add it to .env.local (or the Vercel project settings).');
  if (!g._noorMongo) {
    g._noorMongo = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 }).connect().catch((e) => {
      g._noorMongo = undefined;
      throw e;
    });
  }
  return g._noorMongo;
}

let col;
let readyP;

/** Connects and makes sure the indexes exist. Safe to call on every request. */
export function ready() {
  if (!readyP) {
    readyP = (async () => {
      const db = (await client()).db(process.env.MONGODB_DB || 'noorchat');
      col = {
        admins: db.collection('admins'),
        sessions: db.collection('sessions'),
        conversations: db.collection('conversations'),
        messages: db.collection('messages'),
        settings: db.collection('settings'),
        events: db.collection('events'),
        presence: db.collection('presence'),
        failures: db.collection('loginFailures'),
      };
      await Promise.all([
        col.sessions.createIndex({ exp: 1 }, { expireAfterSeconds: 0 }),
        col.messages.createIndex({ conversationId: 1, at: 1 }),
        col.conversations.createIndex({ updatedAt: -1 }),
        col.conversations.createIndex({ lastSeen: -1 }),
        col.events.createIndex({ to: 1, at: 1 }),
        col.events.createIndex({ at: 1 }, { expireAfterSeconds: 600 }),
        col.presence.createIndex({ at: 1 }, { expireAfterSeconds: 300 }),
        col.failures.createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
      ]);
      return db;
    })().catch((e) => {
      readyP = null;
      throw e;
    });
  }
  return readyP;
}

// ---------------------------------------------------------------- conversations
const fromDoc = (d) => {
  if (!d) return null;
  const { _id, ...rest } = d;
  return { id: _id, ...rest };
};

export async function getConversation(id) {
  return fromDoc(await col.conversations.findOne({ _id: id }));
}

/** Creates the conversation unless another request just did; returns the stored one. */
export async function insertConversation(c) {
  const { id, ...rest } = c;
  await col.conversations.updateOne({ _id: id }, { $setOnInsert: rest }, { upsert: true });
  return getConversation(id);
}

/** Applies a MongoDB update ($set / $inc) and returns the conversation afterwards, or null. */
export async function updateConversation(id, update) {
  return fromDoc(await col.conversations.findOneAndUpdate({ _id: id }, update, { returnDocument: 'after' }));
}

export async function touchConversation(id, set) {
  await col.conversations.updateOne({ _id: id }, { $set: set });
}

/** Conversations worth showing in the console (newest first). */
export async function listConversations() {
  const docs = await col.conversations
    .find({ $or: [{ messageCount: { $gt: 0 } }, { 'profile.name': { $nin: ['', null] } }, { 'profile.phone': { $nin: ['', null] } }] })
    .sort({ updatedAt: -1 })
    .limit(2000)
    .toArray();
  return docs.map(fromDoc);
}

export async function allConversations() {
  return (await col.conversations.find().sort({ updatedAt: -1 }).toArray()).map(fromDoc);
}

export async function countConversations() {
  return col.conversations.countDocuments();
}

/** Visitors whose widget checked in during the last `ms`. */
export async function onlineVisitorIds(ms) {
  const since = new Date(Date.now() - ms).toISOString();
  const docs = await col.conversations.find({ lastSeen: { $gt: since } }, { projection: { _id: 1 } }).toArray();
  return docs.map((d) => d._id);
}

export async function deleteConversation(id) {
  await Promise.all([col.conversations.deleteOne({ _id: id }), col.messages.deleteMany({ conversationId: id })]);
}

/** Adds chats and messages that aren't there yet (restoring a backup). */
export async function importChats(conversations, messages) {
  const add = async (c, docs) => {
    if (!docs.length) return 0;
    const r = await c.bulkWrite(docs.map(({ id, ...rest }) => ({ updateOne: { filter: { _id: id }, update: { $setOnInsert: rest }, upsert: true } })), { ordered: false });
    return r.upsertedCount;
  };
  return { conversations: await add(col.conversations, conversations), messages: await add(col.messages, messages) };
}

// ---------------------------------------------------------------- messages
export async function addMessage(conversationId, m) {
  const { id, ...rest } = m;
  await col.messages.insertOne({ _id: id, conversationId, ...rest });
}

/** The latest `limit` messages, oldest first. */
export async function history(conversationId, limit = 500) {
  const docs = await col.messages.find({ conversationId }).sort({ at: -1 }).limit(limit).toArray();
  return docs.reverse().map(({ _id, conversationId: _c, ...rest }) => ({ id: _id, ...rest }));
}

export async function allMessages() {
  return col.messages.find().sort({ conversationId: 1, at: 1 }).toArray();
}

// ---------------------------------------------------------------- live events (polled by browsers)
// A poll asks for events newer than its last check minus this overlap (clocks and slow writes on
// different machines); the browser drops the ones it has already seen by id.
const OVERLAP_MS = 8_000;

export async function pushEvents(list) {
  if (!list.length) return;
  const at = new Date();
  await col.events.insertMany(list.map((e, n) => ({ to: e.to, frame: e.frame, at, n })), { ordered: true });
}

export async function eventsFor(to, sinceMs) {
  const docs = await col.events
    .find({ to, at: { $gt: new Date(sinceMs - OVERLAP_MS) } })
    .sort({ at: 1, n: 1, _id: 1 })
    .limit(500)
    .toArray();
  return docs.map((d) => ({ id: String(d._id), frame: d.frame }));
}

// ---------------------------------------------------------------- staff presence
/** `branch`: the clinic this person answers for, '' = every clinic. */
export async function touchStaff(username, name, branch = '') {
  await col.presence.updateOne({ _id: username }, { $set: { name: name || username, branch, at: new Date() } }, { upsert: true });
}
export async function dropStaff(username) {
  await col.presence.deleteOne({ _id: username });
}
export async function onlineStaff(ms) {
  const docs = await col.presence.find({ at: { $gt: new Date(Date.now() - ms) } }).sort({ _id: 1 }).toArray();
  return docs.map((d) => ({ username: d._id, name: d.name, branch: d.branch || '' }));
}

// ---------------------------------------------------------------- settings
let settingsCache = null; // { value, at }

export async function getSettings() {
  if (settingsCache && Date.now() - settingsCache.at < 5_000) return settingsCache.value;
  const s = await col.settings.findOne({ _id: 'global' });
  const value = { autoReply: s ? s.autoReply !== false : true };
  settingsCache = { value, at: Date.now() };
  return value;
}

export async function saveSettings(next) {
  const value = { ...(await getSettings()), ...next };
  await col.settings.updateOne({ _id: 'global' }, { $set: value }, { upsert: true });
  settingsCache = { value, at: Date.now() };
  return value;
}

// ---------------------------------------------------------------- sign-in attempts
/** Wrong sign-ins from one address before it has to wait 15 minutes. */
export const LOGIN_TRIES = 6;
export async function loginBlocked(ip) {
  const f = await col.failures.findOne({ _id: ip });
  return !!f && f.count >= LOGIN_TRIES && f.until > new Date();
}
/** Counts a wrong sign-in and returns how many there have been. */
export async function loginFailed(ip, username) {
  const f = await col.failures.findOneAndUpdate(
    { _id: ip },
    [{
      $set: {
        count: { $cond: [{ $gt: ['$until', '$$NOW'] }, { $add: [{ $ifNull: ['$count', 0] }, 1] }, 1] },
        until: new Date(Date.now() + 15 * 60_000),
        username: { $literal: username },
      },
    }],
    { upsert: true, returnDocument: 'after' },
  );
  return f?.count || 1;
}
/** After a password reset: the person can try again straight away. */
export async function unblockLogin(username) {
  await col.failures.deleteMany({ username });
}
export async function loginOk(ip) {
  await col.failures.deleteOne({ _id: ip });
}

// ---------------------------------------------------------------- staff accounts
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}
async function checkPassword(password, stored) {
  const [kind, saltHex, hashHex] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

const publicAdmin = (a) => a && { username: a._id, name: a.name || a._id, role: a.role, job: a.job || '', branch: a.branch || '', mustChange: !!a.mustChange, createdAt: a.createdAt, lastLoginAt: a.lastLoginAt || null };

/** Create the first owner account from the environment when there are no staff accounts yet. */
export async function seedOwner(username, password) {
  if (await col.admins.countDocuments({}, { limit: 1 })) return false;
  try {
    await col.admins.insertOne({ _id: username, name: username, role: 'owner', passwordHash: await hashPassword(password), createdAt: new Date().toISOString() });
    return true;
  } catch {
    return false; // another request seeded it first
  }
}

// Compared against when the username doesn't exist, so a wrong name takes as long as a wrong password.
let dummyHash;

export async function verifyLogin(username, password) {
  const a = await col.admins.findOne({ _id: username });
  if (!a) dummyHash ??= hashPassword(crypto.randomBytes(12).toString('hex'));
  const ok = await checkPassword(password, a ? a.passwordHash : await dummyHash);
  if (!a || !ok) return null;
  await col.admins.updateOne({ _id: a._id }, { $set: { lastLoginAt: new Date().toISOString() } });
  return publicAdmin(a);
}

export async function getAdmin(username) {
  return publicAdmin(await col.admins.findOne({ _id: username }));
}
export async function listAdmins() {
  return (await col.admins.find().sort({ createdAt: 1 }).toArray()).map(publicAdmin);
}
export async function createAdmin({ username, name, role, job = '', password, branch = '', mustChange = false }) {
  if (await col.admins.findOne({ _id: username })) throw new Error('That email address already has an account.');
  await col.admins.insertOne({ _id: username, name: name || username, role, job, branch, mustChange, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() });
  return getAdmin(username);
}
export async function updateAdmin(username, { name, job, role, password, branch, mustChange }) {
  const $set = {};
  if (name !== undefined) $set.name = name;
  if (job !== undefined) $set.job = job;
  if (role !== undefined) $set.role = role;
  if (branch !== undefined) $set.branch = branch;
  if (mustChange !== undefined) $set.mustChange = mustChange;
  if (password !== undefined) $set.passwordHash = await hashPassword(password);
  if (Object.keys($set).length) await col.admins.updateOne({ _id: username }, { $set });
  return getAdmin(username);
}
export async function deleteAdmin(username) {
  await col.admins.deleteOne({ _id: username });
  await col.sessions.deleteMany({ username });
  await dropStaff(username);
}
export async function countAdmins() {
  return col.admins.countDocuments();
}
export async function countOwners() {
  return col.admins.countDocuments({ role: 'owner' });
}
export async function checkOwnPassword(username, password) {
  const a = await col.admins.findOne({ _id: username });
  return !!a && checkPassword(password, a.passwordHash);
}

// ---------------------------------------------------------------- sessions
const tokenId = (token) => crypto.createHash('sha256').update(token).digest('hex');
const sessionCache = new Map(); // tokenId -> { username, name, role, branch, mustChange, exp, checked }  (this machine only)

export async function createSession(username, ms) {
  const token = crypto.randomBytes(32).toString('hex');
  const exp = new Date(Date.now() + ms);
  await col.sessions.insertOne({ _id: tokenId(token), username, exp });
  return token;
}

/** Session for a token, or null. Cached for 30 s, since the console checks in every few seconds. */
export async function getSession(token) {
  if (!token || typeof token !== 'string') return null;
  const id = tokenId(token);
  const hit = sessionCache.get(id);
  // Not cached while a password change is due, so the account unlocks on every machine as soon as it is done.
  if (hit && !hit.mustChange && hit.checked > Date.now() - 30_000) return hit.exp > Date.now() ? hit : null;
  const s = await col.sessions.findOne({ _id: id });
  if (!s || s.exp.getTime() < Date.now()) {
    sessionCache.delete(id);
    return null;
  }
  const admin = await getAdmin(s.username);
  if (!admin) return null;
  const entry = { username: s.username, name: admin.name, role: admin.role, job: admin.job, branch: admin.branch, mustChange: admin.mustChange, exp: s.exp.getTime(), checked: Date.now() };
  if (sessionCache.size > 500) sessionCache.clear();
  sessionCache.set(id, entry);
  return entry;
}

export async function deleteSession(token) {
  const id = tokenId(token);
  sessionCache.delete(id);
  await col.sessions.deleteOne({ _id: id });
}

/** Signs an account out everywhere, except for the session of `keepToken`. */
export async function endSessionsOf(username, keepToken = '') {
  forgetSessionsOf(username);
  await col.sessions.deleteMany({ username, ...(keepToken ? { _id: { $ne: tokenId(keepToken) } } : {}) });
}

export function forgetSessionsOf(username) {
  for (const [id, s] of sessionCache) if (s.username === username) sessionCache.delete(id);
}
