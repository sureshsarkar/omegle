import { memo, useEffect, useRef } from 'react';

/** Attaches a MediaStream to a <video>. Memoised so chat updates never re-render video. */
function VideoTile({ stream, muted = false, mirror = false, className = '', ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream || null;
    if (stream) el.play?.().catch(() => {});
  }, [stream]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={`${mirror ? 'mirror' : ''} ${className}`}
      {...rest}
    />
  );
}

export default memo(VideoTile);
