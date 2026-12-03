import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const ROUTE_LAST_MODIFIED: Record<string, string> = {
  "/": "2026-12-03",
  "/stays/": "2026-12-03",
  "/weddings/": "2026-12-03",
  "/retreats/": "2026-11-28",
  "/dining/": "2026-12-03",
  "/wellness/": "2026-12-03",
  "/grounds/": "2026-12-03",
  "/chapel/": "2026-12-03",
  "/guides/vermont-luxury-estate-rental/": "2026-12-01",
  "/guides/stowe-estate-wedding-guide/": "2026-12-01",
  "/guides/ski-season/": "2026-12-03",
  "/guides/stowe-fall-foliage/": "2026-05-01",
  "/guides/stowe-family-reunions/": "2026-12-03",
  "/guides/holidays-at-eden/": "2026-12-03",
  "/gallery/": "2026-12-03",
  "/reviews/": "2026-05-01",
  "/contact/": "2026-12-03",
  "/news/": "2026-05-01",
  "/news/the-lemelson-estate-opens-doors-to-exclusive-corporate-events/": "2026-05-01",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const base = new URL("https://lemelsonestate.com");
  const routes = Object.keys(ROUTE_LAST_MODIFIED);
  const highPriorityRoutes = new Set([
    "/stays/",
    "/weddings/",
    "/retreats/",
    "/dining/",
    "/wellness/",
    "/grounds/",
    "/chapel/",
  ]);
  const guideRoutes = new Set([
    "/guides/vermont-luxury-estate-rental/",
    "/guides/stowe-estate-wedding-guide/",
    "/guides/ski-season/",
    "/guides/stowe-fall-foliage/",
    "/guides/stowe-family-reunions/",
    "/guides/holidays-at-eden/",
  ]);
  return routes.map((path) => ({
    url: new URL(path, base).toString(),
    lastModified: ROUTE_LAST_MODIFIED[path],
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : highPriorityRoutes.has(path) ? 0.9 : guideRoutes.has(path) ? 0.85 : 0.8,
  }));
}
