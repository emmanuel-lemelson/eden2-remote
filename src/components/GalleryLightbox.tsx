"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryImageItem } from "@/types/gallery";

export type LightboxPhoto = GalleryImageItem & {
  sectionTitle: string;
  resolvedAlt: string;
};

type Props = {
  photos: LightboxPhoto[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
};

const ASSET_VERSION = "20261203";

function bustUrl(u: string) {
  return u.includes("?") ? u : `${u}?v=${ASSET_VERSION}`;
}

function bustSrcSet(set?: string) {
  if (!set) return undefined;
  return set
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      const spaceIdx = trimmed.lastIndexOf(" ");
      if (spaceIdx === -1) return bustUrl(trimmed);
      return `${bustUrl(trimmed.slice(0, spaceIdx))} ${trimmed.slice(spaceIdx + 1)}`;
    })
    .join(", ");
}

function getThumbSrc(photo: LightboxPhoto): string {
  if (photo.srcset) {
    const firstEntry = photo.srcset.split(",")[0]?.trim();
    const url = firstEntry?.split(/\s+/)[0];
    if (url) return bustUrl(url);
  }
  return bustUrl(photo.src);
}

function getBestSrc(photo: LightboxPhoto): string {
  if (photo.srcset) {
    const entries = photo.srcset.split(",").map((p) => p.trim()).filter(Boolean);
    const lastEntry = entries[entries.length - 1];
    const url = lastEntry?.split(/\s+/)[0];
    if (url) return bustUrl(url);
  }
  return bustUrl(photo.src);
}

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) {
    return cachedSupportsDisplayTransition;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

export function GalleryLightbox({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isClosingRef = useRef(false);

  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Touch & pointer gesture refs
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTime: number;
    axis: "x" | "y" | null;
    startPanX: number;
    startPanY: number;
    pointerId: number | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    axis: null,
    startPanX: 0,
    startPanY: 0,
    pointerId: null,
  });

  const lastTapRef = useRef<number>(0);
  const backdropPressRef = useRef(false);
  const didMoveRef = useRef(false);

  const isEmptyBackdrop = (el: HTMLElement) => !el.closest("img, button");

  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const currentPhoto = isOpen ? photos[activeIndex] : null;
  const total = photos.length;
  const hasPrev = isOpen && activeIndex > 0;
  const hasNext = isOpen && activeIndex < total - 1;

  const resetZoomAndDrag = useCallback(() => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, []);

  const requestAnimatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || isClosingRef.current) return;
    isClosingRef.current = true;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 350)),
        ]);
      }
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
    isClosingRef.current = false;
  }, []);

  // Open / close native <dialog> via showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      isClosingRef.current = false;
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
      // Ensure close button is focused for keyboard accessibility
      closeBtnRef.current?.focus({ preventScroll: true });
    } else if (dialog.open) {
      void requestAnimatedClose();
    }
  }, [isOpen, requestAnimatedClose]);

  // Intercept native cancel (Esc / mobile back gesture) to run exit transition
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void requestAnimatedClose();
    };

    const handleClose = () => {
      dialog.returnValue = "";
      isClosingRef.current = false;
      resetZoomAndDrag();
      onClose();
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose, requestAnimatedClose, resetZoomAndDrag]);

  const goPrev = useCallback(() => {
    if (!isOpen || activeIndex <= 0) return;
    resetZoomAndDrag();
    onChangeIndex(activeIndex - 1);
  }, [activeIndex, isOpen, onChangeIndex, resetZoomAndDrag]);

  const goNext = useCallback(() => {
    if (!isOpen || activeIndex >= total - 1) return;
    resetZoomAndDrag();
    onChangeIndex(activeIndex + 1);
  }, [activeIndex, isOpen, onChangeIndex, resetZoomAndDrag, total]);

  // Keyboard navigation while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Home") {
        e.preventDefault();
        resetZoomAndDrag();
        onChangeIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        resetZoomAndDrag();
        onChangeIndex(total - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, isOpen, onChangeIndex, resetZoomAndDrag, total]);

  // Preload adjacent high-res photos for instant navigation
  useEffect(() => {
    if (!isOpen) return;
    const neighbors = [activeIndex - 1, activeIndex + 1].filter(
      (idx) => idx >= 0 && idx < total,
    );
    const preloaded: HTMLImageElement[] = [];
    for (const idx of neighbors) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = getBestSrc(photos[idx]);
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [activeIndex, isOpen, photos, total]);

  // Keep active thumbnail smoothly centered in the filmstrip
  useEffect(() => {
    if (!isOpen) return;
    const btn = thumbRefs.current[activeIndex];
    if (!btn) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    btn.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeIndex, isOpen]);

  const toggleZoom = useCallback(() => {
    setIsZoomed((prev) => {
      if (prev) setPan({ x: 0, y: 0 });
      return !prev;
    });
  }, []);

  // Pointer / touch swipe + pan + light-dismiss handlers on the main stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    didMoveRef.current = false;
    backdropPressRef.current = isEmptyBackdrop(target);

    // Double-tap detection on touch
    if (e.pointerType === "touch") {
      const now = Date.now();
      if (now - lastTapRef.current < 280 && !backdropPressRef.current) {
        lastTapRef.current = 0;
        toggleZoom();
        return;
      }
      lastTapRef.current = now;
    }

    // Only start drag on touch, or when zoomed on desktop (for panning)
    if (e.pointerType === "touch" || isZoomed) {
      gestureRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        startTime: Date.now(),
        axis: null,
        startPanX: pan.x,
        startPanY: pan.y,
        pointerId: e.pointerId,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerId !== e.pointerId) return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      didMoveRef.current = true;
    }

    if (isZoomed) {
      const maxX = Math.min(window.innerWidth * 0.55, 480);
      const maxY = Math.min(window.innerHeight * 0.55, 400);
      setIsDragging(true);
      setPan({
        x: Math.max(-maxX, Math.min(maxX, g.startPanX + dx)),
        y: Math.max(-maxY, Math.min(maxY, g.startPanY + dy)),
      });
      return;
    }

    if (!g.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      g.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }

    if (g.axis === "x") {
      setIsDragging(true);
      // Add gentle resistance at the first and last photos
      const atEdge = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext);
      setDragOffset({ x: atEdge ? dx * 0.25 : dx, y: 0 });
    } else if (g.axis === "y" && dy > 0) {
      setIsDragging(true);
      setDragOffset({ x: 0, y: dy });
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    const target = e.target as HTMLElement;

    // Light dismiss on empty stage click/tap when not zoomed or dragging
    if (
      backdropPressRef.current &&
      isEmptyBackdrop(target) &&
      !didMoveRef.current &&
      !isDragging &&
      !isZoomed
    ) {
      backdropPressRef.current = false;
      g.active = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      void requestAnimatedClose();
      return;
    }
    backdropPressRef.current = false;

    if (!g.active || g.pointerId !== e.pointerId) return;
    g.active = false;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (isZoomed) {
      setIsDragging(false);
      return;
    }

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const elapsed = Math.max(1, Date.now() - g.startTime);
    const velocityX = Math.abs(dx) / elapsed;

    if (g.axis === "x") {
      const shouldSwitch = Math.abs(dx) > 55 || (Math.abs(dx) > 24 && velocityX > 0.45);
      if (shouldSwitch && dx < 0 && hasNext) {
        goNext();
        return;
      }
      if (shouldSwitch && dx > 0 && hasPrev) {
        goPrev();
        return;
      }
    } else if (g.axis === "y" && dy > 95) {
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
      void requestAnimatedClose();
      return;
    }

    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const handleStagePointerCancel = () => {
    gestureRef.current.active = false;
    backdropPressRef.current = false;
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  // Dynamic opacity while pulling down to dismiss on mobile
  const pullOpacity =
    dragOffset.y > 0 ? Math.max(0.35, 1 - dragOffset.y / 360) : 1;

  const imageTransform = isZoomed
    ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(2)`
    : `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(${
        dragOffset.y > 0 ? Math.max(0.88, 1 - dragOffset.y / 1400) : 1
      })`;

  return (
    <dialog
      ref={dialogRef}
      aria-label={
        currentPhoto
          ? `Photo viewer: ${currentPhoto.sectionTitle}, photo ${(activeIndex ?? 0) + 1} of ${total}`
          : "Photo viewer"
      }
      className="gallery-lightbox"
    >
      {currentPhoto && activeIndex !== null ? (
        <div
          className="flex h-full w-full flex-col bg-[#0b0a09] text-white"
          style={{
            opacity: pullOpacity,
            transition: isDragging ? "none" : "opacity 200ms ease-out",
          }}
        >
          {/* Top bar */}
          <header
            className="z-20 flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4"
            style={{
              paddingTop: "max(0.75rem, env(safe-area-inset-top))",
            }}
          >
            {/* Close button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => void requestAnimatedClose()}
              aria-label="Close photo viewer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 sm:px-4"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
              <span className="hidden sm:inline">Close</span>
            </button>

            {/* Center counter + section context */}
            <div className="flex min-w-0 flex-col items-center text-center">
              <span className="text-sm font-medium tracking-wide text-white tabular-nums">
                {activeIndex + 1} / {total}
              </span>
              <span className="max-w-[200px] truncate text-xs text-white/65 sm:max-w-xs">
                {currentPhoto.sectionTitle}
              </span>
            </div>

            {/* Zoom toggle */}
            <button
              type="button"
              onClick={toggleZoom}
              aria-label={isZoomed ? "Zoom out" : "Zoom in"}
              aria-pressed={isZoomed}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
            >
              {isZoomed ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                  <path d="M8 11h6" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                  <path d="M11 8v6" />
                  <path d="M8 11h6" />
                </svg>
              )}
            </button>
          </header>

          {/* Main photo stage */}
          <div
            ref={stageRef}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerCancel}
            onDoubleClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              toggleZoom();
            }}
            className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-0 sm:px-16 md:px-20 select-none ${
              isZoomed ? "cursor-grab active:cursor-grabbing" : "cursor-default"
            }`}
            style={{ touchAction: "none" }}
          >
            {/* Desktop Previous button */}
            <button
              type="button"
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label="Previous photo"
              className="absolute left-3 z-20 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:pointer-events-none disabled:opacity-25 sm:flex md:left-6"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            {/* Full-resolution image */}
            <div
              key={currentPhoto.src}
              className="flex h-full w-full items-center justify-center p-2 sm:p-4"
              style={{
                transform: imageTransform,
                transition: isDragging
                  ? "none"
                  : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <picture className="flex h-full w-full items-center justify-center">
                {currentPhoto.avifSrcset ? (
                  <source
                    type="image/avif"
                    srcSet={bustSrcSet(currentPhoto.avifSrcset)}
                    sizes="100vw"
                  />
                ) : null}
                {currentPhoto.srcset ? (
                  <source
                    type="image/webp"
                    srcSet={bustSrcSet(currentPhoto.srcset)}
                    sizes="100vw"
                  />
                ) : null}
                <img
                  src={bustUrl(currentPhoto.src)}
                  alt={currentPhoto.resolvedAlt}
                  width={currentPhoto.width}
                  height={currentPhoto.height}
                  decoding="async"
                  draggable={false}
                  className="max-h-full max-w-full rounded-sm object-contain shadow-2xl sm:rounded-md"
                />
              </picture>
            </div>

            {/* Desktop Next button */}
            <button
              type="button"
              onClick={goNext}
              disabled={!hasNext}
              aria-label="Next photo"
              className="absolute right-3 z-20 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:pointer-events-none disabled:opacity-25 sm:flex md:right-6"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* Bottom thumbnail filmstrip */}
          <footer
            className="z-20 shrink-0 border-t border-white/10 bg-[#0b0a09]/90 px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3"
            style={{
              paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))",
            }}
          >
            <div
              role="region"
              aria-label="Photo thumbnails"
              className="lightbox-filmstrip mx-auto flex max-w-5xl items-center gap-1.5 overflow-x-auto py-1 sm:gap-2"
            >
              {photos.map((photo, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={photo.src}
                    ref={(el) => {
                      thumbRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => {
                      resetZoomAndDrag();
                      onChangeIndex(idx);
                    }}
                    aria-label={`View photo ${idx + 1}: ${photo.sectionTitle}`}
                    aria-current={isSelected ? "true" : undefined}
                    className={`relative h-11 w-14 shrink-0 overflow-hidden rounded-md transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-12 sm:w-16 ${
                      isSelected
                        ? "opacity-100 ring-2 ring-white ring-offset-2 ring-offset-[#0b0a09]"
                        : "opacity-40 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={getThumbSrc(photo)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </footer>
        </div>
      ) : null}
    </dialog>
  );
}
