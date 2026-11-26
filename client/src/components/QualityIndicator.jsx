import { memo } from 'react';

const META = {
  good: { label: 'Good connection', color: 'bg-emerald-400', bars: 3 },
  fair: { label: 'Fair connection', color: 'bg-amber-400', bars: 2 },
  poor: { label: 'Poor connection', color: 'bg-red-400', bars: 1 },
  unknown: { label: 'Measuring…', color: 'bg-muted', bars: 0 },
};

function QualityIndicator({ quality }) {
  const m = META[quality] || META.unknown;
  return (
    <div className="flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur" title={m.label}>
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`w-1 rounded-sm ${i <= m.bars ? m.color : 'bg-white/25'}`} style={{ height: 4 + i * 3 }} />
        ))}
      </span>
      <span className="hidden sm:inline">{m.label}</span>
    </div>
  );
}

export default memo(QualityIndicator);
