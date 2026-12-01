import { create } from 'zustand';

/** PWA install state. The beforeinstallprompt listener is attached at import time (before React mounts). */
export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const ua = navigator.userAgent || '';
export const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isSafariIOS = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);

export const useInstall = create((set) => ({
  deferred: null,
  installed: isStandalone(),
  iosGuide: false,
  setIosGuide: (iosGuide) => set({ iosGuide }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    useInstall.setState({ deferred: e });
  });
  window.addEventListener('appinstalled', () => useInstall.setState({ deferred: null, installed: true }));
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', (e) => {
    if (e.matches) useInstall.setState({ installed: true });
  });
}

/** Trigger the native install dialog (Android/desktop Chrome/Edge) or the iOS how-to. */
export async function installApp() {
  const { deferred } = useInstall.getState();
  if (deferred) {
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    useInstall.setState({ deferred: null, installed: outcome === 'accepted' });
    return outcome;
  }
  if (isIOS) useInstall.getState().setIosGuide(true);
  return null;
}

/** Whether an install affordance should be shown at all. */
export function useCanInstall() {
  const deferred = useInstall((s) => s.deferred);
  const installed = useInstall((s) => s.installed);
  return !installed && (Boolean(deferred) || isIOS);
}
