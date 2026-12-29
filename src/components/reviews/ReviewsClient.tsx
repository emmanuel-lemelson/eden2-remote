"use client";

import { useEffect, useMemo, useState } from "react";
import { PerfectReviewsBadge, PlatformBadge } from "@/components/TestimonialCarousel";
import { captureEvent } from "@/lib/analytics";
import type { NormalizedReview } from "@/types/reviews";

type NormalizedPayload = {
  summary: { note?: string; text?: string; total?: number };
  platforms: string[];
  items: NormalizedReview[];
};

// Removed unused SparkleIcon

function StarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2.25l2.35 6.36 6.9.22-5.38 4.26 1.89 6.66-5.76-3.67-5.76 3.67 1.89-6.66-5.38-4.26 6.9-.22L12 2.25z" />
    </svg>
  );
}

function StarRating({ rating }: { rating: { scale: number; value: number; label?: string } }) {
  const normalized = Math.max(0, Math.min(5, (rating.value / rating.scale) * 5));
  const percent = (normalized / 5) * 100;

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex shrink-0">
        <div className="flex text-[#d9d1c3]">
          {Array.from({ length: 5 }).map((_, index) => (
            <StarIcon key={`star-base-${index}`} className="h-4 w-4" />
          ))}
        </div>
        <div className="absolute inset-0 overflow-hidden text-[#c2a060]" style={{ width: `${percent}%` }}>
          <div className="flex">
            {Array.from({ length: 5 }).map((_, index) => (
              <StarIcon key={`star-fill-${index}`} className="h-4 w-4" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const PREVIEW_LENGTH = 200;

/** Shortens a review without cutting through a word. */
function previewText(text: string) {
  const cut = text.slice(0, PREVIEW_LENGTH + 1);
  const end = cut.search(/\s\S*$/);
  return (end > 0 ? cut.slice(0, end) : cut).replace(/[\s.,;:!–—-]+$/, "") + "…";
}

/**
 * Three columns are rendered first; on smaller screens the card `order` keeps the
 * sequence right until the matching column count is applied.
 */
function useColumnCount() {
  const [count, setCount] = useState(3);

  useEffect(() => {
    const two = window.matchMedia("(min-width: 40rem)");
    const three = window.matchMedia("(min-width: 80rem)");
    const update = () => setCount(three.matches ? 3 : two.matches ? 2 : 1);
    update();
    two.addEventListener("change", update);
    three.addEventListener("change", update);
    return () => {
      two.removeEventListener("change", update);
      three.removeEventListener("change", update);
    };
  }, []);

  return count;
}

const LEFT_TO_RIGHT_COUNT = 12;

/** Approximate closed height plus gap in pixels, used only to keep column ends level. */
function estimateHeight(r: NormalizedReview) {
  const long = r.review.length > PREVIEW_LENGTH;
  const shown = long ? previewText(r.review) : r.review;
  const titleLines = Math.ceil((r.title?.length ?? 0) / 34);
  const textLines = Math.ceil(shown.length / 38);
  return 146 + titleLines * 22 + textLines * 24 + (long ? 40 : 0);
}

/**
 * Deals the lead reviews left to right, then gives each later review to the
 * shortest column, so opening one card never moves the other columns. Nearby
 * later reviews then trade columns where that levels the end of the page.
 */
function arrangeColumns(items: NormalizedReview[], count: number) {
  const heights = items.map(estimateHeight);
  const totals = Array.from({ length: count }, () => 0);
  const columnOf = items.map((_, index) => {
    const column = index < LEFT_TO_RIGHT_COUNT ? index % count : totals.indexOf(Math.min(...totals));
    totals[column] += heights[index];
    return column;
  });

  const spread = (values: number[]) => Math.max(...values) - Math.min(...values);
  for (let a = items.length - 1; a > LEFT_TO_RIGHT_COUNT; a--) {
    for (let b = a - 1; b >= Math.max(LEFT_TO_RIGHT_COUNT, a - 4); b--) {
      const difference = heights[a] - heights[b];
      const next = [...totals];
      next[columnOf[a]] -= difference;
      next[columnOf[b]] += difference;
      if (spread(next) < spread(totals)) {
        [columnOf[a], columnOf[b]] = [columnOf[b], columnOf[a]];
        next.forEach((total, column) => (totals[column] = total));
      }
    }
  }

  return totals.map((_, column) =>
    items.map((r, index) => ({ r, index })).filter(({ index }) => columnOf[index] === column),
  );
}

function ReviewCard({
  r,
  order,
  expanded,
  onToggle,
}: {
  r: NormalizedReview;
  order: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const long = (r.review?.length ?? 0) > PREVIEW_LENGTH;
  const displayText = expanded || !long ? r.review : previewText(r.review);

  return (
    <article style={{ order }} className="flex flex-col rounded-2xl border border-white/70 bg-gradient-to-b from-white/95 to-white/85 p-5 text-sm text-stone-800 shadow-[0_20px_45px_-20px_rgba(30,30,40,0.35)]">
      <div className="flex items-center justify-between gap-3">
        <div>{r.rating ? <StarRating rating={r.rating} /> : null}</div>
        <div className="shrink-0">
          <PlatformBadge platform={r.platform} />
        </div>
      </div>

      {r.title ? (
        <h3 className="mt-2.5 ![font-family:var(--font-body)] text-base font-semibold leading-snug tracking-normal text-stone-900 text-balance">
          {r.title}
        </h3>
      ) : null}

      <p className="mt-2 whitespace-pre-line leading-6 text-[15px] text-stone-700 text-pretty">
        <span className="text-base font-medium text-stone-600">“</span>
        {displayText}
        <span className="text-base font-medium text-stone-600">”</span>
      </p>
      {long && (
        <button
          type="button"
          onClick={() => {
            if (!expanded) {
              captureEvent("review_expanded", {
                reviewer: r.reviewer,
                platform: r.platform,
                review_title: r.title ?? null,
              });
            }
            onToggle();
          }}
          className="mt-1.5 inline-flex min-h-9 w-fit cursor-pointer items-center gap-1 text-sm font-semibold text-stone-900 underline decoration-stone-400 underline-offset-4 transition-colors hover:text-[#8f7845] hover:decoration-[#8f7845] focus:outline-none focus-visible:text-[#8f7845]"
          aria-expanded={expanded}
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}

      <footer className="border-t sm:mt-3 border-stone-200/70 pt-3.5">
        <p className="truncate text-xs text-stone-600">
          <span className="font-semibold text-stone-900">{r.reviewer}</span>
          {r.dateText ? ` · ${r.dateText}` : ""}
        </p>
      </footer>
    </article>
  );
}

export default function ReviewsClient({ normalized }: { normalized: NormalizedPayload }) {
  const items = normalized.items;
  const columnCount = useColumnCount();
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const columns = useMemo(() => arrangeColumns(items, columnCount), [items, columnCount]);

  const perfectRating = useMemo(() => {
    const rated = normalized.items.filter((review) => review.rating);
    if (rated.length === 0) return null;

    const allPerfect = rated.every((review) => {
      if (!review.rating) return false;
      const normalizedValue = (review.rating.value / review.rating.scale) * 5;
      return Math.abs(normalizedValue - 5) < 0.01;
    });

    if (!allPerfect) return null;

    return { count: rated.length };
  }, [normalized.items]);

  return (
    <div className="space-y-6">
      {/* Badge */}
      {perfectRating ? (
        <section className="flex justify-start">
          <PerfectReviewsBadge
            reviewCount={perfectRating.count}
            countLabel={perfectRating.count === 1 ? "review" : "reviews"}
          />
        </section>
      ) : null}

      {/* Summary hidden for now - retained for potential future use */}
      {/* <section className="rounded-3xl border border-[#d2c4a3]/60 bg-gradient-to-b from-[#fdfbf7]/95 via-[#f8f3ea]/90 to-[#f2e8da]/85 p-4 shadow-[0_25px_60px_-20px_rgba(30,30,40,0.35)]">
        ...
      </section> */}


      {/* Reviews grid */}
      <section className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {columns.map((column, columnIndex) => (
          <div
            key={`${columnCount}-${columnIndex}`}
            className={columnCount === 3 ? "contents xl:flex xl:flex-col xl:gap-4" : "flex min-w-0 flex-col gap-4"}
          >
            {column.map(({ r, index }) => (
              <ReviewCard
                key={r.id}
                r={r}
                order={index}
                expanded={expandedIds.has(r.id)}
                onToggle={() => toggle(r.id)}
              />
            ))}
          </div>
        ))}
      </section>
    </div>
  );
}
