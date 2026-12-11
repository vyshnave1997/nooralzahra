import 'server-only';
import { MongoClient, type Db } from 'mongodb';

/**
 * One MongoDB client per server process (reused across requests and dev hot reloads).
 * Uses MONGODB_URI / MONGODB_DB from .env.local, the same database the live chat (server/chat/) uses.
 */
const g = globalThis as unknown as { _noorMongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!g._noorMongo) {
    g._noorMongo = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 }).connect().catch((e) => {
      g._noorMongo = undefined;
      throw e;
    });
  }
  return (await g._noorMongo).db(process.env.MONGODB_DB || 'noorchat');
}
