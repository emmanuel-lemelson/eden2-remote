import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { PRODUCTION_URL } from "@/lib/seo-schema";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "St. Katherine Orthodox Chapel in Stowe, VT | Eden: The Lemelson Estate",
  description:
    "St. Katherine Orthodox Chapel is a consecrated Greek Orthodox Chapel adjacent to Eden: The Lemelson Estate in Stowe, Vermont, dedicated to St. Katherine of Alexandria, the patron saint of The Lemelson Estate.",
  alternates: {
    canonical: `${PRODUCTION_URL}/chapel/`,
  },
  openGraph: {
    title: "St. Katherine Orthodox Chapel in Stowe, VT | Eden: The Lemelson Estate",
    description:
      "St. Katherine Orthodox Chapel is a consecrated Greek Orthodox Chapel adjacent to Eden: The Lemelson Estate in Stowe, Vermont, dedicated to St. Katherine of Alexandria, the patron saint of The Lemelson Estate.",
    url: `${PRODUCTION_URL}/chapel/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "St. Katherine Orthodox Chapel adjacent to Eden: The Lemelson Estate",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "St. Katherine Orthodox Chapel in Stowe, VT | Eden: The Lemelson Estate",
    description:
      "St. Katherine Orthodox Chapel is a consecrated Greek Orthodox Chapel adjacent to Eden in Stowe, Vermont, dedicated to St. Katherine of Alexandria, the patron saint of The Lemelson Estate.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

export default function ChapelPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "St. Katherine Chapel", href: "/chapel/" },
        ]}
      />

      {/* Hero: Four Seasons photo-first full-bleed on mobile, consistent Explore layout on desktop */}
      <section className="flex flex-col-reverse bg-white pb-8 pt-0 md:flex-col md:pb-16 md:pt-12">
        <div className="lux-container pt-6 md:pt-0">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <ScalingHeroTitle className="text-[clamp(1.85rem,4vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
              St. Katherine Orthodox Chapel
            </ScalingHeroTitle>

            <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.55] text-[#44403c] md:mx-auto md:mt-4 md:text-balance md:text-lg">
              A consecrated Greek Orthodox Chapel adjacent to Eden, dedicated to St. Katherine of Alexandria, the patron saint of The Lemelson Estate.
            </p>
          </div>
        </div>

        <div className="w-full md:mx-auto md:mt-8 md:max-w-6xl md:px-10">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none md:aspect-auto md:h-[58svh] md:min-h-[380px] md:max-h-[600px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/84"
              alt="St. Katherine Orthodox Chapel exterior adjacent to Eden: The Lemelson Estate"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={1200}
              height={800}
              priority={true}
              className="h-full w-full object-cover object-[50%_38%] md:object-[50%_35%]"
            />
          </div>
        </div>
      </section>

      {/* Interior Photography & Chapel Information */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-12">
          <RevealBlock>
            <div className="grid gap-4 md:grid-cols-2 md:gap-5">
              <div className="aspect-[580/637] overflow-hidden rounded-2xl bg-white">
                <img
                  src="/images/st-katherine-chapel-iconostasis.jpg"
                  alt="Interior of St. Katherine Orthodox Chapel"
                  width={580}
                  height={637}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="aspect-[580/637] overflow-hidden rounded-2xl bg-white">
                <img
                  src="/images/st-katherine-chapel-nave.jpg"
                  alt="Interior nave of St. Katherine Orthodox Chapel"
                  width={580}
                  height={637}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 sm:p-8 space-y-3">
                <h2 className="text-2xl font-normal text-[#1f1b17]">Visiting guidelines</h2>
                <p className="text-[15px] leading-[1.65] text-[#44403c]">
                  The Chapel is closed outside of scheduled services. Reverence, modest attire, and quiet decorum are kindly required.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 sm:p-8 space-y-3">
                <h2 className="text-2xl font-normal text-[#1f1b17]">Community &amp; updates</h2>
                <p className="text-[15px] leading-[1.65] text-[#44403c]">
                  Follow St. Katherine Orthodox Chapel for community news and announcements.
                </p>
                <div className="flex flex-nowrap items-center gap-5 pt-1 text-sm font-medium text-[#6f5a2e]">
                  <a
                    href="https://x.com/OrthodoxStowe"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap underline underline-offset-4 hover:text-[#1f1b17]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                    </svg>
                    <span>X →</span>
                  </a>
                  <a
                    href="https://www.facebook.com/OrthodoxStowe"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap underline underline-offset-4 hover:text-[#1f1b17]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
                      <path d="M13.5 21v-8.2h2.75l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13A22.7 22.7 0 0 0 14.31 3c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V21h3.32Z" />
                    </svg>
                    <span>Facebook →</span>
                  </a>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[440px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/87"
            alt="Twilight exterior view of Eden: The Lemelson Estate in Stowe, Vermont"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={1200}
            height={800}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Plan your visit to Eden
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Connect directly with our Stowe hospitality team for private stays, wedding weekends, or questions regarding the estate.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Contact concierge
            </Link>
            <Link
              href="/stays/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Explore Luxury Stays →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
