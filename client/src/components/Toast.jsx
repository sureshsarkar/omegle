import { useEffect } from 'react';
import { Info } from 'lucide-react';
import { useAppStore } from '../context/useAppStore';

export default function Toast() {
  const notice = useAppStore((s) => s.notice);
  const clear = useAppStore((s) => s.clearNotice);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(clear, 4000);
    return () => clearTimeout(id);
  }, [notice, clear]);

  if (!notice) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[80] flex justify-center px-4" role="status" aria-live="polite">
      <div key={notice.id} className="glass pointer-events-auto flex max-w-md animate-pop items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-card">
        <Info size={16} className="shrink-0 text-brand-400" />
        {notice.text}
      </div>
    </div>
  );
}
