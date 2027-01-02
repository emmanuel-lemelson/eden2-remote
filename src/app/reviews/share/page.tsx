import type { Metadata } from "next";
import { ReviewForm } from "@/components/reviews/ReviewForm";

// Reached only by the link sent to guests after a stay, so it stays out of search.
export const metadata: Metadata = {
  title: "Share Your Stay | Eden: The Lemelson Estate",
  description: "Tell us about your stay at Eden in Stowe, Vermont.",
  robots: { index: false, follow: false },
};

export default function ShareReviewPage() {
  return (
    <div className="bg-[#fdfbf7] pb-12 pt-8 text-[#1f1b17] md:pb-16 md:pt-10">
      <div className="mx-auto w-full max-w-[57rem] px-6 md:px-10">
        <ReviewForm />
      </div>
    </div>
  );
}
