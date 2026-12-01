import { create } from 'zustand';
import { translate } from '../utils/i18n';

const read = (k, d) => {
  try { return localStorage.getItem(k) ?? d; } catch { return d; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, v); } catch { /* ignore */ }
};

const initialLang = () => {
  const saved = read('lang', null);
  if (saved) return saved;
  const nav = (navigator.language || 'en').slice(0, 2);
  return ['en', 'es', 'fr', 'de', 'hi', 'pt', 'ar', 'zh'].includes(nav) ? nav : 'en';
};

/**
 * Global UI + call state. The imperative WebRTC/socket logic lives in services/chatController.js
 * and writes into this store; components subscribe to only the slices they need.
 */
export const useAppStore = create((set, get) => ({
  // preferences
  theme: read('theme', 'dark'),
  language: initialLang(),
  matchLanguage: read('matchLanguage', 'any'),
  ageAccepted: read('ageAccepted', '') === '1',

  // connection / call
  socketStatus: 'connecting', // connecting | connected | disconnected
  onlineCount: 0,
  phase: 'idle', // idle | searching | connecting | connected | error
  mode: 'video',
  error: null, // { title, message, kind }
  notice: null, // transient toast { id, text }
  mediaError: null,

  localStream: null,
  remoteStream: null,
  micOn: true,
  camOn: true,
  canSwitchCamera: false,
  facing: 'user',
  quality: 'unknown', // unknown | good | fair | poor
  messages: [],
  unread: 0,
  chatOpen: false,

  setTheme: (theme) => {
    write('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    // keep the phone's status bar / browser chrome colour in sync with the theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0b14' : '#f6f7fb');
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
  setLanguage: (language) => { write('lang', language); set({ language }); },
  setMatchLanguage: (matchLanguage) => { write('matchLanguage', matchLanguage); set({ matchLanguage }); },
  acceptAge: () => { write('ageAccepted', '1'); set({ ageAccepted: true }); },
  setChatOpen: (chatOpen) => set((s) => ({ chatOpen, unread: chatOpen ? 0 : s.unread })),
  notify: (text) => set({ notice: { id: Date.now(), text } }),
  clearNotice: () => set({ notice: null }),
  patch: (p) => set(p),
}));

/** Hook returning a translator bound to the current UI language. */
export const useT = () => {
  const lang = useAppStore((s) => s.language);
  return (key) => translate(lang, key);
};
