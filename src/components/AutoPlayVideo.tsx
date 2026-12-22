'use client';

import { useEffect, useRef, useState } from 'react';
import { captureEvent } from '@/lib/analytics';

type AutoPlayVideoProps = {
  src: string;
  poster?: string;
  /** Responsive poster sources; the poster is the LCP element, so keep it light. */
  posterAvifSrcSet?: string;
  posterSrcSet?: string;
  posterSizes?: string;
  className?: string;
};

/**
 * Defers attaching the video `src` (and thus network download) until
 * the element enters the viewport. Autoplays while visible; pauses
 * when scrolled away. Keeps data usage minimal for non-viewing users.
 * Falls back to poster image if video fails to load or play.
 */
export function AutoPlayVideo({
  src,
  poster,
  posterAvifSrcSet,
  posterSrcSet,
  posterSizes = '100vw',
  className,
}: AutoPlayVideoProps) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const failureTrackedRef = useRef(false);

  const reportVideoFailure = (reason: string) => {
    if (failureTrackedRef.current) return;
    failureTrackedRef.current = true;
    captureEvent('hero_video_failed', {
      src,
      reason,
      page_path: window.location.pathname,
    });
  };

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Only observe once; if visible, we load & play. Start observing after the
    // page `load` event so the multi-MB video never competes with the poster
    // (the LCP element) and other critical requests for bandwidth.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );

    let timerId: ReturnType<typeof setTimeout> | null = null;
    const startObserving = () => {
      timerId = setTimeout(() => observer.observe(node), 250);
    };

    if (document.readyState === 'complete') {
      startObserving();
    } else {
      window.addEventListener('load', startObserving, { once: true });
    }

    return () => {
      window.removeEventListener('load', startObserving);
      if (timerId !== null) clearTimeout(timerId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Handle video errors
    const handleError = () => {
      setVideoFailed(true);
      setShowPoster(true);
      reportVideoFailure('media_error');
    };

    // Handle video load failures
    const handleLoadStart = () => {
      // Reset failed state when attempting to load
      setVideoFailed(false);
      // Ensure poster is visible while (re)loading
      setShowPoster(true);
    };

    // When video actually starts playing, fade out the poster
    const handlePlaying = () => {
      setShowPoster(false);
    };

    node.addEventListener('error', handleError);
    node.addEventListener('loadstart', handleLoadStart);
    node.addEventListener('playing', handlePlaying);

    if (shouldLoad) {
      // Attach source directly to <video> for Safari reliability,
      // ensure properties that allow autoplay are set BEFORE load.
      if (node.src !== src) {
        // Important for iOS Safari: attributes + properties must be set prior to load()
        node.muted = true;
        node.setAttribute('muted', '');
        node.playsInline = true;
        node.setAttribute('playsinline', '');
        node.setAttribute('webkit-playsinline', '');
        node.src = src;
        node.load();
      }

      // Try to play immediately; also play on canplay(canplaythrough) as a fallback.
      const play = async () => {
        try {
          await node.play();
        } catch {
          // If play is blocked, try again when enough data has loaded.
          const onCanPlay = async () => {
            try {
              await node.play();
            } catch {
              // If still can't play after loading, fall back to poster image
              setVideoFailed(true);
              reportVideoFailure('autoplay_blocked');
            } finally {
              node.removeEventListener('canplay', onCanPlay);
              node.removeEventListener('canplaythrough', onCanPlay);
            }
          };
          node.addEventListener('canplay', onCanPlay, { once: true });
          node.addEventListener('canplaythrough', onCanPlay, { once: true });
          
          // Set a timeout to fall back to image if video doesn't start loading within reasonable time
          const timeout = setTimeout(() => {
            // Only fall back if video hasn't started loading (readyState 0 = HAVE_NOTHING)
            // If it's loading (readyState > 0), give it more time
            if (node.readyState === 0 && node.networkState === 3) {
              // Network error - video failed to load
              setVideoFailed(true);
              setShowPoster(true);
              reportVideoFailure('network_error');
            } else if (node.readyState === 0) {
              // Still no data after 8 seconds - likely a loading issue
              setVideoFailed(true);
              setShowPoster(true);
              reportVideoFailure('load_timeout');
            }
          }, 8000);
          
          // Clear timeout if video starts loading successfully
          const onLoadedData = () => {
            clearTimeout(timeout);
          };
          const onProgress = () => {
            clearTimeout(timeout);
          };
          
          node.addEventListener('loadeddata', onLoadedData, { once: true });
          node.addEventListener('progress', onProgress, { once: true });
        }
      };
      play();
    } else {
      node.pause();
    }

    return () => {
      node.removeEventListener('error', handleError);
      node.removeEventListener('loadstart', handleLoadStart);
      node.removeEventListener('playing', handlePlaying);
    };
  }, [shouldLoad, src]);

  // Always render both layers and crossfade between them for a smooth transition
  return (
    <div className={`relative h-full w-full ${className ?? ''}`}>
      {/* Fallback poster image (visible immediately) */}
      {poster ? (
        <picture>
          {posterAvifSrcSet ? (
            <source type="image/avif" srcSet={posterAvifSrcSet} sizes={posterSizes} />
          ) : null}
          {posterSrcSet ? (
            <source type="image/webp" srcSet={posterSrcSet} sizes={posterSizes} />
          ) : null}
          <img
            src={poster}
            alt="Eden Estate"
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${showPoster ? 'opacity-100' : 'opacity-0'}`}
          />
        </picture>
      ) : null}

      {/* Video layer fades in once playing */}
      <video
        ref={ref}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${showPoster ? 'opacity-0' : 'opacity-100'}`}
        muted
        loop
        playsInline
        autoPlay
        // Do not fetch any data until visible.
        preload="metadata"
        // No `poster` attribute: the <picture> layer above already shows it,
        // and a second poster request would fetch the full-size image.
        // Attach the source only when allowed to load (handled in effect).
      >
        {/* Intentionally avoid nested <source> for Safari; src set programmatically */}
        Your browser does not support the video tag.
      </video>
    </div>
  );
}

