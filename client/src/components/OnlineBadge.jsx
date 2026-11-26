import { memo } from 'react';
import { useAppStore, useT } from '../context/useAppStore';

function OnlineBadge({ className = '' }) {
  const t = useT();
  const count = useAppStore((s) => s.onlineCount);
  const status = useAppStore((s) => s.socketStatus);
  const ok = status === 'connected';
  return (
    <div className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-sm font-medium backdrop-blur ${className}`}>
      <span className="relative flex h-2.5 w-2.5">
        {ok && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${ok ? 'bg-emerald-400' : 'bg-amber-400'}`} />
      </span>
      <span>
        <b>{ok ? count.toLocaleString() : '—'}</b> <span className="text-muted">{ok ? t('online') : 'connecting…'}</span>
      </span>
    </div>
  );
}

export default memo(OnlineBadge);
