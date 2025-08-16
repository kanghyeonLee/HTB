import React, { useRef, useEffect } from 'react';
import Hls from 'hls.js';

export default function PreviewVideo({ url, token }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (Hls.isSupported()) {
      const hls = new Hls({
        xhrSetup: (xhr, url) => {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
      });
      hls.loadSource(url);
      hls.attachMedia(v);
      return () => hls.destroy();
    } else {
      v.src = url;
    }
  }, [url, token]);

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload="metadata"
      style={{
        width: '100%',
        height: 180,
        objectFit: 'cover',
        borderRadius: 4,
        cursor: 'pointer'
      }}
      onMouseEnter={e => e.currentTarget.play().catch(()=>{})}
      onMouseLeave={e => {
        e.currentTarget.pause();
        e.currentTarget.currentTime = 0;
      }}
    />
  );
}
