"use client";

import Link from "next/link";
import { useMemo } from "react";
import Lightbox, { type SlideImage } from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import { captureEvent } from "@/lib/analytics";
import type { ChapterPhoto } from "@/types/gallery";

type Props = {
  photos: ChapterPhoto[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
};

const ASSET_VERSION = "20261203";

function bustUrl(u: string) {
  return u.includes("?") ? u : `${u}?v=${ASSET_VERSION}`;
}

function parseSrcSet(
  srcset: string | undefined,
  naturalWidth: number,
  naturalHeight: number,
): SlideImage["srcSet"] {
  if (!srcset) return undefined;
  const aspect = naturalHeight / naturalWidth;
  const parsed = srcset
    .split(",")
    .map((entry) => {
      const parts = entry.trim().split(/\s+/);
      const url = parts[0];
      const descriptor = parts[1];
      const w = descriptor?.endsWith("w") ? parseInt(descriptor, 10) : NaN;
      if (!url || Number.isNaN(w) || w <= 0) return null;
      return {
        src: bustUrl(url),
        width: w,
        height: Math.round(w * aspect),
      };
    })
    .filter((item): item is { src: string; width: number; height: number } => item !== null);

  return parsed.length > 0 ? parsed : undefined;
}

function getThumbSrc(photo: ChapterPhoto): string {
  if (photo.srcset) {
    const firstEntry = photo.srcset.split(",")[0]?.trim();
    const url = firstEntry?.split(/\s+/)[0];
    if (url) return bustUrl(url);
  }
  return bustUrl(photo.src);
}

function getBestSrc(photo: ChapterPhoto): string {
  if (photo.srcset) {
    const entries = photo.srcset.split(",").map((p) => p.trim()).filter(Boolean);
    const lastEntry = entries[entries.length - 1];
    const url = lastEntry?.split(/\s+/)[0];
    if (url) return bustUrl(url);
  }
  return bustUrl(photo.src);
}

export function GalleryLightbox({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: Props) {
  const slides = useMemo<SlideImage[]>(
    () =>
      photos.map((photo) => ({
        src: getBestSrc(photo),
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        srcSet: parseSrcSet(photo.srcset, photo.width, photo.height),
        thumbnail: getThumbSrc(photo),
      })),
    [photos],
  );

  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const caption = isOpen ? photos[activeIndex].caption : "";

  return (
    <Lightbox
      open={isOpen}
      close={onClose}
      index={activeIndex ?? 0}
      slides={slides}
      plugins={[Zoom, Thumbnails, Counter]}
      on={{
        view: ({ index }) => {
          if (activeIndex !== null && index !== activeIndex) {
            onChangeIndex(index);
          }
        },
      }}
      carousel={{
        finite: true,
        // Also sets how many thumbnails show on each side.
        preload: 4,
        padding: 0,
        spacing: "16px",
        imageFit: "contain",
      }}
      controller={{
        closeOnBackdropClick: true,
        closeOnPullDown: true,
        closeOnEscape: true,
        aria: true,
      }}
      zoom={{
        maxZoomPixelRatio: 2,
        zoomInMultiplier: 2,
        doubleClickMaxStops: 2,
        scrollToZoom: false,
        pinchZoomV4: true,
      }}
      thumbnails={{
        position: "bottom",
        width: 68,
        height: 48,
        border: 1,
        borderRadius: 6,
        padding: 0,
        gap: 8,
        imageFit: "cover",
        vignette: true,
        showToggle: false,
      }}
      render={{
        buttonZoom: () => null,
        controls: () =>
          caption ? (
            <>
              <div className="eden-lightbox-caption" aria-live="polite">
                {caption}
              </div>
              <Link
                href="/contact/"
                className="eden-lightbox-inquire"
                onClick={() => captureEvent("gallery_lightbox_inquire", { photo_caption: caption })}
              >
                <span>Inquire about Eden</span>
              </Link>
            </>
          ) : null,
      }}
      className="eden-lightbox"
    />
  );
}
