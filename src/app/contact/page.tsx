import { REVIEW_AVERAGE, REVIEW_COUNT } from "@/data/review-stats";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Book Direct & Inquire | Eden Luxury Estate in Stowe, VT",
  description:
    "Book directly with Eden: The Lemelson Estate in Stowe, Vermont to skip Airbnb and Vrbo fees. Inquire about luxury stays, private estate weddings, or corporate retreats.",
  alternates: {
    canonical: "https://lemelsonestate.com/contact/",
  },
  openGraph: {
    title: "Book Direct & Inquire | Eden Luxury Estate in Stowe, VT",
    description:
      "Connect directly with the Eden Estate team to plan Stowe luxury stays, private weddings, and executive retreats with zero third-party fees.",
    url: "https://lemelsonestate.com/contact/",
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

export default function ContactPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Reserve Direct", href: "/contact/" },
        ]}
      />

      {/* Main Inquiry Form */}
      <section className="group/contact bg-[#fdfbf7] pb-10 pt-8 md:pb-12 md:pt-10">
        <div className="mx-auto w-full max-w-[57rem] px-6 md:px-10">
          <InquiryForm endpoint="https://formspree.io/f/mlgvzjrj" />

          {/* A closing line, and another way to reach us */}
          <div className="mx-auto mt-12 text-center text-sm text-[#57534e] md:mt-14">
            <p
              className="mb-0.5 text-balance text-xl leading-snug text-[#1f1b17] md:text-[1.375rem]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Twenty-eight private acres in Stowe, Vermont
            </p>
            <p>
              <a
                href="/reviews/"
                target="_blank"
                className="inline-flex min-h-[44px] items-center text-[#1f1b17] transition hover:text-[#6f5a2e]"
              >
                <span className="underline decoration-[#c2a060] underline-offset-4">{REVIEW_AVERAGE} across {REVIEW_COUNT} verified reviews</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            <p className="group-has-[[data-inquiry-sent]]/contact:hidden">
              Prefer to write?{" "}
              <a
                href="mailto:admin@lemelsoncapital.com"
                className="inline-flex min-h-[44px] items-center text-[#1f1b17] transition hover:text-[#6f5a2e]"
              >
                <span className="underline decoration-[#c2a060] underline-offset-4">admin@lemelsoncapital.com</span>
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
