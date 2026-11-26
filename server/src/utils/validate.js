export const MODES = ['video', 'text'];
export const LANGUAGES = ['any', 'en', 'es', 'fr', 'de', 'hi', 'pt', 'ar', 'zh'];
export const REPORT_REASONS = ['nudity', 'harassment', 'spam', 'underage', 'violence', 'other'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function validateJoin(p) {
  const o = isObj(p) ? p : {};
  const mode = MODES.includes(o.mode) ? o.mode : 'video';
  const language = LANGUAGES.includes(o.language) ? o.language : 'any';
  return { mode, language };
}

export function validateMessage(p) {
  if (!isObj(p) || typeof p.text !== 'string') return null;
  // strip control characters, collapse whitespace runs
  const text = p.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!text || text.length > 500) return null;
  const clientId = typeof p.clientId === 'string' ? p.clientId.slice(0, 40) : null;
  return { text, clientId };
}

export function validateReport(p) {
  if (!isObj(p) || !REPORT_REASONS.includes(p.reason)) return null;
  const details = typeof p.details === 'string' ? p.details.slice(0, 500) : '';
  return { reason: p.reason, details };
}

const MAX_SDP = 20000;

export function validateSignal(type, p) {
  if (!isObj(p)) return null;
  if (type === 'ice_candidate') {
    const c = p.candidate;
    if (!isObj(c) || typeof c.candidate !== 'string' || c.candidate.length > 2000) return null;
    return { candidate: { candidate: c.candidate, sdpMid: c.sdpMid ?? null, sdpMLineIndex: c.sdpMLineIndex ?? null } };
  }
  const d = p.description;
  if (!isObj(d) || typeof d.sdp !== 'string' || d.sdp.length > MAX_SDP) return null;
  if (d.type !== (type === 'offer' ? 'offer' : 'answer')) return null;
  return { description: { type: d.type, sdp: d.sdp } };
}
