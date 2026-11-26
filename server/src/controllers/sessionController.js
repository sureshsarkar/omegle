import { createGuestSession, verifyToken, signToken } from '../services/sessionService.js';
import { getIceServers } from '../config/env.js';
import { onlineCount } from '../services/presenceService.js';
import { isDbConnected } from '../config/db.js';

export async function createSession(req, res, next) {
  try {
    // Reuse a still-valid guest id when the client presents its token
    const existing = verifyToken(req.body?.token);
    if (existing) return res.json({ guestId: existing, token: signToken(existing) });
    const lang = typeof req.body?.language === 'string' ? req.body.language.slice(0, 5) : 'en';
    const session = await createGuestSession(req.ip, lang);
    res.status(201).json(session);
  } catch (e) {
    next(e);
  }
}

export function iceConfig(_req, res) {
  res.json({ iceServers: getIceServers() });
}

export function health(_req, res) {
  res.json({ ok: true, online: onlineCount(), db: isDbConnected() });
}
