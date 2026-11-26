import dotenv from 'dotenv';
import crypto from 'node:crypto';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

export const env = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientOrigins: list(process.env.CLIENT_ORIGIN || 'http://localhost:5173'),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/omegle_chat',
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS) || 24,
  stunUrls: list(process.env.STUN_URLS || 'stun:stun.l.google.com:19302'),
  turnUrls: list(process.env.TURN_URLS),
  turnUsername: process.env.TURN_USERNAME || '',
  turnCredential: process.env.TURN_CREDENTIAL || '',
};

export function getIceServers() {
  const servers = [];
  if (env.stunUrls.length) servers.push({ urls: env.stunUrls });
  if (env.turnUrls.length && env.turnUsername) {
    servers.push({
      urls: env.turnUrls,
      username: env.turnUsername,
      credential: env.turnCredential,
    });
  }
  return servers;
}
