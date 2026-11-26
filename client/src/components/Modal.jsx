import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, icon: Icon, tone = 'brand' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toneCls = tone === 'danger' ? 'bg-red-500/15 text-red-400' : 'bg-brand/15 text-brand-400';

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-black/60 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="card max-h-[92dvh] w-full max-w-md animate-pop overflow-y-auto rounded-b-none p-6 sm:rounded-b-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {Icon && <span className={`grid h-10 w-10 place-items-center rounded-xl ${toneCls}`}><Icon size={20} /></span>}
            <h2 className="text-lg font-bold">{title}</h2>
          </div>
          {onClose && (
            <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-surface2" aria-label="Close">
              <X size={18} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
