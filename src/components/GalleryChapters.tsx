"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { GalleryImage } from "@/components/GalleryImage";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { captureEvent } from "@/lib/analytics";
import type { ChapterPhoto, GalleryChapter, GallerySeason } from "@/types/gallery";

const SEASONS: { value: GallerySeason | null; label: string }[] = [
  { value: null, label: "All seasons" },
  { value: "summer", label: "Summer" },
  { value: "autumn", label: "Autumn" },
  { value: "winter", label: "Winter" },
];

/** Combined aspect ratio of a desktop row: about three photos, 260px tall. */
const ROW_RATIO = 4;
/** Content width of .lux-container on desktop. */
const GRID_WIDTH = 1072;

const ratioOf = (photo: ChapterPhoto) => photo.width / photo.height;
const sumRatios = (row: ChapterPhoto[]) => row.reduce((sum, p) => sum + ratioOf(p), 0);

/** Splits photos, in order, into the rows whose heights vary least (including the last). */
function justify(photos: ChapterPhoto[], target: number): ChapterPhoto[][] {
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= photos.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    for (let from = end - 1; from >= 0; from--) {
      const total = sumRatios(photos.slice(from, end));
      const cost = best[from].cost + Math.log(total / target) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
      if (total > target * 2) break;
    }
  }
  const rows: ChapterPhoto[][] = [];
  for (let end = photos.length; end > 0; end = best[end].from) {
    rows.unshift(photos.slice(best[end].from, end));
  }
  return rows;
}

/** Phone rows: one landscape at full width, then two pairs, and so on. Never three across. */
function phoneLayout(photos: ChapterPhoto[]): ChapterPhoto[][] {
  const isWide = (photo: ChapterPhoto) => ratioOf(photo) > 1.2;
  const rows: ChapterPhoto[][] = [];
  for (let i = 0; i < photos.length; ) {
    const afterPairs = rows.slice(-2).every((row) => row.length > 1);
    const alone = isWide(photos[i]) && afterPairs && photos.length - i !== 2;
    const row = photos.slice(i, i + (alone ? 1 : 2));
    rows.push(row);
    i += row.length;
  }
  // If a narrow photo is left alone at the end, give the nearest landscape before it
  // the full width instead, and pair up everything after that.
  const last = rows.at(-1);
  if (last?.length === 1 && !isWide(last[0])) {
    const split = rows.findLastIndex((row) => row.length === 2 && isWide(row[0]));
    if (split >= 0) {
      const [wide, ...rest] = rows.splice(split).flat();
      rows.push([wide]);
      for (let i = 0; i < rest.length; i += 2) rows.push(rest.slice(i, i + 2));
    }
  }
  return rows;
}

type GridProps = {
  photos: ChapterPhoto[];
  rowRatio?: number;
  loadIndex: number;
  onOpen: (photo: ChapterPhoto) => void;
};

function PhotoGrid({
  photos,
  rowRatio = ROW_RATIO,
  loadIndex,
  onOpen,
}: GridProps) {
  const rows = justify(photos, rowRatio);

  // Phones group the same photos into their own rows; each tile carries its share.
  const phoneRows = phoneLayout(photos);
  const phoneStyle = new Map(
    phoneRows.flatMap((items) =>
      items.map((photo) => [
        photo.id,
        { "--share": ratioOf(photo) / sumRatios(items), "--gaps": items.length - 1 },
      ]),
    ),
  );

  const tile = (photo: ChapterPhoto, desktopWidth: number) => (
    <button
      key={photo.id}
      type="button"
      onClick={() => onOpen(photo)}
      aria-label={`View photo: ${photo.caption}`}
      style={{ "--ratio": ratioOf(photo), ...phoneStyle.get(photo.id) } as CSSProperties}
      className="gallery-tile relative block cursor-zoom-in overflow-hidden rounded-xl bg-[#f2e8da] p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] md:rounded-2xl"
    >
      <GalleryImage
        src={photo.src}
        srcSet={photo.srcset}
        avifSrcSet={photo.avifSrcset}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={`(min-width: 1152px) ${Math.round(desktopWidth)}px, (min-width: 768px) ${Math.round((desktopWidth / GRID_WIDTH) * 93)}vw, ${Math.round((phoneStyle.get(photo.id)?.["--share"] ?? 1) * 90)}vw`}
        index={loadIndex + photos.indexOf(photo)}
        className="absolute inset-0 !h-full"
      />
    </button>
  );

  return (
    <div className="gallery-rows">
      {rows.map((items) => (
        <div key={items[0].id} className="gallery-row">
          {items.map((photo) => tile(photo, (GRID_WIDTH * ratioOf(photo)) / sumRatios(items)))}
        </div>
      ))}
    </div>
  );
}

