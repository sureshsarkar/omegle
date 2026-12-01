import { io } from 'socket.io-client';
import { useAppStore } from '../context/useAppStore';
import { ensureGuestSession, fetchIceServers, clearToken, socketUrl } from './api';
import { haptic } from '../utils/native';

/**
 * Imperative controller for socket signaling + WebRTC + local media.
 * It is a module singleton so React re-renders/StrictMode can never create duplicate connections or listeners.
 */
const store = useAppStore;
const set = (p) => store.getState().patch(p);
const get = () => store.getState();

let socket = null;
let initPromise = null;
let pc = null;
let iceServers = [{ urls: 'stun:stun.l.google.com:19302' }];
let pendingCandidates = [];
let roomId = null;
let isInitiator = false;
let iceRestarted = false;
let active = false; // user wants to be chatting (drives auto re-queue)
let statsTimer = null;
let connectTimer = null;
let disconnectTimer = null;
let heartbeat = null;
let facing = 'user';
let msgSeq = 0;

const emit = (ev, data) => socket?.emit(ev, data);

/* ------------------------------------------------------------------ init */
export function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const { language } = get();
    let session;
    try {
      session = await ensureGuestSession(language);
    } catch {
      set({ socketStatus: 'disconnected' });
      initPromise = null;
      throw new Error('session_failed');
    }
    iceServers = await fetchIceServers();

    socket = io(socketUrl(), {
      auth: { token: session.token },
      transports: ['websocket', 'polling'],
      reconnectionDelay: 800,
      reconnectionDelayMax: 5000,
    });
    bindSocket(socket);
    heartbeat = setInterval(() => socket?.connected && emit('heartbeat'), 60_000);
  })();
  return initPromise;
}

