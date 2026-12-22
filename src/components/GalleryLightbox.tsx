"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Lightbox, { type SlideImage } from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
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
  const [deviceZoomed, setDeviceZoomed] = useState(false);

  // The viewer has no zoom of its own, but it must not block the device's:
  // the library cancels trackpad pinch, and one finger should pan once zoomed in.
  useEffect(() => {
    if (!isOpen) return;
    const viewport = window.visualViewport;
    const onResize = () => setDeviceZoomed((viewport?.scale ?? 1) > 1.01);
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) event.stopPropagation();
    };
    onResize();
    viewport?.addEventListener("resize", onResize);
    window.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => {
      viewport?.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel, { capture: true });
    };
  }, [isOpen]);

  // Close on a real tap or click beside the photo. The library's own version also
  // fires when the browser takes over a touch, so a pinch would close the viewer.
  useEffect(() => {
    if (!isOpen) return;
    let start = { x: 0, y: 0 };
    const onPointerDown = (event: PointerEvent) => {
      start = { x: event.clientX, y: event.clientY };
    };
    const onClick = (event: MouseEvent) => {
      const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10;
      const beside =
        event.target instanceof Element &&
        event.target.matches(".eden-lightbox .yarl__slide, .eden-lightbox .yarl__slide_wrapper");
      if (beside && !moved) onClose();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("click", onClick);
    };
  }, [isOpen, onClose]);

  return (
    <Lightbox
      open={isOpen}
      close={onClose}
      index={activeIndex ?? 0}
      slides={slides}
      plugins={[Thumbnails, Counter]}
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
        closeOnPullDown: !deviceZoomed,
        disableSwipeNavigation: deviceZoomed,
        closeOnEscape: true,
        aria: true,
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
        controls: () =>
          isOpen ? (
            <Link
              href="/contact/"
              className="eden-lightbox-inquire"
              onClick={() =>
                captureEvent("gallery_lightbox_inquire", { photo_caption: photos[activeIndex].caption })
              }
            >
              <span>Inquire about Eden</span>
            </Link>
          ) : null,
      }}
      className={deviceZoomed ? "eden-lightbox eden-lightbox-zoomed" : "eden-lightbox"}
    />
  );
}
