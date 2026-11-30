import { Link } from 'react-router-dom';

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9b82ff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#lg)" />
      <circle cx="24" cy="32" r="9" fill="none" stroke="#fff" strokeWidth="5" />
      <circle cx="42" cy="32" r="9" fill="none" stroke="#fff" strokeWidth="5" opacity=".75" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-xl" aria-label="Omegle home">
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">
        Om<span className="text-gradient">egle</span>
      </span>
    </Link>
  );
}