function bindSocket(s) {
  s.on('connect', () => {
    set({ socketStatus: 'connected' });
    // A reconnect means the server dropped our previous call; resume searching automatically.
    if (active) {
      if (get().phase === 'error' || get().phase === 'connected' || get().phase === 'connecting') get().notify('Reconnected. Finding a new partner…');
      joinQueue();
    }
  });

  s.on('connect_error', async (err) => {
    set({ socketStatus: 'disconnected' });
    if (err?.message === 'invalid_session') {
      clearToken();
      try {
        const sess = await ensureGuestSession(get().language);
        s.auth = { token: sess.token };
        s.connect();
      } catch { /* retry handled by user */ }
    } else if (active) {
      showError('network', 'Cannot reach the server', 'Check your internet connection. We will keep trying to reconnect.');
    }
  });

  s.on('disconnect', (reason) => {
    set({ socketStatus: 'disconnected' });
    teardownPeer();
    if (reason === 'io server disconnect') return; // server kicked us (duplicate tab / ban) – error already set
    if (active) showError('network', 'Connection lost', 'We lost contact with the server. Reconnecting automatically…');
  });

  s.on('online_count', ({ count }) => set({ onlineCount: count }));
  s.on('session_ready', ({ count }) => set({ onlineCount: count }));
  s.on('searching', () => { if (active) set({ phase: 'searching' }); });

  s.on('partner_found', ({ roomId: rid, initiator, mode }) => {
    if (!active) return emit('disconnect_call');
    teardownPeer();
    roomId = rid;
    isInitiator = initiator;
    set({ messages: [], unread: 0, error: null, quality: 'unknown', remoteStream: null });
    if (mode === 'text' || get().mode === 'text') {
      set({ phase: 'connected' });
      haptic([15, 40, 15]);
      return;
    }
    set({ phase: 'connecting' });
    createPeer();
    if (initiator) makeOffer();
    clearTimeout(connectTimer);
    connectTimer = setTimeout(() => {
      if (get().phase === 'connecting') {
        showError('ice', 'Could not establish a connection', 'The direct connection to your partner failed. A TURN server may be required on restrictive networks.');
        teardownPeer();
        emit('disconnect_call');
      }
    }, 25_000);
  });

  s.on('offer', async (p) => {
    if (!pc || p.roomId !== roomId) return;
    try {
      await pc.setRemoteDescription(p.description);
      await flushCandidates();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      emit('answer', { roomId, description: pc.localDescription.toJSON() });
    } catch (e) { console.warn('offer failed', e); }
  });

  s.on('answer', async (p) => {
    if (!pc || p.roomId !== roomId) return;
    try {
      await pc.setRemoteDescription(p.description);
      await flushCandidates();
    } catch (e) { console.warn('answer failed', e); }
  });

  s.on('ice_candidate', async (p) => {
    if (!pc || p.roomId !== roomId) return;
    if (pc.remoteDescription) {
      try { await pc.addIceCandidate(p.candidate); } catch { /* stale candidate */ }
    } else pendingCandidates.push(p.candidate);
  });

  s.on('receive_message', ({ text, ts }) => {
    if (get().phase !== 'connected') return;
    haptic(10);
    const chatOpen = get().chatOpen;
    store.setState((st) => ({
      messages: [...st.messages, { id: `r${++msgSeq}`, from: 'them', text, ts }],
      unread: chatOpen ? st.unread : st.unread + 1,
    }));
  });

  s.on('message_ack', ({ clientId, status, ts, reason }) => {
    if (!clientId) return;
    store.setState((st) => ({
      messages: st.messages.map((m) => (m.id === clientId ? { ...m, status, ts: ts || m.ts, reason } : m)),
    }));
    if (status === 'failed' && reason === 'rate_limited') get().notify('You are sending messages too fast.');
    if (status === 'failed' && reason === 'spam') get().notify('Please do not repeat the same message.');
  });

  s.on('partner_disconnected', () => {
    teardownPeer();
    set({ messages: [], remoteStream: null, quality: 'unknown' });
    if (!active) return;
    get().notify(translateNotice('partnerLeft'));
    joinQueue();
  });

  s.on('call_ended', ({ reason } = {}) => {
    if (!active) return;
    teardownPeer();
    set({ messages: [], remoteStream: null });
    if (reason === 'reported') get().notify('Thanks — user reported and blocked. Finding someone new…');
    else if (reason === 'blocked') get().notify('User blocked. Finding someone new…');
    if (reason === 'reported' || reason === 'blocked') joinQueue();
  });

  s.on('matching_error', ({ code, message }) => {
    if (code === 'banned' || code === 'duplicate_session') {
      active = false;
      teardownPeer();
      stopMedia();
      showError(code, code === 'banned' ? 'Temporarily suspended' : 'Already open elsewhere', message);
    } else get().notify(message || 'Something went wrong.');
  });
}

function translateNotice() {
  return 'Your partner left. Looking for someone new…';
}

function showError(kind, title, message) {
  set({ phase: 'error', error: { kind, title, message } });
}

function joinQueue() {
  const { mode, matchLanguage } = get();
  set({ phase: 'searching', error: null, messages: [] });
  emit('join_queue', { mode, language: matchLanguage });
}

/* ----------------------------------------------------------------- media */
export async function ensureMedia() {
  const existing = get().localStream;
  if (existing && existing.getTracks().some((t) => t.readyState === 'live')) return existing;

  if (!navigator.mediaDevices?.getUserMedia) {
    set({ mediaError: { kind: 'unsupported', message: 'Your browser does not support camera access. Use a modern browser over HTTPS.' } });
    return null;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    let multi = false;
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      multi = devs.filter((d) => d.kind === 'videoinput').length > 1;
    } catch { /* ignore */ }
    set({ localStream: stream, mediaError: null, micOn: true, camOn: true, canSwitchCamera: multi });
    return stream;
  } catch (e) {
    const map = {
      NotAllowedError: ['denied', 'Camera/microphone access was blocked. Allow access in your browser’s address bar and try again.'],
      PermissionDeniedError: ['denied', 'Camera/microphone access was blocked. Allow access in your browser’s address bar and try again.'],
      NotFoundError: ['notfound', 'No camera or microphone was found on this device.'],
      NotReadableError: ['busy', 'Your camera or microphone is being used by another application.'],
      OverconstrainedError: ['notfound', 'No compatible camera was found.'],
    };
    const [kind, message] = map[e.name] || ['unknown', `Could not access your devices (${e.name}).`];
    set({ mediaError: { kind, message } });
    return null;
  }
}

