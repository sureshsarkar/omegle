import { memo } from 'react';
import { Download, Share, SquarePlus } from 'lucide-react';
import Modal from './Modal';
import { useCanInstall, useInstall, installApp, isSafariIOS } from '../hooks/useInstall';

/** Shows only when installation is possible. variant: 'full' (big CTA) | 'compact' (header pill). */
function InstallButton({ variant = 'full', className = '' }) {
  const can = useCanInstall();
  if (!can) return null;
  if (variant === 'compact') {
    return (
      <button
        onClick={installApp}
        className={`inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-500 to-accent px-3 text-sm font-semibold text-white active:scale-95 ${className}`}
      >
        <Download size={16} /> Install
      </button>
    );
  }
  return (
    <button onClick={installApp} className={`btn-ghost w-full sm:w-auto ${className}`}>
      <Download size={18} /> Install app
    </button>
  );
}

export function IOSInstallGuide() {
  const open = useInstall((s) => s.iosGuide);
  const close = () => useInstall.getState().setIosGuide(false);
  if (!open) return null;
  return (
    <Modal title="Install on iPhone / iPad" icon={Download} onClose={close}>
      {!isSafariIOS && (
        <p className="mb-4 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-400">
          Open this page in <b>Safari</b> to install — other iOS browsers can’t add apps to the Home Screen.
        </p>
      )}
      <ol className="space-y-4 text-sm">
        <li className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2"><Share size={16} /></span>
          <span>Tap the <b>Share</b> button in Safari’s toolbar.</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2"><SquarePlus size={16} /></span>
          <span>Scroll and choose <b>Add to Home Screen</b>.</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2 font-bold">3</span>
          <span>Tap <b>Add</b>. Omegle now opens full screen like a normal app.</span>
        </li>
      </ol>
      <button className="btn-primary mt-6 w-full" onClick={close}>Got it</button>
    </Modal>
  );
}

export default memo(InstallButton);
