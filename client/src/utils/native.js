/** Small helpers that make the web app feel native on phones. All are no-ops where unsupported. */
export const haptic = (pattern = 12) => {
  try { navigator.vibrate?.(pattern); } catch { /* ignore */ }
};

export const isTouch = () => window.matchMedia?.('(pointer: coarse)').matches;
