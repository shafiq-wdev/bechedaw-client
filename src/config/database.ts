import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../lib/logger.js';

/** Connect to the shared MongoDB replica set. Models are added in later phases. */
export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
    serverSelectionTimeoutMS: 10_000,
  });
  logger.info({ dbName: env.MONGODB_DB_NAME }, 'MongoDB connected');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
