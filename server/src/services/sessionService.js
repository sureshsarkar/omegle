import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { isDbConnected } from '../config/db.js';
import { Session } from '../models/Session.js';

const hashIp = (ip) =>
  crypto.createHmac('sha256', env.jwtSecret).update(String(ip || '')).digest('hex').slice(0, 32);

const newGuestId = () => 'guest_' + crypto.randomBytes(5).toString('hex');

/** Create a temporary guest identity. No personal data is collected. */
export async function createGuestSession(ip, language = 'en') {
  const guestId = newGuestId();
  if (isDbConnected()) {
    await Session.create({ guestId, ipHash: hashIp(ip), language }).catch(() => {});
  }
  return { guestId, token: signToken(guestId) };
}

export function signToken(guestId) {
  return jwt.sign({ gid: guestId }, env.jwtSecret, { expiresIn: `${env.sessionTtlHours}h` });
}

export function verifyToken(token) {
  try {
    const payload = jwt.verify(String(token || ''), env.jwtSecret);
    return typeof payload.gid === 'string' ? payload.gid : null;
  } catch {
    return null;
  }
}

export async function touchSession(guestId) {
  if (!isDbConnected()) return;
  await Session.updateOne({ guestId }, { $set: { lastSeen: new Date() } }).catch(() => {});
}

export async function deleteSession(guestId) {
  if (!isDbConnected()) return;
  await Session.deleteOne({ guestId }).catch(() => {});
}
