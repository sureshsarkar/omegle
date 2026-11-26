/** Simple sliding-window limiter for per-socket events. */
export function createLimiter(max, windowMs) {
  const hits = [];
  return function allow() {
    const now = Date.now();
    while (hits.length && now - hits[0] > windowMs) hits.shift();
    if (hits.length >= max) return false;
    hits.push(now);
    return true;
  };
}
