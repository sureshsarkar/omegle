import { memo } from 'react';
import { Search, X } from 'lucide-react';
import { useT } from '../context/useAppStore';
import { endChat } from '../services/chatController';

function SearchingScreen({ connecting = false }) {
  const t = useT();
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-bg/80 p-6 backdrop-blur-md">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="relative mb-8 grid h-32 w-32 place-items-center">
          <span className="absolute inset-0 animate-ping2 rounded-full bg-brand/40" />
          <span className="absolute inset-0 animate-ping2 rounded-full bg-accent/30" style={{ animationDelay: '.8s' }} />
          <span className="relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent text-white shadow-glow">
            <Search size={32} className="animate-pulse" />
          </span>
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">{connecting ? t('connecting') : t('searching')}</h2>
        <p className="mt-2 text-sm text-muted">{connecting ? 'Setting up a secure peer-to-peer connection…' : t('searchingSub')}</p>
        {!connecting && (
          <button onClick={endChat} className="btn-ghost mt-8">
            <X size={18} /> {t('cancel')}
          </button>
        )}
      </div>
    </div>
  );
}

export default memo(SearchingScreen);
