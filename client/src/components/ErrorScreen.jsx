import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { WifiOff, RefreshCw, Shuffle, Home } from 'lucide-react';
import { useAppStore, useT } from '../context/useAppStore';
import { reconnect, findAnother, endChat } from '../services/chatController';

function ErrorScreen() {
  const t = useT();
  const navigate = useNavigate();
  const error = useAppStore((s) => s.error);
  const fatal = error?.kind === 'banned' || error?.kind === 'duplicate_session';

  const home = () => { endChat(); navigate('/'); };

  return (
    <div className="grid h-full place-items-center p-6">
      <div className="card w-full max-w-md animate-pop p-8 text-center">
        <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-red-500/15 text-red-400">
          <WifiOff size={30} />
        </span>
        <h2 className="text-2xl font-extrabold">{error?.title || t('errorTitle')}</h2>
        <p className="mt-2 text-sm text-muted">{error?.message || 'Something went wrong with the connection.'}</p>
        <div className="mt-7 flex flex-col gap-3">
          {!fatal && (
            <>
              <button className="btn-primary" onClick={reconnect}><RefreshCw size={18} /> {t('reconnect')}</button>
              <button className="btn-ghost" onClick={findAnother}><Shuffle size={18} /> {t('findAnother')}</button>
            </>
          )}
          <button className="btn-ghost" onClick={home}><Home size={18} /> {t('home')}</button>
        </div>
      </div>
    </div>
  );
}

export default memo(ErrorScreen);