function stopMedia() {
  get().localStream?.getTracks().forEach((t) => t.stop());
  set({ localStream: null, micOn: true, camOn: true });
}

export function toggleMic() {
  const s = get().localStream;
  if (!s) return;
  const next = !get().micOn;
  s.getAudioTracks().forEach((t) => (t.enabled = next));
  set({ micOn: next });
}

export function toggleCam() {
  const s = get().localStream;
  if (!s) return;
  const next = !get().camOn;
  s.getVideoTracks().forEach((t) => (t.enabled = next));
  set({ camOn: next });
}

export async function switchCamera() {
  const s = get().localStream;
  if (!s) return;
  const nextFacing = facing === 'user' ? 'environment' : 'user';
  try {
    const fresh = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: nextFacing } }, audio: false });
    const track = fresh.getVideoTracks()[0];
    track.enabled = get().camOn;
    const sender = pc?.getSenders().find((x) => x.track?.kind === 'video');
    if (sender) await sender.replaceTrack(track);
    s.getVideoTracks().forEach((t) => { s.removeTrack(t); t.stop(); });
    s.addTrack(track);
    facing = nextFacing;
    set({ localStream: new MediaStream(s.getTracks()), facing });
  } catch {
    get().notify('Could not switch camera.');
  }
}

/* ---------------------------------------------------------------- webrtc */
function createPeer() {
  iceRestarted = false;
  pendingCandidates = [];
  pc = new RTCPeerConnection({ iceServers });
  const local = get().localStream;
  local?.getTracks().forEach((t) => pc.addTrack(t, local));

  const remote = new MediaStream();
  pc.ontrack = (e) => {
    e.streams[0]?.getTracks().forEach((t) => !remote.getTracks().includes(t) && remote.addTrack(t));
    if (!e.streams[0] && !remote.getTracks().includes(e.track)) remote.addTrack(e.track);
    set({ remoteStream: new MediaStream(remote.getTracks()) });
  };

  pc.onicecandidate = (e) => {
    if (e.candidate && roomId) emit('ice_candidate', { roomId, candidate: e.candidate.toJSON() });
  };

  pc.onconnectionstatechange = () => {
    if (!pc) return;
    const st = pc.connectionState;
    if (st === 'connected') {
      clearTimeout(connectTimer);
      clearTimeout(disconnectTimer);
      set({ phase: 'connected', error: null });
      haptic([15, 40, 15]);
      startStats();
    } else if (st === 'disconnected') {
      set({ quality: 'poor' });
      clearTimeout(disconnectTimer);
      disconnectTimer = setTimeout(() => pc && pc.connectionState !== 'connected' && restartIce(), 5000);
    } else if (st === 'failed') {
      restartIce(true);
    }
  };
}

async function makeOffer(opts) {
  try {
    const offer = await pc.createOffer(opts);
    await pc.setLocalDescription(offer);
    emit('offer', { roomId, description: pc.localDescription.toJSON() });
  } catch (e) { console.warn('offer failed', e); }
}

function restartIce(failed = false) {
  if (!pc) return;
  if (isInitiator && !iceRestarted) {
    iceRestarted = true;
    makeOffer({ iceRestart: true });
    return;
  }
  if (failed || iceRestarted) {
    showError('ice', 'Connection to your partner was lost', 'The video connection failed. You can try again with someone new.');
    teardownPeer();
    emit('disconnect_call');
  }
}

async function flushCandidates() {
  const list = pendingCandidates;
  pendingCandidates = [];
  for (const c of list) {
    try { await pc.addIceCandidate(c); } catch { /* ignore */ }
  }
}

