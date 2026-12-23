import { MongoClient, type Db } from 'mongodb';
import { getServerEnv } from '@/lib/auth/server-env';

export interface MongoConnection {
  readonly client: MongoClient;
  readonly db: Db;
}

const globalForMongo = globalThis as typeof globalThis & {
  __bechedawMongoConnections?: Map<string, Promise<MongoConnection>>;
};

function connectionCache(): Map<string, Promise<MongoConnection>> {
  if (globalForMongo.__bechedawMongoConnections === undefined) {
    globalForMongo.__bechedawMongoConnections = new Map();
  }
  return globalForMongo.__bechedawMongoConnections;
}

/**
 * Share one connected MongoClient per (URI, database) pair across hot reloads
 * and route modules. Failed connections are evicted so a later request can retry.
 */
export function getMongoConnection(): Promise<MongoConnection> {
  const env = getServerEnv();
  const key = `${env.MONGODB_URI}\0${env.MONGODB_DB_NAME}`;
  const cache = connectionCache();
  const existing = cache.get(key);
  if (existing !== undefined) {
    return existing;
  }

  const connectionPromise = (async (): Promise<MongoConnection> => {
    const client = new MongoClient(env.MONGODB_URI, { appName: 'bechedaw-client' });
    try {
      await client.connect();
      return { client, db: client.db(env.MONGODB_DB_NAME) };
    } catch (error) {
      await client.close().catch(() => undefined);
      throw error;
    }
  })();

  cache.set(key, connectionPromise);
  void connectionPromise.catch(() => {
    if (cache.get(key) === connectionPromise) {
      cache.delete(key);
    }
  });

  return connectionPromise;
}

export async function getMongoClient(): Promise<MongoClient> {
  const { client } = await getMongoConnection();
  return client;
}

export async function getMongoDb(): Promise<Db> {
  const { db } = await getMongoConnection();
  return db;
}

/** Close cached connections (useful for shutdown hooks and tests). */
export async function closeMongoConnections(): Promise<void> {
  const cache = connectionCache();
  const pending = [...cache.values()];
  cache.clear();
  await Promise.allSettled(
    pending.map(async (connectionPromise) => {
      const { client } = await connectionPromise;
      await client.close();
    }),
  );
}
