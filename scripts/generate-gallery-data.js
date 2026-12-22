const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const galleryRoot = path.join(process.cwd(), "public", "gallery");
const excludedFilenames = new Set([
  "30-007-wicker-furniture-sunroom-stone-floor.webp",
  "120-014-tagging-error-14.webp",
  "164-030-tagging-error-30.webp",
  "151-072-tagging-error-72.webp",
  "147-011-tagging-error-11.webp",
  "116-077-tagging-error-77.webp",
]);

// Load captions from external JSON file
let captionOverrides = new Map();
try {
  const captionsPath = path.join(process.cwd(), "src", "data", "captions.json");
  if (fs.existsSync(captionsPath)) {
    const captionsData = JSON.parse(fs.readFileSync(captionsPath, "utf-8"));
    captionOverrides = new Map(Object.entries(captionsData));
  }
} catch (err) {
  console.warn("Could not load captions.json:", err.message);
}

const gallerySectionConfig = [
  {
    title: "Estate & Grounds",
    description: "Aerial views, private tennis court, spring-fed ponds, manicured gardens, and the swimming pool.",
    directory: "Eden-Site Photos",
    photos: [
      // Hero Row (Winter-First + Signature 3-Season Aerials):
      136, // Golden-hour winter aerial panorama of estate and mountain valley (Winter Hero)
      150, // Winter wonderland daytime front entrance matching homepage video poster
      78,  // Winter twilight front elevation with frost-dusted pines & rose-gold sky
      68,  // Winter exterior elevation with horse sculpture, sunset alpenglow & glowing windows
      // Winter Arrival, Pond & Holiday Glow:
      137, // Winter mirror-reflection view of estate across calm pond at sunrise
      138, // Full-moon winter twilight over rear lawn with warm amber glowing windows
      // 3-Season Aerials & Golden-Hour Hero:
      2,   // High-altitude aerial view of pool and residence at sunset (Summer Cover Shot)
      140, // 14.2MP sweeping aerial proving 28 private acres beneath Mt. Mansfield ski trails
      131, // High-altitude peak-autumn aerial of estate, pool, two ponds, and tennis court
      86,  // Widescreen autumn sunset aerial of estate with Mount Mansfield ski trails
      1,   // Exterior daytime view of grand front entrance (autumn foliage)
      152, // Autumn twilight aerial of estate glowing amid peak crimson and amber foliage
      141, // Vertical golden-hour turret, stone chimney, and pond reflection
      // Twilight & Resort Pool/Tennis Amenities:
      3,   // Front valley aerial revealing Mt. Mansfield ski trails beyond the manor
      87,  // Rear twilight view highlighting pool and warm windows
      113, // Resort-style pool patio with circular hot tub at dusk
      88,  // Pool patio wicker furniture with royal blue cushions
      69,  // Stone pool patio wicker lounge with dark red cushions
      111, // Outdoor dining table next to private tennis court
      // Spring-Fed Ponds (Summer -> Autumn):
      58,  // Spring-fed pond with pink/purple wildflowers, estate in background
      117, // Wide lakeside reflection of estate in spring-fed pond
      108, // Sun-drenched spring-fed pond, boulders, tall grasses
      132, // Autumn spring-fed pond with golden reeds and Green Mountain backdrop
      // Manicured Gardens & Sculptures Finale:
      110, // Landscaped stone steps leading up terraced lawn
      118, // Golden-hour close-up of copper giraffe sculptures in bloom
      77,  // Rustic white urn planter with pink roses
      120  // Stone garden entrance pathway with pink-rose urns and blue double doors
    ],
  },
  {
    title: "Living Spaces",
    description: "The Great Room, stone fireplaces, sunroom, and library workspaces.",
    directory: "Eden-Site Photos",
    photos: [
      // Hero Row (3 distinct Great Room architectural perspectives):
      98,  // Great Room panoramic showing soaring double-height ceilings, timber trusses, Chesterfield sofas (Cover)
      121, // Grand Great Room with balcony, staircase, Chesterfield sofas & fireplace
      4,   // Great Room looking down from loft walkway onto conversation area
      // Winter Hearth, Mountain Vista, Christmas Tree & Grand Piano:
      122, // Straight-on fireside seating in Great Room with stone fireplace
      153, // Palladian arched window framing unobstructed snowy Mt. Mansfield ski trails from inside the residence
      11,  // Christmas tree glowing with warm lights next to snowy forest window
      101, // Great Room conversation seating next to grand piano and tall windows
      // Sunroom, Parlor, Library & Loft:
      31,  // Sunroom wicker seating showing stone fireplace and lit fire
      30,  // Sunroom featuring custom wicker furniture, stone-tiled floor
      144, // Refined cream sitting parlor with wet bar and gallery view
      57,  // Wider 14.2MP executive study facing the round Palladian window
      16,  // Warm, cozy study/media room and library bookshelves
      10,  // Upper-level loft landing with dark wrought-iron chandelier
      99,  // Great Room showing sofas, staircase, loft walkway
      // Craftsmanship & Decor Vignettes Finale:
      9,   // Wood-carved stag sculpture on starburst inlaid table
    ],
  },
  {
    title: "Kitchen & Dining",
    description: "Gourmet chef's kitchen, prep kitchen, formal dining room, and breakfast nooks.",
    directory: "Eden-Site Photos",
    photos: [
      // Hero Row (Gourmet Kitchen -> Formal Dining):
      22,  // Gourmet kitchen wide view with vaulted ceilings, island (Cover)
      24,  // Gourmet kitchen highlighting custom white cabinets, built-in ovens
      28,  // Formal Great Dining Room set for a dinner party, crystal chandelier
      // Additional Dining & Breakfast Nooks -> Detail:
      29,  // Breakfast nook bay windows under high octagonal wood-paneled ceiling
      17,  // Casual dining nook in bay alcove looking at spring blossoms
      13   // Dining table close-up with red wine and leather nailhead chairs
    ],
  },
  {
    title: "Bedrooms",
    description: "The master suite, guest bedrooms, bunk rooms, and cozy reading alcoves.",
    directory: "Eden-Site Photos",
    photos: [
      // Hero Row (Top 3 Suites):
      102, // Palatial Master Suite with king bed and private deck exit (Cover)
      37,  // Spacious guest bedroom with king bed and streaming sunbeams
      // Guest & Family Bedrooms + Dressing Room:
      42,  // Double queen bedroom with premium white linens and wood console
      38,  // Whimsical yellow bedroom with white metal canopy four-poster queen bed
      39,  // Charming guest bedroom with twin beds and patterned quilts
      151, // Bright guest bedroom with arched window and vaulted ceiling
      41,  // Children's bedroom with white twin bunk bed plus twin bed
      36,  // Spacious custom walk-in dressing room/closet with marble island
      // Cozy Nooks & Welcome Detail Finale:
      33,  // Sunlit window seat alcove in a guest bedroom (reading nook)
      127, // Cozy sunlit nursery reading nook with armchair and crib
      35   // Bed detail showing pillows and Mount Mansfield chocolates welcome gift
    ],
  },
  {
    title: "Spa & Bathrooms",
    description: "Cedar sauna, master soaking tub, en-suite bathrooms, and powder rooms.",
    directory: "Eden-Site Photos",
    photos: [
      // Hero Row (Top 3 Signature Wellness/Spa Features):
      103, // Ensuite master bath soaking tub under sunset window (Cover)
      70,  // Cedar sauna close-up with warm wood and sauna accessories
      105, // Master Bathroom double vanity with marble counter
      // Indoor Spa, Amenities & Guest Baths:
      106, // Indoor spa area showing white soaking tub with lit candles
      53,  // Wooden spa console table with rolled towels and water bottles
      49,  // Modern bathroom double vanity with green glass vessel sinks
      55,  // Powder room with deep reddish-pink walls, antique vanity
      56   // Powder room with dark wood vanity, white marble top
    ],
  },
  {
    title: "Activities",
    description: "Billiards game room, home gym, cross-country skiing, horse-drawn sleigh rides, and weddings.",
    directory: "Eden-Site Photos",
    photos: [
      // Chapter 1: Winter Stowe & Outdoor Experiences:
      114, // Stowe Mountain Resort Winter Gondola with Skiers
      92,  // Steaming outdoor hot tub in winter snow landscape
      95,  // Traditional horse-drawn red sleigh ride across snow field
      91,  // Person soaking in winter steaming hot tub looking at golden sun
      61,  // Guest cross-country skiing under warm winter golden hour sunset
      94,  // Four guests cross-country skiing along snow-covered forest path
      32,  // Roaring outdoor campfire/fire pit with roasting marshmallows
      // Chapter 2: Private Estate Recreation & Summer Hot Tub:
      130, // Lower-level billiards and media lounge framed behind pool table
      93,  // Downstairs family room wide view showing pool table
      18,  // Downstairs family and recreation room with lit fireplace
      71,  // Recreation room with wooden foosball table
      96,  // Professional home gym/fitness center fully equipped
      90,  // Bubbling outdoor hot tub steaming in summer next to pond
      // Chapter 3: Stowe Nature, Chapel & Village Across Seasons:
      134, // Sunlit golden autumn woodland hiking trail and timber footbridge
      135, // Iconic Stowe village church steeple in peak autumn foliage
      81,  // Serene winter landscape, snow stream, classic white church steeple
      133, // Scenic Stowe countryside pond, pasture, and misty autumn mountains
      84,  // Rustic wooden chapel in snowy pine forest with sun rays
      63,  // Magical winter night snow-laden pine forest under starry night sky
      // Chapter 4: Private Estate Weddings Finale:
      145, // Golden-hour estate wedding portrait beside the reflective pond
      146, // Autumn bride descending stone steps overlooking the reflective pond
      83,  // Bride and groom embracing in snow courtyard of estate
      82,  // Winter bride in white wedding gown and white fur wrap
      14,  // Indoor portrait of bride and groom on grand wooden staircase
      115, // Solo bride in lace wedding gown with cathedral veil on grand staircase
      116, // Back view of bride in ivory open-back gown descending grand curved staircase
      21   // Indoor portrait of bride standing next to console table
    ],
  },
];