function ChapterNav({ chapters, activeId }: { chapters: GalleryChapter[]; activeId: string | null }) {
  const scrollerRef = useRef<HTMLUListElement>(null);

  // On phones the row scrolls sideways: keep the current chapter in view.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const link = scroller?.querySelector<HTMLElement>("[aria-current]");
    if (!scroller || !link || scroller.scrollWidth <= scroller.clientWidth) return;
    scroller.scrollLeft = link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2;
  }, [activeId]);

  return (
    <nav
      aria-label="Gallery chapters"
      className="sticky top-16 z-30 border-b border-[#ece4d6] bg-[#fdfbf7] md:top-20"
    >
      <ul
        ref={scrollerRef}
        className="gallery-nav-scroller lux-container relative flex gap-7 overflow-x-auto lg:gap-10"
      >
        {chapters.map((chapter) => {
          const active = chapter.id === activeId;
          return (
            <li key={chapter.id} className="flex-none">
              <a
                href={`#${chapter.id}`}
                onClick={() => captureEvent("gallery_chapter_selected", { section_title: chapter.title })}
                aria-current={active ? "location" : undefined}
                className={`flex h-12 items-center whitespace-nowrap text-[15px] underline-offset-[7px] transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#1f1b17] ${
                  active
                    ? "!text-[#1f1b17] !underline !decoration-[#8f7845] !decoration-2"
                    : "!text-[#575049] hover:!text-[#1f1b17]"
                }`}
              >
                {chapter.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** One season's photos, in that season's own order if it has one (unlisted photos go last). */
function inSeason({ photos, seasonOrder }: GalleryChapter, season: GallerySeason): ChapterPhoto[] {
  const order = seasonOrder?.[season] ?? [];
  const rank = (photo: ChapterPhoto) => (order.indexOf(photo.id) + 1 || Infinity);
  return photos
    .filter((photo) => photo.season === season)
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
}

type ChapterProps = {
  chapter: GalleryChapter;
  loadIndex: number;
  onOpen: (chapter: GalleryChapter, photos: ChapterPhoto[], photo: ChapterPhoto) => void;
};

function Chapter({ chapter, loadIndex, onOpen }: ChapterProps) {
  const [season, setSeason] = useState<GallerySeason | null>(null);
  const photos = season ? inSeason(chapter, season) : chapter.photos;

  return (
    <section
      id={chapter.id}
      tabIndex={-1}
      aria-labelledby={`${chapter.id}-title`}
      className="scroll-mt-[4.75rem] pt-14 outline-none first:scroll-mt-[6.25rem] first:pt-5 md:scroll-mt-[5.5rem] md:pt-20 md:first:scroll-mt-[7rem] md:first:pt-8"
    >
      <div className="mb-5 flex flex-col gap-x-10 gap-y-2 md:mb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id={`${chapter.id}-title`}
            className="text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]"
          >
            {chapter.title}
          </h2>
          <p className="mt-2 text-base leading-[1.6] text-[#575049] text-pretty">
            {chapter.intro}{" "}
            <Link
              href={chapter.link.href}
              className="whitespace-nowrap !text-[#1f1b17] !underline !decoration-[#c2a060] underline-offset-[5px] transition-colors duration-200 hover:!decoration-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17]"
            >
              {chapter.link.label}
            </Link>
          </p>
        </div>

        {chapter.seasonal ? (
          <div role="group" aria-label={`${chapter.title} by season`} className="flex gap-5 md:gap-6">
            {SEASONS.map(({ value, label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={season === value}
                onClick={() => {
                  setSeason(value);
                  captureEvent("gallery_season_selected", {
                    section_title: chapter.title,
                    season: value ?? "all",
                  });
                }}
                className={`min-h-11 cursor-pointer whitespace-nowrap text-[15px] underline-offset-[7px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] lg:min-h-0 ${
                  season === value
                    ? "text-[#1f1b17] underline decoration-[#8f7845] decoration-2"
                    : "text-[#575049] hover:text-[#1f1b17]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <PhotoGrid
        key={season}
        photos={photos}
        rowRatio={season ? undefined : chapter.rowRatio}
        loadIndex={loadIndex}
        onOpen={(photo) => onOpen(chapter, photos, photo)}
      />
    </section>
  );
}

type OpenState = { title: string; photos: ChapterPhoto[]; index: number };

export function GalleryChapters({ chapters }: { chapters: GalleryChapter[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<OpenState | null>(null);
  const viewedCountRef = useRef(0);

  // The current chapter is the last one whose top has passed a line below the sticky bars.
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const { id } of chapters) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      setActiveId(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [chapters]);

  const track = (event: string, state: OpenState) => {
    const photo = state.photos[state.index];
    captureEvent(event, {
      section_title: state.title,
      photo_index: state.index,
      photo_alt: photo.alt,
      total_photos: state.photos.length,
      photos_viewed_count: viewedCountRef.current,
    });
  };

  const openPhoto: ChapterProps["onOpen"] = (chapter, photos, photo) => {
    const state = { title: chapter.title, photos, index: photos.indexOf(photo) };
    viewedCountRef.current = 1;
    setLightbox(state);
    track("gallery_photo_opened", state);
  };

  const changePhoto = (index: number) => {
    if (!lightbox) return;
    const state = { ...lightbox, index };
    viewedCountRef.current += 1;
    setLightbox(state);
    track("gallery_lightbox_navigated", state);
  };

  let loadIndex = 0;

  return (
    <>
      <ChapterNav chapters={chapters} activeId={activeId} />
      <div className="lux-container">
        {chapters.map((chapter) => {
          const start = loadIndex;
          loadIndex += chapter.photos.length;
          return (
            <Chapter key={chapter.id} chapter={chapter} loadIndex={start} onOpen={openPhoto} />
          );
        })}
      </div>
      <GalleryLightbox
        photos={lightbox?.photos ?? NO_PHOTOS}
        activeIndex={lightbox?.index ?? null}
        onChangeIndex={changePhoto}
        onClose={() => setLightbox(null)}
      />
    </>
  );
}

const NO_PHOTOS: ChapterPhoto[] = [];
