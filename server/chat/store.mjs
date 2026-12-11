// MongoDB storage for the chat server.
//
// Collections
//   admins         { _id: username, name, role: 'owner' | 'agent', passwordHash, createdAt, lastLoginAt }
//   sessions       { _id: sha256(token), username, exp }           (TTL index removes expired ones)
//   conversations  { _id: visitorId, profile, lang, page, status, unread, notes, last, ... }
//   messages       { _id: messageId, conversationId, from, text, at, by?, page?, quickReplies? }
//   settings       { _id: 'global', autoReply }
//
// Conversations are also kept in memory (a clinic has hundreds, not millions), so the
// live socket code stays synchronous. Messages are read from MongoDB on demand.

import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { MongoClient } from 'mongodb';

const scrypt = promisify(crypto.scrypt);

let client;
let col;
export const conversations = new Map(); // visitorId -> conversation
export let settings = { autoReply: true };
export let database; // the MongoDB Db, for other modules (crm.mjs)

export async function connect(uri, dbName) {
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 15_000 });
  await client.connect();
  const db = client.db(dbName);
  database = db;
  col = {
    admins: db.collection('admins'),
    sessions: db.collection('sessions'),
    conversations: db.collection('conversations'),
    messages: db.collection('messages'),
    settings: db.collection('settings'),
  };
  await Promise.all([
    col.sessions.createIndex({ exp: 1 }, { expireAfterSeconds: 0 }),
    col.messages.createIndex({ conversationId: 1, at: 1 }),
    col.conversations.createIndex({ updatedAt: -1 }),
  ]);
  const s = await col.settings.findOne({ _id: 'global' });
  if (s) settings = { ...settings, autoReply: s.autoReply !== false };
  for (const doc of await col.conversations.find().toArray()) {
    const { _id, ...rest } = doc;
    conversations.set(_id, { id: _id, ...rest });
  }
  return db.databaseName;
}

export async function close() {
  await flushAll();
  await client?.close();
}

// ---------------------------------------------------------------- conversations
const pending = new Map(); // id -> timer
function persist(c) {
  const { id, ...rest } = c;
  return col.conversations.replaceOne({ _id: id }, rest, { upsert: true });
}
/** Save a conversation soon (changes within 300 ms are written once). */
export function saveConversation(c) {
  if (pending.has(c.id)) return;
  pending.set(c.id, setTimeout(() => {
    pending.delete(c.id);
    if (conversations.get(c.id) !== c) return;
    persist(c).catch((e) => console.error('[chat] Save conversation failed:', e.message));
  }, 300));
}
async function flushAll() {
  const ids = [...pending.keys()];
  pending.forEach((t) => clearTimeout(t));
  pending.clear();
  await Promise.all(ids.map((id) => conversations.get(id) && persist(conversations.get(id)).catch(() => {})));
}

export async function deleteConversation(id) {
  conversations.delete(id);
  clearTimeout(pending.get(id));
  pending.delete(id);
  await Promise.all([col.conversations.deleteOne({ _id: id }), col.messages.deleteMany({ conversationId: id })]);
}

// ---------------------------------------------------------------- messages
export function addMessage(conversationId, m) {
  const { id, ...rest } = m;
  return col.messages
    .insertOne({ _id: id, conversationId, ...rest })
    .catch((e) => console.error('[chat] Save message failed:', e.message));
}

/** The latest `limit` messages, oldest first. */
export async function history(conversationId, limit = 500) {
  const docs = await col.messages.find({ conversationId }).sort({ at: -1 }).limit(limit).toArray();
  return docs.reverse().map(({ _id, conversationId: _c, ...rest }) => ({ id: _id, ...rest }));
}

export async function allMessages() {
  return col.messages.find().sort({ conversationId: 1, at: 1 }).toArray();
}

// ---------------------------------------------------------------- settings
export async function saveSettings(next) {
  settings = { ...settings, ...next };
  await col.settings.updateOne({ _id: 'global' }, { $set: settings }, { upsert: true });
  return settings;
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

const publicAdmin = (a) => a && { username: a._id, name: a.name || a._id, role: a.role, createdAt: a.createdAt, lastLoginAt: a.lastLoginAt || null };

/** Create the first owner account from the environment when there are no staff accounts yet. */
export async function seedOwner(username, password) {
  if (await col.admins.countDocuments({}, { limit: 1 })) return false;
  await col.admins.insertOne({ _id: username, name: username, role: 'owner', passwordHash: await hashPassword(password), createdAt: new Date().toISOString() });
  return true;
}

// Compared against when the username doesn't exist, so a wrong name takes as long as a wrong password.
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString('hex'));

export async function verifyLogin(username, password) {
  const a = await col.admins.findOne({ _id: username });
  const ok = await checkPassword(password, a ? a.passwordHash : await DUMMY_HASH);
  if (!a || !ok) return null;
  await col.admins.updateOne({ _id: username }, { $set: { lastLoginAt: new Date().toISOString() } });
  return publicAdmin(a);
}

export async function getAdmin(username) {
  return publicAdmin(await col.admins.findOne({ _id: username }));
}
export async function listAdmins() {
  return (await col.admins.find().sort({ createdAt: 1 }).toArray()).map(publicAdmin);
}
export async function createAdmin({ username, name, role, password }) {
  if (await col.admins.findOne({ _id: username })) throw new Error('That username is already taken.');
  await col.admins.insertOne({ _id: username, name: name || username, role, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() });
  return getAdmin(username);
}
export async function updateAdmin(username, { name, role, password }) {
  const $set = {};
  if (name !== undefined) $set.name = name;
  if (role !== undefined) $set.role = role;
  if (password !== undefined) $set.passwordHash = await hashPassword(password);
  await col.admins.updateOne({ _id: username }, { $set });
  return getAdmin(username);
}
export async function deleteAdmin(username) {
  await col.admins.deleteOne({ _id: username });
  await col.sessions.deleteMany({ username });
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
const sessionCache = new Map(); // tokenId -> { username, exp, checked }

export async function createSession(username, ms) {
  const token = crypto.randomBytes(32).toString('hex');
  const exp = new Date(Date.now() + ms);
  await col.sessions.insertOne({ _id: tokenId(token), username, exp });
  return token;
}

/** Session for a token, or null. Cached for a minute to keep socket frames cheap. */
export async function getSession(token) {
  if (!token || typeof token !== 'string') return null;
  const id = tokenId(token);
  const hit = sessionCache.get(id);
  if (hit && hit.checked > Date.now() - 60_000) return hit.exp > Date.now() ? hit : null;
  const s = await col.sessions.findOne({ _id: id });
  if (!s || s.exp.getTime() < Date.now()) {
    sessionCache.delete(id);
    return null;
  }
  const admin = await getAdmin(s.username);
  if (!admin) return null;
  const entry = { username: s.username, name: admin.name, role: admin.role, exp: s.exp.getTime(), checked: Date.now() };
  sessionCache.set(id, entry);
  return entry;
}

export async function deleteSession(token) {
  const id = tokenId(token);
  sessionCache.delete(id);
  await col.sessions.deleteOne({ _id: id });
}

export function forgetSessionsOf(username) {
  for (const [id, s] of sessionCache) if (s.username === username) sessionCache.delete(id);
}
