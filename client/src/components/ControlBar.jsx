import { memo } from 'react';
import { Mic, MicOff, Video, VideoOff, SwitchCamera, Maximize, Minimize, SkipForward, PhoneOff, Flag, MessageSquare } from 'lucide-react';
import { useAppStore, useT } from '../context/useAppStore';
import { toggleMic, toggleCam, switchCamera, nextPartner, endChat } from '../services/chatController';

function RoundBtn({ onClick, label, active = true, danger, children, badge, className = '', disabled }) {
  const base = danger
    ? 'bg-red-500 text-white hover:bg-red-400'
    : active
      ? 'bg-white/15 text-white hover:bg-white/25'
      : 'bg-white text-gray-900 hover:bg-white/90';
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full backdrop-blur transition active:scale-90 disabled:opacity-40 sm:h-14 sm:w-14 ${base} ${className}`}
    >
      {children}
      {badge > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </button>
  );
}

function ControlBar({ isFullscreen, onFullscreen, onReport, onToggleChat, textOnly = false }) {
  const t = useT();
  const micOn = useAppStore((s) => s.micOn);
  const camOn = useAppStore((s) => s.camOn);
  const canSwitch = useAppStore((s) => s.canSwitchCamera);
  const unread = useAppStore((s) => s.unread);
  const phase = useAppStore((s) => s.phase);
  const inCall = phase === 'connected' || phase === 'connecting';

  return (
    <div className="flex items-center justify-center gap-1.5 rounded-full bg-black/45 p-1.5 shadow-card backdrop-blur-xl sm:gap-3 sm:p-2.5">
      {!textOnly && (
        <>
          <RoundBtn onClick={toggleMic} label={micOn ? t('mute') : t('unmute')} active={micOn}>
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
          </RoundBtn>
          <RoundBtn onClick={toggleCam} label={camOn ? t('camOff') : t('camOn')} active={camOn}>
            {camOn ? <Video size={20} /> : <VideoOff size={20} />}
          </RoundBtn>
          {canSwitch && (
            <RoundBtn onClick={switchCamera} label={t('flip')} className="md:hidden">
              <SwitchCamera size={20} />
            </RoundBtn>
          )}
          <RoundBtn onClick={onFullscreen} label={t('fullscreen')} className="hidden sm:grid">
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </RoundBtn>
        </>
      )}
      <button
        onClick={nextPartner}
        className="flex h-11 items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-500 to-accent px-4 font-semibold text-white shadow-glow transition hover:brightness-110 active:scale-95 sm:h-14 sm:gap-2 sm:px-7"
      >
        <SkipForward size={20} /> <span>{t('next')}</span>
      </button>
      <RoundBtn onClick={onReport} label={t('report')} disabled={!inCall} className="hidden sm:grid">
        <Flag size={20} />
      </RoundBtn>
      <RoundBtn onClick={onToggleChat} label="Chat" badge={unread} className={textOnly ? 'hidden' : 'lg:hidden'}>
        <MessageSquare size={20} />
      </RoundBtn>
      <RoundBtn onClick={endChat} label={t('end')} danger>
        <PhoneOff size={20} />
      </RoundBtn>
    </div>
  );
}

export default memo(ControlBar);
