/**
 * Post-build cleanup for the static export.
 *
 * Keeps dev/tooling-only archives and raw source originals in `public/` so local
 * scripts (enhance-photo.js, archive-retired.js, generate-gallery-data.js,
 * convert-news-images.js) keep working, while stripping them from the static
 * export directories before deployment.
 */
const fs = require("fs");
const path = require("path");

// The static export lands in the configured distDir. next.config.ts uses
// ".next-prod" in production and ".next" otherwise; both place exported assets
// at the distDir root. We prune from whichever export dir actually exists.
const candidateRoots = [".next-prod", ".next", "out"];

const devOnlyGalleryDirs = ["lowres_archive", "retired-photos"];
const variantGalleryDirs = ["enhanced", "Eden-Site Photos"];

function pruneDirFiles(dirPath, shouldRemove, label) {
  if (!fs.existsSync(dirPath)) return { count: 0, bytes: 0 };
  let count = 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!shouldRemove(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    bytes += fs.statSync(fullPath).size;
    fs.rmSync(fullPath, { force: true });
    count += 1;
  }
  if (count > 0) {
    console.log(
      `Pruned ${count} ${label} (${(bytes / 1024 / 1024).toFixed(1)} MB) from ${path.relative(process.cwd(), dirPath)}`,
    );
  }
  return { count, bytes };
}

let removedItems = 0;
for (const root of candidateRoots) {
  const rootPath = path.join(process.cwd(), root);
  if (!fs.existsSync(rootPath)) continue;

  // 1. Remove internal audit HTML from export root
  const auditHtml = path.join(rootPath, "quality-audit.html");
  if (fs.existsSync(auditHtml)) {
    fs.rmSync(auditHtml, { force: true });
    console.log(`Pruned ${path.relative(process.cwd(), auditHtml)} from build output`);
    removedItems += 1;
  }

  // 2. Remove dev-only gallery subdirectories
  const galleryRoot = path.join(rootPath, "gallery");
  if (fs.existsSync(galleryRoot)) {
    for (const dir of devOnlyGalleryDirs) {
      const target = path.join(galleryRoot, dir);
      if (fs.existsSync(target)) {
        fs.rmSync(target, { recursive: true, force: true });
        console.log(`Pruned ${path.relative(process.cwd(), target)} from build output`);
        removedItems += 1;
      }
    }

    // 3. Remove unreferenced non-variant source originals (no "@" in filename)
    for (const dir of variantGalleryDirs) {
      const { count } = pruneDirFiles(
        path.join(galleryRoot, dir),
        (name) => !name.includes("@") && !name.startsWith("."),
        "source original(s)",
      );
      removedItems += count;
    }
  }

  // 4. Remove raw non-WebP files from newsletter 1/ (keep @400w/@800w/@1200w.webp)
  const { count: newsCount } = pruneDirFiles(
    path.join(rootPath, "newsletter 1"),
    (name) => !name.toLowerCase().endsWith(".webp") && !name.startsWith("."),
    "raw newsletter file(s)",
  );
  removedItems += newsCount;
}

if (removedItems === 0) {
  console.log("prune-output: nothing to prune (export already clean).");
}
