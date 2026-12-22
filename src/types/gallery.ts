export type GalleryImageItem = {
  src: string;
  alt: string;
  srcset?: string;
  avifSrcset?: string;
  sizes?: string;
  width: number;
  height: number;
};

export type GallerySection = {
  title: string;
  description?: string;
  directory: string;
  images: GalleryImageItem[];
};

export type GallerySeason = "summer" | "autumn" | "winter";

export type ChapterPhoto = GalleryImageItem & {
  id: number;
  /** Short, human caption shown in the lightbox. */
  caption: string;
  season?: GallerySeason;
};

export type GalleryChapter = {
  id: string;
  title: string;
  intro: string;
  link: { label: string; href: string };
  /** Whether guests can switch this chapter by season. */
  seasonal?: boolean;
  /** Photo ids in order for a single season's view; otherwise it follows the chapter. */
  seasonOrder?: Partial<Record<GallerySeason, number[]>>;
  /** On phones, open with the first photo at full width. */
  lead?: boolean;
  /** Combined aspect ratio desktop rows aim for; lower means taller rows. */
  rowRatio?: number;
  photos: ChapterPhoto[];
};
