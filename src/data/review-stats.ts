import reviewsData from "@/../public/reviews.json";

/** Counts and averages for every published review, so pages never state a stale figure. */

const ratings = Object.values(reviewsData.platforms)
  .flatMap((platform) => platform.reviews)
  .map(({ rating }) => (rating.value / rating.scale) * 5);

export const REVIEW_COUNT = ratings.length;

export const ALL_FIVE_STAR = ratings.every((rating) => rating === 5);

const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

// Two places once any review is under five, so the figure is never rounded up to 5.0.
export const REVIEW_AVERAGE = average.toFixed(ALL_FIVE_STAR ? 1 : 2);

/** "five-star reviews" only while that is true of all of them. */
export const REVIEWS_PHRASE = ALL_FIVE_STAR ? "five-star reviews" : "guest reviews";
