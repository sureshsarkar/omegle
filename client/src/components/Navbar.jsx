import { memo, useState } from 'react';
import { Moon, Sun, Globe, Settings } from 'lucide-react';
import Logo from './Logo';
import InstallButton from './InstallButton';
import SettingsSheet from './SettingsSheet';
import { useAppStore, useT } from '../context/useAppStore';
import { LANGUAGES } from '../utils/i18n';

function Navbar() {
  const t = useT();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setMatchLanguage = useAppStore((s) => s.setMatchLanguage);
  const [settings, setSettings] = useState(false);

  const onLang = (e) => {
    setLanguage(e.target.value);
    setMatchLanguage(e.target.value);
  };

  return (
    <>
    <header className="sticky top-0 z-40 glass pt-[env(safe-area-inset-top)]">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
          <a href="#how" className="transition hover:text-ink">{t('how')}</a>
          <a href="#features" className="transition hover:text-ink">{t('features')}</a>
          <a href="#safety" className="transition hover:text-ink">{t('safety')}</a>
          <a href="#faq" className="transition hover:text-ink">FAQ</a>
        </div>

        {/* Desktop controls */}
        <div className="hidden items-center gap-2 md:flex">
          <InstallButton variant="compact" />
          <label className="relative flex items-center">
            <Globe size={16} className="pointer-events-none absolute left-3 text-muted" />
            <span className="sr-only">{t('language')}</span>
            <select
              value={language}
              onChange={onLang}
              className="h-10 cursor-pointer appearance-none rounded-xl border border-line bg-surface2 pl-9 pr-3 text-sm font-medium text-ink"
            >
              {LANGUAGES.filter((l) => l.code !== 'any').map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </label>
          <button
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface2 text-ink transition hover:bg-line"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Mobile: app-style header with a settings sheet */}
        <div className="flex items-center gap-2 md:hidden">
          <InstallButton variant="compact" />
          <button
            onClick={() => setSettings(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface2 active:scale-95"
            aria-label="Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </nav>
    </header>
    {/* Rendered outside <header>: its backdrop-filter would otherwise trap position:fixed overlays */}
    {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </>
  );
}

export default memo(Navbar);
