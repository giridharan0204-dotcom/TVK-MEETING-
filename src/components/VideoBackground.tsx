import React, { useState, useEffect, useRef } from 'react';

/**
 * Pure, automatic decorative background video layer.
 * - Starts automatically and instantly on page load.
 * - Uses web-optimized faststart MP4 with high-speed keyframe indexing.
 * - Zero delay, muted, continuous loop, stays strictly behind UI.
 * - Includes high-fidelity poster frame to guarantee zero flicker.
 */
export const VideoBackground: React.FC = () => {
  const [hasError, setHasError] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Respect prefers-reduced-motion for accessibility
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(motionQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches);
    };

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
      return () => motionQuery.removeEventListener('change', handleMotionChange);
    }
  }, []);

  // Force play immediately as soon as DOM element mounts
  useEffect(() => {
    const video = videoRef.current;
    if (video && !isReducedMotion) {
      video.defaultMuted = true;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // In case browser requires explicit loadeddata event
          video.addEventListener(
            'loadeddata',
            () => {
              video.play().catch(() => {});
            },
            { once: true }
          );
        });
      }
    }
  }, [isReducedMotion]);

  return (
    <div 
      id="tvk-video-background-layer"
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 1. Base Dark Solid Canvas for cold load / fallback */}
      <div className="absolute inset-0 bg-[#2b0303]" />

      {/* 2. Fullscreen Auto-Playing Looping Muted Native HTML5 Background Video */}
      {!hasError && !isReducedMotion ? (
        <video
          ref={videoRef}
          src="/background-video.mp4"
          poster="/video-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setHasError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.95] contrast-[1.05] will-change-transform"
        />
      ) : (
        /* Static Fallback if video error or reduced motion is active */
        <div className="absolute inset-0 bg-gradient-to-b from-[#4a0606] via-[#380404] to-[#260303]">
          <img 
            src="/video-poster.jpg" 
            alt="TVK Background" 
            className="w-full h-full object-cover filter brightness-[0.8]" 
          />
        </div>
      )}

      {/* 3. Dark TVK-Themed Semi-Transparent Overlay with 20% reduced darkness for enhanced video visibility */}
      <div 
        className="absolute inset-0 bg-gradient-to-b from-[#380404]/60 via-[#4a0606]/55 to-[#260303]/65" 
      />

      {/* 4. Subtle Radial Vignette for centering focus on content */}
      <div 
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(38,3,3,0.35)_100%)]" 
      />
    </div>
  );
};
