import { useEffect, useRef } from 'react';

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260601_110537_3a579fa0-7bbc-4d94-9d25-0e816c7840f5.mp4';

export function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);

  // Desktop Mouse Scrubbing Hook
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const applySeek = () => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (isSeekingRef.current) return;

      const nextTime = targetTimeRef.current;
      if (Math.abs(video.currentTime - nextTime) < 0.005) return;

      isSeekingRef.current = true;
      video.currentTime = nextTime;
    };

    const handleSeeked = () => {
      isSeekingRef.current = false;
      if (
        window.innerWidth >= 1024 &&
        Number.isFinite(video.duration) &&
        video.duration > 0 &&
        Math.abs(video.currentTime - targetTimeRef.current) >= 0.01
      ) {
        applySeek();
      }
    };

    const handleLoadedMetadata = () => {
      if (window.innerWidth >= 1024) {
        video.pause();
        targetTimeRef.current = video.currentTime || 0;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;

      if (prevXRef.current === null) {
        prevXRef.current = e.clientX;
        return;
      }

      const delta = e.clientX - prevXRef.current;
      prevXRef.current = e.clientX;

      const timeDelta = (delta / window.innerWidth) * 0.8 * video.duration;
      const clamped = Math.max(
        0,
        Math.min(video.duration, targetTimeRef.current + timeDelta)
      );

      targetTimeRef.current = clamped;
      applySeek();
    };

    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Mobile Autoplay Hook
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlaybackMode = () => {
      if (window.innerWidth < 1024) {
        video.loop = true;
        video.autoplay = true;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Autoplay blocked by browser policy; keep silent
          });
        }
      } else {
        video.autoplay = false;
        video.pause();
      }
    };

    syncPlaybackMode();
    window.addEventListener('resize', syncPlaybackMode, { passive: true });

    return () => {
      window.removeEventListener('resize', syncPlaybackMode);
    };
  }, []);

  return (
    <div className="order-last lg:order-none relative lg:absolute lg:inset-0 lg:z-0 overflow-hidden pointer-events-none w-full aspect-square md:aspect-video lg:aspect-auto lg:h-full bg-neutral-50 lg:bg-transparent">
      <video
        ref={videoRef}
        src={VIDEO_URL}
        muted
        playsInline
        preload="auto"
        className="w-full h-full object-cover object-right lg:object-right-bottom"
      />
      {/* Left daylight readability scrim on desktop so hero text never clashes with video frames */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-white via-white/90 to-transparent"
      />
    </div>
  );
}
