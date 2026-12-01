import { Settings, Moon, Sun, Globe, ShieldCheck } from 'lucide-react';
import Modal from './Modal';
import InstallButton from './InstallButton';
import { useAppStore } from '../context/useAppStore';
import { LANGUAGES } from '../utils/i18n';

export default function SettingsSheet({ onClose }) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const matchLanguage = useAppStore((s) => s.matchLanguage);
  const setMatchLanguage = useAppStore((s) => s.setMatchLanguage);

  return (
    <Modal title="Settings" icon={Settings} onClose={onClose}>
      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold"><Globe size={15} /> App language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-surface2 px-3 text-sm">
            {LANGUAGES.filter((l) => l.code !== 'any').map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold"><Globe size={15} /> Match me with people who speak</span>
          <select value={matchLanguage} onChange={(e) => setMatchLanguage(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-surface2 px-3 text-sm">
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>

        <button onClick={toggleTheme} className="flex w-full items-center justify-between rounded-xl border border-line bg-surface2 px-4 py-3 text-sm font-semibold">
          <span className="flex items-center gap-2">{theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />} Theme</span>
          <span className="text-muted">{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>

        <InstallButton />

        <div className="rounded-xl bg-brand/10 p-4 text-xs leading-relaxed text-muted">
          <p className="mb-1 flex items-center gap-2 font-semibold text-ink"><ShieldCheck size={15} /> Safety</p>
          18+ only. Never share personal details. Video and audio are peer-to-peer and never recorded. Report or block anyone from the call screen.
        </div>
      </div>
    </Modal>
  );
}
