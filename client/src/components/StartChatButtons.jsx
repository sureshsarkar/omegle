import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, MessageSquare, ShieldCheck, CameraOff, Loader2 } from 'lucide-react';
import Modal from './Modal';
import { useAppStore, useT } from '../context/useAppStore';
import { startChat } from '../services/chatController';

let deepLinkHandled = false;

/** Start buttons + age/guidelines gate + camera permission error handling. Used on the landing page. */
export default function StartChatButtons({ size = 'lg' }) {
  const t = useT();
  const navigate = useNavigate();
  const ageAccepted = useAppStore((s) => s.ageAccepted);
  const acceptAge = useAppStore((s) => s.acceptAge);
  const mediaError = useAppStore((s) => s.mediaError);
  const patch = useAppStore((s) => s.patch);
  const [gate, setGate] = useState(null); // pending mode awaiting age confirmation
  const [busy, setBusy] = useState(false);

  const launch = useCallback(async (mode) => {
    setBusy(true);
    const ok = await startChat(mode);
    setBusy(false);
    if (ok) navigate('/chat');
  }, [navigate]);

  const request = (mode) => (ageAccepted ? launch(mode) : setGate(mode));

  // App shortcuts / deep links: /?start=video | /?start=text (handled once per page load)
  useEffect(() => {
    if (deepLinkHandled) return;
    const mode = new URLSearchParams(window.location.search).get('start');
    if (mode === 'video' || mode === 'text') {
      deepLinkHandled = true;
      window.history.replaceState(null, '', '/');
      request(mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirm = () => {
    acceptAge();
    const mode = gate;
    setGate(null);
    launch(mode);
  };

  const big = size === 'lg';
  return (
    <>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <button
          onClick={() => request('video')}
          disabled={busy}
          className={`btn-primary ${big ? 'px-8 py-4 text-lg' : ''}`}
        >
          {busy ? <Loader2 className="animate-spin" size={22} /> : <Video size={22} />}
          {t('startVideo')}
        </button>
        <button onClick={() => request('text')} disabled={busy} className={`btn-ghost ${big ? 'px-6 py-4 text-base' : ''}`}>
          <MessageSquare size={20} />
          {t('startText')}
        </button>
      </div>

      {gate && (
        <Modal title="Before you start" icon={ShieldCheck} onClose={() => setGate(null)}>
          <ul className="mb-5 space-y-2 text-sm text-muted">
            <li>• You must be <b className="text-ink">18 years or older</b> to use this service.</li>
            <li>• Never share personal details, addresses, or financial information.</li>
            <li>• Nudity, harassment, hate and illegal content are prohibited and will get you blocked.</li>
            <li>• Video and audio are peer-to-peer and are <b className="text-ink">never recorded or stored</b>.</li>
            <li>• You can report or block anyone at any time.</li>
          </ul>
          <div className="flex gap-3">
            <button className="btn-ghost flex-1" onClick={() => setGate(null)}>Cancel</button>
            <button className="btn-primary flex-1" onClick={confirm}>I’m 18+ and agree</button>
          </div>
        </Modal>
      )}

      {mediaError && (
        <Modal title="Camera or microphone unavailable" icon={CameraOff} tone="danger" onClose={() => patch({ mediaError: null })}>
          <p className="mb-5 text-sm text-muted">{mediaError.message}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button className="btn-ghost flex-1" onClick={() => { patch({ mediaError: null }); launch('text'); }}>
              <MessageSquare size={18} /> Continue with text only
            </button>
            <button className="btn-primary flex-1" onClick={() => { patch({ mediaError: null }); launch('video'); }}>
              Try again
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
