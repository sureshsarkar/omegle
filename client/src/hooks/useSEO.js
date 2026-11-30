import { useEffect } from 'react';

const DEFAULT_TITLE = 'Omegle – Free Random Video Chat with Strangers | No Login';

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    const m = selector.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/);
    if (m) el.setAttribute(m[1], m[2]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Per-route title / description / robots. Restores defaults on unmount. */
export function useSEO({ title = DEFAULT_TITLE, description, noindex = false } = {}) {
  useEffect(() => {
    const prevTitle = document.title;
    const robots = document.head.querySelector('meta[name="robots"]');
    const prevRobots = robots?.getAttribute('content');
    const desc = document.head.querySelector('meta[name="description"]');
    const prevDesc = desc?.getAttribute('content');

    document.title = title;
    if (description) setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="robots"]', 'content', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

    return () => {
      document.title = prevTitle;
      if (prevRobots) setMeta('meta[name="robots"]', 'content', prevRobots);
      if (prevDesc) setMeta('meta[name="description"]', 'content', prevDesc);
    };
  }, [title, description, noindex]);
}
