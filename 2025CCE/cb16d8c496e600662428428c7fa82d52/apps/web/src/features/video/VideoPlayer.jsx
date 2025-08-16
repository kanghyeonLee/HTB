import React, { useRef, useEffect } from 'react';
import Hls from 'hls.js';

export default function VideoPlayer({ video, token }) {
  const videoRef = useRef();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (Hls.isSupported()) {
      const hls = new Hls({
        xhrSetup: (xhr, url) => {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
      });
      hls.loadSource(video.url);
      hls.attachMedia(v);
      return () => hls.destroy();
    } else {
      v.src = video.url;
      v.crossOrigin = 'use-credentials'; 
    }
  }, [video.url, token]);

  return (
    <video
      ref={videoRef}
      controls
      autoPlay
      loop
      style={{ maxheight: '90vh', width: 'auto' }}
    />
  );
}