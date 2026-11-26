import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifyToken, touchSession } from '../services/sessionService.js';
import { register, unregister, getByGuest, onlineCount } from '../services/presenceService.js';
import { enqueue, dequeue, endCall, getPartner } from '../services/matchService.js';
import { addBlock, loadBlocks, saveReport } from '../services/blockService.js';
import { createLimiter } from '../utils/rateLimiter.js';
import { validateJoin, validateMessage, validateReport, validateSignal } from '../utils/validate.js';

// guestId -> Set(reporter guestIds); guestId -> ban expiry (ms)
const reportLog = new Map();
const bans = new Map();
const REPORTS_FOR_BAN = 3;
const BAN_MS = 15 * 60 * 1000;

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: env.clientOrigins, credentials: true },
    maxHttpBufferSize: 64 * 1024,
    pingInterval: 10000,
    pingTimeout: 8000,
  });

  // Guest-session auth: token issued by POST /api/session
  io.use((socket, next) => {
    const guestId = verifyToken(socket.handshake.auth?.token);
    if (!guestId) return next(new Error('invalid_session'));
    socket.data.guestId = guestId;
    next();
  });

  let countTimer = null;
  const broadcastCount = () => {
    if (countTimer) return;
    countTimer = setTimeout(() => {
      countTimer = null;
      io.emit('online_count', { count: onlineCount() });
    }, 400);
  };

  io.on('connection', async (socket) => {
    const guestId = socket.data.guestId;

    // One live connection per guest
    const existing = getByGuest(guestId);
    if (existing) {
      endCall(existing, 'duplicate');
      dequeue(existing);
      existing.socket.emit('matching_error', { code: 'duplicate_session', message: 'Opened in another tab.' });
      existing.socket.disconnect(true);
      unregister(existing);
    }

    const user = {
      socketId: socket.id,
      socket,
      guestId,
      state: 'idle',
      mode: 'video',
      language: 'any',
      partnerSocketId: null,
      roomId: null,
      lastPartnerGuestId: null,
      lastReportable: null,
      limits: {
        join: createLimiter(10, 30_000),
        message: createLimiter(6, 5_000),
        signal: createLimiter(200, 10_000),
        report: createLimiter(5, 60_000),
      },
      lastText: '',
      repeats: 0,
    };
    register(user);
    await loadBlocks(guestId);
    touchSession(guestId);

    socket.emit('session_ready', { count: onlineCount() });
    broadcastCount();

    const fail = (code, message) => socket.emit('matching_error', { code, message });

    const doJoin = (payload) => {
      if (!user.limits.join()) return fail('rate_limited', 'Too many requests. Slow down a moment.');
      const banUntil = bans.get(guestId);
      if (banUntil && banUntil > Date.now()) {
        return fail('banned', 'You were reported by multiple users and are temporarily suspended.');
      }
      if (banUntil) bans.delete(guestId);
      const opts = validateJoin(payload);
      if (user.state === 'in_call') {
        user.lastReportable = user.partnerSocketId ? { guestId: user.lastPartnerGuestId } : null;
        endCall(user, 'next');
      }
      enqueue(user, opts);
    };

    socket.on('join_queue', doJoin);
    socket.on('next_partner', doJoin);

    socket.on('leave_queue', () => dequeue(user));

    socket.on('disconnect_call', () => {
      dequeue(user);
      if (user.state === 'in_call') endCall(user, 'ended');
      socket.emit('call_ended', {});
    });

    // --- WebRTC signaling (relay only to the matched partner in the same room) ---
    for (const type of ['offer', 'answer', 'ice_candidate']) {
      socket.on(type, (payload) => {
        if (!user.limits.signal()) return;
        const partner = getPartner(user);
        if (user.state !== 'in_call' || !partner) return;
        if (!payload || payload.roomId !== user.roomId) return;
        const clean = validateSignal(type, payload);
        if (!clean) return fail('invalid_payload', 'Malformed signaling data.');
        partner.socket.emit(type, { roomId: user.roomId, ...clean });
      });
    }

    // --- Messaging ---
    socket.on('send_message', (payload) => {
      const partner = getPartner(user);
      if (user.state !== 'in_call' || !partner) {
        return socket.emit('message_ack', { clientId: payload?.clientId ?? null, status: 'failed', reason: 'not_connected' });
      }
      const msg = validateMessage(payload);
      if (!msg) return socket.emit('message_ack', { clientId: payload?.clientId ?? null, status: 'failed', reason: 'invalid' });
      if (!user.limits.message()) {
        return socket.emit('message_ack', { clientId: msg.clientId, status: 'failed', reason: 'rate_limited' });
      }
      // identical-message spam guard
      if (msg.text === user.lastText) user.repeats += 1; else { user.lastText = msg.text; user.repeats = 0; }
      if (user.repeats >= 3) {
        return socket.emit('message_ack', { clientId: msg.clientId, status: 'failed', reason: 'spam' });
      }
      const ts = Date.now();
      partner.socket.emit('receive_message', { text: msg.text, ts });
      socket.emit('message_ack', { clientId: msg.clientId, status: 'delivered', ts });
    });

    // --- Safety ---
    const currentOrLastPartner = () => {
      const p = getPartner(user);
      return p ? p.guestId : user.lastPartnerGuestId;
    };

    socket.on('report_user', async (payload) => {
      if (!user.limits.report()) return fail('rate_limited', 'Too many reports.');
      const data = validateReport(payload);
      const target = currentOrLastPartner();
      if (!data || !target) return fail('invalid_payload', 'Nothing to report.');
      await saveReport({ reporterId: guestId, reportedId: target, ...data });
      await addBlock(guestId, target);
      const set = reportLog.get(target) || new Set();
      set.add(guestId);
      reportLog.set(target, set);
      if (set.size >= REPORTS_FOR_BAN) bans.set(target, Date.now() + BAN_MS);
      if (user.state === 'in_call') endCall(user, 'reported');
      socket.emit('call_ended', { reason: 'reported' });
    });

    socket.on('block_user', async () => {
      const target = currentOrLastPartner();
      if (!target) return fail('invalid_payload', 'Nobody to block.');
      await addBlock(guestId, target);
      if (user.state === 'in_call') endCall(user, 'blocked');
      socket.emit('call_ended', { reason: 'blocked' });
    });

    socket.on('heartbeat', () => touchSession(guestId));

    socket.on('disconnect', () => {
      dequeue(user);
      endCall(user, 'disconnected');
      unregister(user);
      broadcastCount();
    });
  });

  // Purge stale ban / report records (ephemeral safety data)
  setInterval(() => {
    const now = Date.now();
    for (const [g, until] of bans) if (until < now) { bans.delete(g); reportLog.delete(g); }
  }, 10 * 60 * 1000).unref();

  return io;
}