function startStats() {
  clearInterval(statsTimer);
  let lastLost = 0, lastRecv = 0;
  statsTimer = setInterval(async () => {
    if (!pc) return;
    try {
      const stats = await pc.getStats();
      let rtt = null, lost = 0, recv = 0;
      stats.forEach((r) => {
        if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded' && r.currentRoundTripTime != null) rtt = r.currentRoundTripTime;
        if (r.type === 'inbound-rtp' && r.kind === 'video') { lost = r.packetsLost || 0; recv = r.packetsReceived || 0; }
      });
      const dLost = Math.max(lost - lastLost, 0), dRecv = Math.max(recv - lastRecv, 0);
      lastLost = lost; lastRecv = recv;
      const loss = dRecv + dLost > 0 ? dLost / (dRecv + dLost) : 0;
      let q = 'good';
      if ((rtt != null && rtt > 0.35) || loss > 0.06) q = 'poor';
      else if ((rtt != null && rtt > 0.15) || loss > 0.02) q = 'fair';
      set({ quality: q });
    } catch { /* ignore */ }
  }, 3000);
}

function teardownPeer() {
  clearInterval(statsTimer);
  clearTimeout(connectTimer);
  clearTimeout(disconnectTimer);
  if (pc) {
    pc.ontrack = pc.onicecandidate = pc.onconnectionstatechange = null;
    try { pc.getSenders().forEach((s) => s.track && s.replaceTrack(null).catch(() => {})); } catch { /* ignore */ }
    pc.close();
    pc = null;
  }
  pendingCandidates = [];
  roomId = null;
  set({ remoteStream: null, quality: 'unknown' });
}

/* --------------------------------------------------------------- actions */
export async function startChat(mode) {
  set({ mode, error: null, mediaError: null, messages: [] });
  if (mode === 'video') {
    const stream = await ensureMedia();
    if (!stream) return false;
  }
  try { await init(); } catch {
    showError('network', 'Cannot reach the server', 'Make sure the backend is running and try again.');
    return false;
  }
  active = true;
  joinQueue();
  return true;
}

export function nextPartner() {
  if (!active) return;
  teardownPeer();
  set({ messages: [], phase: 'searching', error: null });
  emit('next_partner', { mode: get().mode, language: get().matchLanguage });
}

export function endChat() {
  active = false;
  emit('disconnect_call');
  teardownPeer();
  stopMedia();
  set({ phase: 'idle', messages: [], error: null, unread: 0, chatOpen: false });
}

export function findAnother() {
  set({ error: null });
  if (get().mode === 'video' && !get().localStream) {
    startChat('video');
  } else {
    active = true;
    if (socket && !socket.connected) socket.connect();
    joinQueue();
  }
}

export function reconnect() {
  set({ error: null });
  if (socket && !socket.connected) socket.connect();
  active = true;
  if (socket?.connected) joinQueue();
  else set({ phase: 'searching' });
}

export function sendMessage(text) {
  const clean = String(text || '').trim();
  if (!clean || clean.length > 500) return false;
  if (get().phase !== 'connected') {
    get().notify('You are not connected to anyone.');
    return false;
  }
  const id = `m${++msgSeq}`;
  store.setState((st) => ({ messages: [...st.messages, { id, from: 'me', text: clean, ts: Date.now(), status: 'sending' }] }));
  emit('send_message', { text: clean, clientId: id });
  // mark failed if no ack arrives
  setTimeout(() => {
    store.setState((st) => ({
      messages: st.messages.map((m) => (m.id === id && m.status === 'sending' ? { ...m, status: 'failed' } : m)),
    }));
  }, 8000);
  return true;
}

export function reportUser(reason, details = '') {
  emit('report_user', { reason, details });
  teardownPeer();
  set({ messages: [], phase: 'searching' });
}

export function blockUser() {
  emit('block_user');
  teardownPeer();
  set({ messages: [], phase: 'searching' });
}

/** Lightweight connection for the landing page (online counter) without starting a call. */
export function connectPresence() {
  return init().catch(() => {});
}

export const hasPartner = () => get().phase === 'connected' || get().phase === 'connecting';
