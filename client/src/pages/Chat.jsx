import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CameraOff, Users, Flag } from 'lucide-react';
import { useAppStore, useT } from '../context/useAppStore';
import { endChat, nextPartner } from '../services/chatController';
import { useWakeLock } from '../hooks/useWakeLock';
import { haptic } from '../utils/native';
import { useFullscreen } from '../hooks/useFullscreen';
import { useSEO } from '../hooks/useSEO';
import VideoTile from '../components/VideoTile';
import ControlBar from '../components/ControlBar';
import ChatPanel from '../components/ChatPanel';
import SearchingScreen from '../components/SearchingScreen';
import ErrorScreen from '../components/ErrorScreen';
import QualityIndicator from '../components/QualityIndicator';
import OnlineBadge from '../components/OnlineBadge';
import ReportModal from '../components/ReportModal';
import Logo from '../components/Logo';

let mounted = 0;

function StatusChip() {
  const t = useT();
  const phase = useAppStore((s) => s.phase);
  const map = {
    searching: ['bg-amber-400', t('searching')],
    connecting: ['bg-sky-400', t('connecting')],
    connected: ['bg-emerald-400', t('connected')],
  };
  const [dot, label] = map[phase] || ['bg-muted', '…'];
  return (
    <div className="flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
      <span className={`h-2 w-2 animate-pulse rounded-full ${dot}`} />
      <span className="max-w-[40vw] truncate">{label}</span>
    </div>
  );
}

export default function Chat() {
  useSEO({ title: 'Live chat – Omegle', noindex: true });
  const navigate = useNavigate();
  const phase = useAppStore((s) => s.phase);
  const mode = useAppStore((s) => s.mode);
  const localStream = useAppStore((s) => s.localStream);
  const remoteStream = useAppStore((s) => s.remoteStream);
  const camOn = useAppStore((s) => s.camOn);
  const quality = useAppStore((s) => s.quality);
  const chatOpen = useAppStore((s) => s.chatOpen);
  const setChatOpen = useAppStore((s) => s.setChatOpen);
  const stageRef = useRef(null);
  const [isFullscreen, toggleFullscreen] = useFullscreen(stageRef);
  const [reporting, setReporting] = useState(false);
  const textOnly = mode === 'text';

  // Direct navigation / End call -> back to landing page
  useEffect(() => {
    if (phase === 'idle') navigate('/', { replace: true });
  }, [phase, navigate]);

  // Leaving the page (browser back, tab close) must end the call and release the camera.
  // Deferred check keeps React StrictMode's simulated unmount from killing a live session.
  useEffect(() => {
    mounted += 1;
    const onUnload = () => endChat();
    window.addEventListener('pagehide', onUnload);
    return () => {
      mounted -= 1;
      window.removeEventListener('pagehide', onUnload);
      setTimeout(() => {
        if (mounted === 0 && useAppStore.getState().phase !== 'idle') endChat();
      }, 80);
    };
  }, []);

  // Keep the screen on while searching / in a call
  useWakeLock(phase === 'searching' || phase === 'connecting' || phase === 'connected');

  // Swipe left on the video to skip to the next person (like short-video apps)
  const touch = useRef(null);
  const onTouchStart = useCallback((e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  }, []);
  const onTouchEnd = useCallback((e) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = Math.abs(t.clientY - s.y);
    if (dx < -110 && dy < 60 && useAppStore.getState().phase === 'connected') {
      haptic(20);
      nextPartner();
    }
  }, []);

  const openReport = useCallback(() => setReporting(true), []);
  const toggleChat = useCallback(() => setChatOpen(!useAppStore.getState().chatOpen), [setChatOpen]);

  if (phase === 'error') return <ErrorScreen />;

  const searching = phase === 'searching';
  const connecting = phase === 'connecting';

  return (
    <div className="flex h-full">
      {/* ---------- Stage ---------- */}
      <section ref={stageRef} className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-neutral-950 text-white">
        {/* top bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 pt-[max(env(safe-area-inset-top),0.75rem)] sm:p-4">
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden sm:block"><Logo /></div>
            <StatusChip />
            {!textOnly && phase === 'connected' && <QualityIndicator quality={quality} />}
          </div>
          <div className="pointer-events-auto flex items-center gap-2">
            <OnlineBadge className="!bg-black/50 !text-white !border-white/10" />
            <button
              onClick={openReport}
              disabled={phase !== 'connected'}
              aria-label="Report"
              className="grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur disabled:opacity-40 sm:hidden"
            >
              <Flag size={16} />
            </button>
          </div>
        </div>

        {textOnly ? (
          <div className="relative flex min-h-0 flex-1 items-stretch justify-center bg-surface pt-16">
            <div className="flex w-full max-w-2xl flex-col"><ChatPanel full /></div>
          </div>
        ) : (
          <div className="relative min-h-0 flex-1" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {remoteStream && phase === 'connected' ? (
              <VideoTile stream={remoteStream} className="h-full w-full bg-black object-contain sm:object-cover" />
            ) : (
              <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(124,92,255,.25),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(34,211,238,.18),transparent_50%)]">
                <Users size={56} className="text-white/20" />
              </div>
            )}

            {/* floating self preview */}
            <div className="absolute bottom-24 right-3 z-20 h-32 w-24 overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 shadow-card transition-all sm:bottom-28 sm:right-4 sm:h-44 sm:w-32 md:h-52 md:w-40">
              {localStream && camOn ? (
                <VideoTile stream={localStream} muted mirror className="h-full w-full object-cover" aria-label="Your camera" />
              ) : (
                <div className="grid h-full place-items-center text-white/50"><CameraOff size={26} /></div>
              )}
              <span className="absolute bottom-1.5 left-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold">You</span>
            </div>
          </div>
        )}

        {(searching || connecting) && <SearchingScreen connecting={connecting} />}

        {/* controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3 safe-bottom sm:pb-5">
          <div className="pointer-events-auto max-w-full overflow-x-auto">
            <ControlBar
              textOnly={textOnly}
              isFullscreen={isFullscreen}
              onFullscreen={toggleFullscreen}
              onReport={openReport}
              onToggleChat={toggleChat}
            />
          </div>
        </div>
      </section>

      {/* ---------- Desktop chat ---------- */}
      {!textOnly && (
        <div className="hidden w-[360px] shrink-0 lg:block xl:w-[400px]">
          <ChatPanel />
        </div>
      )}

      {/* ---------- Mobile chat sheet ---------- */}
      {!textOnly && chatOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setChatOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-x-0 bottom-0 h-[70dvh] animate-fadeUp overflow-hidden rounded-t-3xl" onClick={(e) => e.stopPropagation()}>
            <ChatPanel onClose={() => setChatOpen(false)} full />
          </div>
        </div>
      )}

      {reporting && <ReportModal onClose={() => setReporting(false)} />}
    </div>
  );
}
