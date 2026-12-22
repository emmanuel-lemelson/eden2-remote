import galleryData from "@/data/gallery.json";
import type {
  ChapterPhoto,
  GalleryChapter,
  GalleryImageItem,
  GallerySeason,
  GallerySection,
} from "@/types/gallery";

/**
 * Editorial layer for /gallery. gallery.json (generated) stays the photo
 * inventory; this file decides which chapter each photo belongs to, its order,
 * and the short caption shown in the lightbox.
 *
 * Most credible, highest-resolution photographs come first. With `lead`, the first
 * photo runs full width on phones, so keep heavily edited or low-resolution
 * images out of that first position.
 */
type ChapterConfig = Omit<GalleryChapter, "photos"> & { order: number[] };

const CHAPTERS: ChapterConfig[] = [
  {
    id: "estate",
    title: "The Estate",
    intro: "The house, gardens and pond on 28 private acres.",
    link: { label: "Explore the grounds", href: "/grounds/" },
    seasonal: true,
    seasonOrder: { winter: [150, 137, 136, 68, 138, 78] },
    lead: true,
    // A walk around the estate: each line is one subject.
    // Winter opens for the season. Around the end of March, move that first line to
    // just above the last one, so the terrace at dusk leads.
    order: [
      ...[136, 150, 137], // the estate in winter
      ...[87, 1, 120], // the terrace and front entrance
      ...[2, 131, 140, 3], // the land from above
      ...[58, 117, 141], // the house from the pond
      ...[108, 132, 111], // the water and tennis court
      ...[110, 118, 77], // the gardens
      ...[78, 68, 138], // winter again, ending under a full moon
    ],
  },
  {
    id: "living-dining",
    title: "Living & Dining",
    intro: "The Great Room, kitchen, dining rooms and lower-level lounge.",
    link: { label: "Explore dining", href: "/dining/" },
    lead: true,
    order: [
      98, 31, 28, 22, 144, 122, 4, 29, 101, 9, 130, 57, 121, 13, 24, 10, 93, 17, 99, 143, 11,
      30, 18, 71, 16,
    ],
  },
  {
    id: "bedrooms",
    title: "Bedrooms",
    intro: "Eight bedrooms for up to 20 guests.",
    link: { label: "Plan a stay", href: "/stays/" },
    lead: true,
    order: [102, 37, 38, 42, 39, 151, 33, 36, 41, 127, 35],
  },
  {
    id: "pool-wellness",
    title: "Pool & Wellness",
    intro: "The pool, hot tub, sauna, gym and baths.",
    link: { label: "Explore wellness", href: "/wellness/" },
    lead: true,
    order: [113, 88, 92, 105, 69, 70, 106, 91, 53, 90, 49, 103, 55, 96, 56],
  },
  {
    id: "weddings",
    title: "Weddings",
    intro: "Weddings at the estate, indoors and out.",
    link: { label: "Plan a wedding weekend", href: "/weddings/" },
    rowRatio: 3.3,
    order: [14, 145, 146, 83, 21, 115, 82, 116],
  },
  {
    id: "stowe",
    title: "Stowe & Beyond",
    intro: "Skiing, trails and village life near the estate.",
    link: { label: "See the ski season guide", href: "/guides/ski-season/" },
    lead: true,
    order: [135, 81, 133, 61, 94, 134, 114, 84, 32, 63, 95],
  },
];

