import { isDbConnected } from '../config/db.js';
import { Block } from '../models/Block.js';
import { Report } from '../models/Report.js';

// guestId -> Set of guestIds that must never be matched together (symmetric).
const blocks = new Map();

function link(a, b) {
  if (!blocks.has(a)) blocks.set(a, new Set());
  blocks.get(a).add(b);
}

export async function loadBlocks(guestId) {
  if (!isDbConnected()) return;
  try {
    const rows = await Block.find({ $or: [{ blockerId: guestId }, { blockedId: guestId }] }).lean();
    for (const r of rows) {
      link(r.blockerId, r.blockedId);
      link(r.blockedId, r.blockerId);
    }
  } catch {
    /* non-fatal */
  }
}

export async function addBlock(blockerId, blockedId) {
  link(blockerId, blockedId);
  link(blockedId, blockerId);
  if (isDbConnected()) {
    await Block.updateOne({ blockerId, blockedId }, { $setOnInsert: { blockerId, blockedId } }, { upsert: true }).catch(() => {});
  }
}

export const isBlocked = (a, b) => !!(blocks.get(a)?.has(b) || blocks.get(b)?.has(a));

export async function saveReport({ reporterId, reportedId, reason, details }) {
  if (isDbConnected()) {
    await Report.create({ reporterId, reportedId, reason, details }).catch(() => {});
  }
}

export function forgetBlocks(guestId) {
  // Keep entries while the other party is online; drop our own list only.
  blocks.delete(guestId);
}
