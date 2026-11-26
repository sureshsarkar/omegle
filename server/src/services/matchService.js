import crypto from 'node:crypto';
import { getBySocket } from './presenceService.js';
import { isBlocked } from './blockService.js';

/**
 * Random matching. Lives entirely on the server so clients can't pick or spoof partners.
 * States: idle -> queued -> in_call -> idle
 */
let queue = []; // array of users, FIFO

const langOk = (a, b) => a.language === 'any' || b.language === 'any' || a.language === b.language;

function compatible(a, b) {
  return (
    a !== b &&
    a.guestId !== b.guestId &&
    b.state === 'queued' &&
    a.mode === b.mode &&
    langOk(a, b) &&
    !isBlocked(a.guestId, b.guestId) &&
    // avoid immediately re-pairing with the last partner when others are waiting
    b.guestId !== a.lastPartnerGuestId
  );
}

export function queueSize() {
  return queue.length;
}

export function dequeue(user) {
  queue = queue.filter((u) => u !== user);
  if (user.state === 'queued') user.state = 'idle';
}

export function enqueue(user, { mode, language }) {
  if (user.state === 'in_call') endCall(user, 'next');
  dequeue(user);
  user.mode = mode;
  user.language = language;
  user.state = 'queued';

  const match = queue.find((c) => compatible(user, c) && c.lastPartnerGuestId !== user.guestId);

  if (!match) {
    queue.push(user);
    user.socket.emit('searching', { mode, queueSize: queue.length });
    return null;
  }
  queue = queue.filter((u) => u !== match);
  pair(match, user);
  return match;
}

function pair(waiting, joiner) {
  const roomId = crypto.randomBytes(8).toString('hex');
  for (const [u, p] of [[waiting, joiner], [joiner, waiting]]) {
    u.state = 'in_call';
    u.partnerSocketId = p.socketId;
    u.roomId = roomId;
    u.lastPartnerGuestId = p.guestId;
    u.msgCount = 0;
  }
  // The waiting user creates the offer. Partner identity is never exposed.
  waiting.socket.emit('partner_found', { roomId, initiator: true, mode: waiting.mode, language: joiner.language });
  joiner.socket.emit('partner_found', { roomId, initiator: false, mode: joiner.mode, language: waiting.language });
}

export const getPartner = (user) => (user.partnerSocketId ? getBySocket(user.partnerSocketId) : null);

/** End the call for `user`, notifying the partner. */
export function endCall(user, reason = 'ended') {
  const partner = getPartner(user);
  user.partnerSocketId = null;
  user.roomId = null;
  if (user.state === 'in_call') user.state = 'idle';
  if (partner && partner.partnerSocketId === user.socketId) {
    partner.partnerSocketId = null;
    partner.roomId = null;
    partner.state = 'idle';
    partner.socket.emit('partner_disconnected', { reason });
  }
  return partner;
}
