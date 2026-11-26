import mongoose from 'mongoose';
import { env } from './env.js';

let connected = false;

export const isDbConnected = () => connected && mongoose.connection.readyState === 1;

export async function connectDb() {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 4000 });
    connected = true;
    console.log('[db] MongoDB connected');
  } catch (err) {
    if (env.isProd) throw err;
    console.warn(`[db] MongoDB unavailable (${err.message}). Using in-memory fallback for dev.`);
  }
}
