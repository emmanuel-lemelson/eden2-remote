"use client";

import { useCallback, useEffect, useState } from "react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  index?: number;
  sizes?: string;
  srcSet?: string;
  avifSrcSet?: string;
  className?: string;
};

// Top 4 photos (immediately visible above the fold) get VIP bandwidth priority.
const VIP_IMAGE_COUNT = 4;
// A small first batch loads eagerly right behind the top 4; the rest arrive via
// the background waterfall below. Keeping this small leaves bandwidth for LCP.
const INITIAL_EAGER_COUNT = 10;
const DEFAULT_SIZES = "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw";

export function GalleryImage({
  src,
  alt,
  width,
  height,
  sizes,
  srcSet,
  avifSrcSet,
  index = 0,
  className,
}: Props) {
  const isVip = index < VIP_IMAGE_COUNT;
  const isInitialEager = index < INITIAL_EAGER_COUNT;
  const [eagerOverride, setEagerOverride] = useState(isInitialEager);
  // The initial batch skips the fade-in so it is visible in the server HTML and
  // can paint (and count as LCP) before hydration instead of waiting for onLoad.
  // Masonry columns reorder tiles, so 10 (not 4) covers every tile in the first
  // viewport on both the 2-column (mobile) and 3-column (desktop) layouts.
  const [isLoaded, setIsLoaded] = useState(isInitialEager);

  // Cached images can finish loading before React attaches onLoad. The ref
  // callback checks `complete` on mount so they don't stay stuck at opacity 0.
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) setIsLoaded(true);
  }, []);

  // Top-to-bottom background waterfall: once the initial above-the-fold batch
  // has a head start, promote remaining gallery images to eager in top-down waves
  // so they are already downloaded before the guest scrolls down.
  useEffect(() => {
    if (isInitialEager) return;

    const batchIndex = Math.floor((index - INITIAL_EAGER_COUNT) / 8);
    const delayMs = 300 + batchIndex * 180;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const scheduleWave = () => {
      timerId = setTimeout(() => {
        setEagerOverride(true);
      }, delayMs);
    };

    if (document.readyState === "complete") {
      scheduleWave();
    } else {
      window.addEventListener("load", scheduleWave, { once: true });
    }

    return () => {
      window.removeEventListener("load", scheduleWave);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [index, isInitialEager]);

  const classes = ["block h-auto w-full object-cover gallery-img"];
  if (isLoaded) classes.push("is-loaded");
  if (className && className.trim().length > 0) {
    classes.push(className);
  }

  const ASSET_VERSION = "20261203";
  const bustUrl = (u: string) => (u.includes("?") ? u : `${u}?v=${ASSET_VERSION}`);
  const bustSrcSet = (set?: string) =>
    set
      ? set
          .split(",")
          .map((part) => {
            const trimmed = part.trim();
            const spaceIdx = trimmed.lastIndexOf(" ");
            if (spaceIdx === -1) return bustUrl(trimmed);
            return `${bustUrl(trimmed.slice(0, spaceIdx))} ${trimmed.slice(spaceIdx + 1)}`;
          })
          .join(", ")
      : undefined;

  const resolvedSizes = sizes ?? DEFAULT_SIZES;
  const shouldLoadEager = isInitialEager || eagerOverride;
  const bustedAvifSrcSet = bustSrcSet(avifSrcSet);
  const bustedSrcSet = bustSrcSet(srcSet);
  const bustedSrc = bustUrl(src);

  return (
    <picture>
      {bustedAvifSrcSet ? (
        <source type="image/avif" srcSet={bustedAvifSrcSet} sizes={resolvedSizes} />
      ) : null}
      {bustedSrcSet ? (
        <source type="image/webp" srcSet={bustedSrcSet} sizes={resolvedSizes} />
      ) : null}
      <img
        ref={imgRef}
        src={bustedSrc}
        sizes={resolvedSizes}
        alt={alt}
        loading={shouldLoadEager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={isVip ? "high" : isInitialEager ? "auto" : "low"}
        width={width}
        height={height}
        onLoad={() => setIsLoaded(true)}
        className={classes.join(" ")}
        style={{
          aspectRatio: `${width} / ${height}`,
          backgroundColor: "var(--color-eggshell)",
        }}
      />
    </picture>
  );
}
