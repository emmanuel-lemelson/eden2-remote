import { Breadcrumbs } from "@/components/Breadcrumbs";
import ReviewsClient from "@/components/reviews/ReviewsClient";
import { SectionHeading } from "@/components/SectionHeading";
import reviewsData from "@/../public/reviews.json";
import { reviewRank } from "@/data/review-order";
import { ALL_FIVE_STAR, REVIEW_COUNT } from "@/data/review-stats";
import type { NormalizedReview, Rating } from "@/types/reviews";
import type { Metadata } from "next";

const TITLE = `${REVIEW_COUNT} ${ALL_FIVE_STAR ? "Five-Star" : "Guest"} Reviews | Eden Luxury Estate in Stowe, VT`;
const DESCRIPTION = `Read ${REVIEW_COUNT} verified ${ALL_FIVE_STAR ? "5-star " : ""}reviews from Airbnb, Vrbo, Expedia, The Knot, Zola, WeddingWire, and Facebook for Eden: The Lemelson Estate in Stowe, Vermont.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://lemelsonestate.com/reviews/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://lemelsonestate.com/reviews/",
    type: "website",
    images: [
      {
        url: "https://lemelsonestate.com/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Eden: The Lemelson Estate aerial view in Stowe, Vermont",
      },
    ],
  },
};

interface PlatformReview {
  title?: string;
  reviewer?: string;
  date?: string;
  nights?: number;
  rating?: Rating | number | { scale?: number; value?: number; label?: string };
  review?: string;
  trip_notes?: string;
  location?: string;
  stayed_with?: string;
  trip_type?: string;
}

interface PlatformGroup {
  total?: number;
  note?: string;
  reviews?: PlatformReview[];
}

interface ReviewsFile {
  platforms?: Record<string, PlatformGroup>;
  totals?: { overall?: number } & Record<string, number | undefined>;
  ai_summary?: string | { note?: string; text?: string; total_reviews?: number };
}

const PLATFORM_LABELS: Record<string, string> = {
  Direct: "Booked Direct",
  VRBO_Expedia: "VRBO / Expedia",
  The_Knot: "The Knot",
  Wedding_Wire: "Wedding Wire",
  Facebook: "Facebook",
};

function formatPlatformName(key: string) {
  return PLATFORM_LABELS[key] ?? key.replace(/_/g, " ");
}

function parseDateFlexible(input?: string): string {
  if (!input) return "1970-01-01";
  const s = input.trim();

  // "Late 2025" would otherwise be read as January 2025
  const late = s.match(/^Late\s+(\d{4})$/i);
  if (late) return new Date(Date.UTC(Number(late[1]), 9, 1)).toISOString();

  // Known patterns: "Jul 2025", "Feb 2025", "Sep 30, 2024", "Dec 2021"
  // Try Date.parse first
  const d1 = new Date(s);
  if (!isNaN(d1.getTime())) return d1.toISOString();

  // Handle "Mon YYYY"
  const m1 = s.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})$/);
  if (m1) {
    const monthMap: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    };
    const month = monthMap[m1[1]];
    const year = parseInt(m1[2], 10);
    const d = new Date(Date.UTC(year, month, 1));
    return d.toISOString();
  }

  // Handle "Month YYYY" (full month name)
  const m2 = s.match(/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/);
  if (m2) {
    const monthMapFull: Record<string, number> = {
      January: 0, February: 1, March: 2, April: 3, May: 4, June: 5,
      July: 6, August: 7, September: 8, October: 9, November: 10, December: 11,
    };
    const month = monthMapFull[m2[1]];
    const year = parseInt(m2[2], 10);
    const d = new Date(Date.UTC(year, month, 1));
    return d.toISOString();
  }

  // Fallback
  return "1970-01-01";
}

function extractDateInfo(raw?: string) {
  if (!raw) {
    return { dateText: "", nights: undefined as number | undefined, iso: "1970-01-01" };
  }

  const trimmed = raw.trim();
  const stayedMatch = trimmed.match(/Stayed\s+(\d+)\s+nights?\s+in\s+(.+)/i);

  if (stayedMatch) {
    const nights = Number(stayedMatch[1]);
    const datePortion = stayedMatch[2]?.trim() ?? "";
    return {
      dateText: datePortion,
      nights: Number.isFinite(nights) ? nights : undefined,
      iso: parseDateFlexible(datePortion),
    };
  }

  return {
    dateText: trimmed,
    nights: undefined,
    iso: parseDateFlexible(trimmed),
  };
}

function normalizeRating(raw: unknown | undefined): Rating | undefined {
  if (!raw) return undefined;
  if (typeof raw === "number") {
    const val = raw;
    const scale = val <= 5 ? 5 : 10;
    return { scale, value: val };
  }
  if (typeof raw === "object" && raw !== null) {
    const obj = raw as { scale?: unknown; value?: unknown; label?: unknown };
    const value = typeof obj.value === "number" ? obj.value : 0;
    const scale = typeof obj.scale === "number" ? obj.scale : (value <= 5 ? 5 : 10);
    const label = typeof obj.label === "string" ? obj.label : undefined;
    return { scale, value, label };
  }
  return undefined;
}

function normalizeData(data: ReviewsFile) {
  const items: NormalizedReview[] = [];
  const platformOrder: string[] = [];

  const platforms = data.platforms ?? {};
  const ranks = new Map<string, number>();
  let counter = 0;

  for (const [platformKey, group] of Object.entries(platforms)) {
    const displayName = formatPlatformName(platformKey);
    if (!platformOrder.includes(displayName)) {
      platformOrder.push(displayName);
    }

    for (const review of group.reviews ?? []) {
      const { dateText, nights, iso } = extractDateInfo(review.date);
      const id = `${platformKey}-${counter++}`;
      ranks.set(id, reviewRank(`${platformKey}:${review.reviewer ?? "Guest"}`, review.review ?? ""));
      items.push({
        id,
        platform: displayName,
        title: review.title ?? "Guest Review",
        reviewer: review.reviewer ?? "Guest",
        dateText,
        dateISO: iso,
        nights: typeof review.nights === "number" ? review.nights : nights,
        rating: normalizeRating(review.rating),
        review: review.review ?? "",
        tripNotes: review.trip_notes,
        location: review.location,
        stayedWith: review.stayed_with,
        tripType: review.trip_type,
      });
    }
  }

  // Default order, then newest first within the same rank
  items.sort((a, b) => {
    const byRank = (ranks.get(a.id) ?? 0) - (ranks.get(b.id) ?? 0);
    if (byRank !== 0) return byRank;
    return a.dateISO < b.dateISO ? 1 : a.dateISO > b.dateISO ? -1 : 0;
  });

  const summaryText =
    typeof data.ai_summary === "string"
      ? data.ai_summary
      : (data.ai_summary?.text ?? "");

  const summaryNote =
    (typeof data.ai_summary === "object" && data.ai_summary ? data.ai_summary.note : undefined) ??
    "AI-generated summary";

  const summaryTotal =
    typeof data.ai_summary === "object" && data.ai_summary && typeof data.ai_summary.total_reviews === "number"
      ? data.ai_summary.total_reviews
      : typeof data.totals?.overall === "number"
        ? data.totals.overall
        : items.length;

  return {
    summary: {
      note: summaryNote,
      text: summaryText,
      total: summaryTotal,
    },
    platforms: platformOrder,
    items,
  } as const;
}

export default async function ReviewsPage() {
  const normalized = normalizeData(reviewsData as ReviewsFile);
  return (
    <>
      <section className="pt-8 pb-6">
        <div className="lux-container space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Reviews", href: "/reviews/" },
            ]}
          />
          <SectionHeading
            eyebrow="Reviews"
            as="h1"
            title="What Guests Say About Eden"
          />
        </div>
      </section>
      <section className="pt-0 pb-12">
        <div className="lux-container">
          <ReviewsClient normalized={normalized} />
        </div>
      </section>
    </>
  );
}
