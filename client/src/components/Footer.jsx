import { memo } from 'react';
import Logo from './Logo';

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
        <Logo />
        <p className="text-center">You must be 18 or older. Be respectful — never share personal information with strangers.</p>
        <p>© {new Date().getFullYear()} Omegle. Video and audio are never recorded or stored.</p>
      </div>
    </footer>
  );
}

export default memo(Footer);