function buildAltText(filename) {
  const base = filename.replace(/\.[^/.]+$/, "");

  if (base.includes("tagging-error")) {
    return "Sunroom";
  }

  const tokens = base
    .split("-")
    .filter((token, index) => !(index <= 1 && /^\d+$/.test(token)))
    .map((token) => token.replace(/\d+/g, ""))
    .filter(Boolean);

  if (tokens.length === 0) {
    return "Eden Estate gallery image";
  }

  const sentence = tokens.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

const WEBP_QUALITY = 70;
const AVIF_QUALITY = 52;

async function ensureVariantsForImage(absSrcPath, widths) {
  const ext = path.extname(absSrcPath).toLowerCase();
  const base = absSrcPath.slice(0, -ext.length);
  const webp = [];
  const avif = [];
  const metadata = await sharp(absSrcPath).metadata();

  for (let i = 0; i < widths.length; i++) {
    const w = widths[i];

    // Only generate this variant if the target width is smaller than or equal to the original width,
    // OR if this is the first breakpoint that is larger than the original image's width.
    // This ensures we always have at least one variant capturing full resolution, but no oversized duplicates.
    if (w > metadata.width && i > 0) {
      const previousWidth = widths[i - 1];
      if (previousWidth >= metadata.width) {
        continue;
      }
    }

    const webpPath = `${base}@${w}w.webp`;
    if (!fs.existsSync(webpPath)) {
      await sharp(absSrcPath)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toFile(webpPath);
    }

    const avifPath = `${base}@${w}w.avif`;
    if (!fs.existsSync(avifPath)) {
      await sharp(absSrcPath)
        .resize({ width: w, withoutEnlargement: true })
        .avif({ quality: AVIF_QUALITY })
        .toFile(avifPath);
    }

    const toPublic = (p) =>
      p.split(path.join(process.cwd(), "public"))[1].replace(/\\/g, "/");
    webp.push(toPublic(webpPath));
    avif.push(toPublic(avifPath));
  }
  const largestWebpRel = webp[webp.length - 1];
  let outWidth = metadata.width ?? widths[widths.length - 1];
  let outHeight = metadata.height ?? widths[widths.length - 1];
  if (largestWebpRel) {
    const largestWebpAbs = path.join(process.cwd(), "public", largestWebpRel);
    if (fs.existsSync(largestWebpAbs)) {
      const largestMeta = await sharp(largestWebpAbs).metadata();
      outWidth = largestMeta.width ?? outWidth;
      outHeight = largestMeta.height ?? outHeight;
    }
  }
  return {
    webp,
    avif,
    width: outWidth,
    height: outHeight,
  };
}
function loadImagesSync(section) {
  const { directory, startPhoto, endPhoto, photos } = section;
  const directoryPath = path.join(galleryRoot, directory);
  const enhancedPath = path.join(galleryRoot, "enhanced");

  let enhancedFiles = [];
  if (fs.existsSync(enhancedPath)) {
    enhancedFiles = fs
      .readdirSync(enhancedPath, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .filter((entry) => !entry.name.startsWith("."))
      .filter((entry) => !entry.name.includes("@"))
      .filter((entry) => !excludedFilenames.has(entry.name))
      .map((entry) => {
        const match = entry.name.match(/^(\d+)/);
        const photoNum = match ? parseInt(match[1], 10) : 0;
        return { entry, photoNum, dir: "enhanced" };
      });
  }

  let standardFiles = [];
  if (fs.existsSync(directoryPath)) {
    standardFiles = fs
      .readdirSync(directoryPath, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .filter((entry) => !entry.name.startsWith("."))
      .filter((entry) => !entry.name.includes("@"))
      .filter((entry) => !excludedFilenames.has(entry.name))
      .map((entry) => {
        const match = entry.name.match(/^(\d+)/);
        const photoNum = match ? parseInt(match[1], 10) : 0;
        return { entry, photoNum, dir: directory };
      });
  }

  const allParsed = [...enhancedFiles, ...standardFiles];

  let filesInRange;
  if (Array.isArray(photos)) {
    filesInRange = [];
    photos.forEach((num) => {
      let found = allParsed.find((p) => p.photoNum === num && p.dir === "enhanced");
      if (!found) {
        found = allParsed.find((p) => p.photoNum === num && p.dir === directory);
      }
      if (found) {
        filesInRange.push(found);
      }
    });
  } else {
    const mergedMap = new Map();
    standardFiles.forEach(f => mergedMap.set(f.photoNum, f));
    enhancedFiles.forEach(f => mergedMap.set(f.photoNum, f));
    filesInRange = Array.from(mergedMap.values())
      .filter(({ photoNum }) => photoNum >= startPhoto && photoNum <= endPhoto)
      .sort((a, b) => a.photoNum - b.photoNum);
  }

  const result = filesInRange.map(({ entry, dir }) => {
    const relativePath = path.join(dir, entry.name).split(path.sep).join("/");
    const src = encodeURI(`/gallery/${relativePath}`);
    const baseNameWithoutExt = path.basename(entry.name, path.extname(entry.name));
    const override = captionOverrides.get(entry.name) || 
                     captionOverrides.get(`${baseNameWithoutExt}.avif`) || 
                     captionOverrides.get(`${baseNameWithoutExt}.webp`) || 
                     captionOverrides.get(`${baseNameWithoutExt}.jpg`);
    return { 
      src, 
      alt: override ?? buildAltText(entry.name), 
      filename: entry.name, 
      rel: relativePath 
    };
  });

  return result;
}
// No layout in the gallery exceeds ~1150px CSS width (max container is max-w-6xl),
// so 2000w covers 2x-retina without shipping ~1MB hero files.
const RESPONSIVE_WIDTHS = [400, 800, 1200, 1600, 2000];

function buildSrcset(relPaths) {
  return relPaths
    .map((rel) => `${encodeURI(rel)} ${rel.match(/@(\d+)w\./)?.[1]}w`)
    .join(", ");
}

// Pick a sensible mid-size WebP as the universal <img> fallback src
// (used only when a browser supports neither AVIF nor WebP srcset selection).
function pickFallbackSrc(webpPaths) {
  const preferred =
    webpPaths.find((p) => /@1200w\./.test(p)) ??
    webpPaths.find((p) => /@800w\./.test(p)) ??
    webpPaths[webpPaths.length - 1] ??
    webpPaths[0];
  return preferred ? encodeURI(preferred) : "";
}

async function buildGallery() {
  const sections = [];
  for (const section of gallerySectionConfig) {
    const images = loadImagesSync(section);
    if (images.length === 0) continue;
    const processed = [];
    for (const img of images) {
      const absPath = path.join(galleryRoot, img.rel);
      const { webp, avif, width, height } = await ensureVariantsForImage(
        absPath,
        RESPONSIVE_WIDTHS,
      );
      processed.push({
        src: pickFallbackSrc(webp),
        alt: img.alt,
        srcset: buildSrcset(webp),
        avifSrcset: buildSrcset(avif),
        sizes: "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw",
        width,
        height,
      });
    }
    sections.push({ ...section, images: processed });
  }
  return sections;
}

async function main() {
  const gallerySections = await buildGallery();
  const outputPath = path.join(process.cwd(), "src", "data", "gallery.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(gallerySections, null, 2));
  console.log(`Generated gallery data with ${gallerySections.length} sections`);
  console.log(
    `Total images: ${gallerySections.reduce((sum, section) => sum + section.images.length, 0)}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