const CAPTIONS: Record<number, string> = {
  1: "The front entrance, autumn",
  2: "The estate at sunset",
  3: "The estate and Mount Mansfield",
  4: "The Great Room from the loft",
  9: "Carved stag, the Great Room",
  10: "The loft landing",
  11: "The Great Room at Christmas",
  13: "Carved chairs and red wine",
  14: "On the staircase",
  16: "The study",
  17: "The breakfast nook in spring",
  18: "The lower lounge",
  21: "Before the ceremony",
  22: "The kitchen",
  24: "The kitchen island",
  28: "The dining room",
  29: "The octagonal breakfast room",
  30: "The sunroom",
  31: "The sunroom fireplace",
  32: "Marshmallows by the fire",
  33: "Window seat",
  35: "Chocolates at turndown",
  36: "The dressing room",
  37: "The green bedroom",
  38: "The canopy bedroom",
  39: "The twin bedroom",
  41: "The bunk bedroom",
  42: "The blue bedroom",
  49: "Guest bathroom",
  53: "Fresh towels",
  55: "The red powder room",
  56: "Powder room",
  57: "The library office",
  58: "Wildflowers by the pond, summer",
  61: "Across the snow at sunset",
  63: "Winter stars",
  68: "The front lawn, winter",
  69: "The pool terrace",
  70: "The cedar sauna",
  71: "The games room",
  77: "Roses in the garden",
  78: "The house at winter twilight",
  81: "Stowe village, winter",
  82: "A winter bride",
  83: "In the snow",
  84: "St. Katherine Chapel, beside the estate",
  87: "The terrace at dusk",
  88: "Poolside",
  90: "The hot tub, summer",
  91: "A winter soak",
  92: "The hot tub, winter",
  93: "The lower lounge and billiards",
  94: "A family day on skis",
  95: "A sleigh ride",
  96: "The gym",
  98: "The Great Room",
  99: "The Great Room and gallery",
  101: "The Great Room piano",
  102: "The primary suite",
  103: "The primary bath at sunset",
  105: "The primary bath vanity",
  106: "The soaking tub",
  108: "The spring-fed pond",
  110: "Garden steps",
  111: "Beside the tennis court",
  113: "The pool and hot tub",
  114: "The gondola at Stowe",
  115: "The bride on the staircase",
  116: "Descending the staircase",
  117: "The house across the pond",
  118: "Copper giraffes in the garden",
  120: "The garden path",
  121: "The Great Room fireplace",
  122: "By the fire, the Great Room",
  127: "The nursery suite",
  130: "Billiards",
  131: "The estate from above, autumn",
  132: "The pond, autumn",
  133: "Countryside near Stowe",
  134: "A woodland trail, autumn",
  135: "Stowe village, autumn",
  136: "The estate at sunset, winter",
  137: "The house across the pond, winter",
  138: "Full moon over the estate",
  140: "Beneath Mount Mansfield, summer",
  141: "The turret at golden hour",
  143: "Mount Mansfield from the house",
  144: "The parlor",
  145: "Beside the pond, autumn",
  146: "Stone steps to the pond",
  150: "The front entrance, winter",
  151: "The arched-window bedroom",
};

function photoId(src: string): number {
  return Number(/\/(\d+)@\d+w\.\w+$/.exec(src)?.[1]);
}

function readSeason(alt: string): GallerySeason | undefined {
  const tag = /\[Season: (Summer|Autumn|Winter)/.exec(alt)?.[1];
  return tag?.toLowerCase() as GallerySeason | undefined;
}

function toPhoto(image: GalleryImageItem): ChapterPhoto {
  const id = photoId(image.src);
  // Drop the "[Season: …] [Lighting: …]" cataloguing tags from the alt text.
  const alt = image.alt.replace(/\s*\[[^\]]*\]/g, "").trim();
  return {
    ...image,
    id,
    alt,
    caption: CAPTIONS[id] ?? alt.split(/[.,]/)[0],
    season: readSeason(image.alt),
  };
}

const inventory = new Map(
  (galleryData as GallerySection[])
    .flatMap((section) => section.images)
    .map((image) => [photoId(image.src), toPhoto(image)] as const),
);

const pick = (ids: number[]) =>
  ids.flatMap((id) => {
    const photo = inventory.get(id);
    return photo ? [photo] : []; // retired photos simply drop out
  });

export const galleryChapters: GalleryChapter[] = CHAPTERS.map(({ order, ...chapter }) => ({
  ...chapter,
  photos: pick(order),
}));

// A photo added to the inventory but not to a chapter should be noticed, not lost.
const placed = new Set(galleryChapters.flatMap((chapter) => chapter.photos.map((p) => p.id)));
const unplaced = [...inventory.keys()].filter((id) => !placed.has(id));
if (unplaced.length > 0) {
  console.warn(`[gallery] Photos not in any chapter: ${unplaced.join(", ")}`);
}
