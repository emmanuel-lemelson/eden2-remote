import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { PRODUCTION_URL } from "@/lib/seo-schema";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Gardens, Trout Ponds & Clay Tennis | Eden, Stowe VT",
  description:
    "28 private acres: perennial stone gardens, chemical-free spring-fed trout ponds, clay tennis, bluestone terraces and Wiessner Woods trails.",
  alternates: {
    canonical: `${PRODUCTION_URL}/grounds/`,
  },
  openGraph: {
    title: "Gardens, Trout Ponds & Clay Tennis | Eden, Stowe VT",
    description:
      "28 private acres in Stowe with perennial stone gardens, twin spring-fed trout ponds, private clay tennis court, sunlit bluestone terraces, and 5-minute walks to Wiessner Woods.",
    url: `${PRODUCTION_URL}/grounds/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Aerial sunrise over Eden: The Lemelson Estate's 28 private acres in Stowe, Vermont",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Gardens, Trout Ponds & Clay Tennis | Eden, Stowe VT",
    description:
      "28 secluded acres in Stowe, VT: perennial stone gardens, twin spring-fed trout ponds, clay tennis court, bluestone terraces & Wiessner Woods.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const groundsHighlights = [
  {
    title: "Championship clay tennis",
    detail:
      "Private clay court framed by Vermont pines and a shaded bluestone dining terrace, steps from the heated pool and pond.",
  },
  {
    title: "Twin spring-fed trout ponds",
    detail:
      "Natural, chemical-free waters. The upper pond warms in the summer sun; the deeper lower pond has a timber dock and is stocked with trout.",
  },
  {
    title: "Four-season lawns & private trails",
    detail:
      "Sunlit bluestone terraces, wildflower-lined banks, and 28 secluded acres for summer lawn games, autumn foliage walks, snowshoeing, and sledding—five minutes on foot from Wiessner Woods.",
  },
];

const gardenShowcase = [
  {
    basePath: "/gallery/Eden-Site%20Photos/77",
    width: 1086,
    height: 1448,
    alt: "Vintage white garden urn overflowing with sunlit pink roses along Eden's lawn",
  },
  {
    basePath: "/gallery/Eden-Site%20Photos/119",
    width: 1086,
    height: 1448,
    alt: "Ornate stone cherub planters blooming with red roses and peonies beside white birch trees at Eden Estate",
  },
  {
    basePath: "/gallery/Eden-Site%20Photos/110",
    width: 2560,
    height: 3413,
    alt: "Moss-lined Vermont fieldstone garden steps climbing through flowering shrubs at golden hour",
  },
  {
    basePath: "/gallery/Eden-Site%20Photos/118",
    width: 1086,
    height: 1448,
    alt: "Handcrafted copper giraffe sculptures surrounded by lush foliage and sunlit maple leaves in Eden's gardens",
  },
];

const nearbyWonders = [
  { place: "Topnotch Stables & Winter Sleigh Rides", time: "2 min drive" },
  { place: "Notchbrook Swimming Hole", time: "3 min drive" },
  { place: "Wiessner Woods & Catamount Trail", time: "5 min walk" },
  { place: "Bingham Falls (40-ft Waterfall)", time: "5 min drive" },
  { place: "Mount Mansfield, Gondola & Cliff House", time: "5 min drive" },
  { place: "Smugglers' Notch State Park", time: "6 min drive" },
  { place: "Stowe Recreation Path (5.3-Mile Greenway)", time: "6 min drive" },
];

const groundsFaqs: FaqItem[] = [
  {
    question: "Can guests swim and fish in the spring-fed ponds?",
    answer:
      "Yes. Both spring-fed ponds are completely chemical-free. The shallower upper pond warms naturally in summer, while the deeper lower pond stays cool, has a wooden dock, and is stocked with trout.",
  },
  {
    question: "Can we access Wiessner Woods and winter trails directly from Eden?",
    answer:
      "Yes. Step outside onto Eden's 28 private acres for snowshoeing, sledding, and forest walks, or walk five minutes down Edson Hill Road to Wiessner Woods and the Catamount Trail network.",
  },
  {
    question: "Is the clay tennis court private, and what outdoor seasons can we enjoy on the grounds?",
    answer:
      "Yes. The clay tennis court, heated outdoor pool, bluestone terraces, and both spring-fed trout ponds are exclusively for your group. Summer brings tennis, swimming, and trout fishing; autumn turns the 28 acres into peak Stowe foliage; and winter transforms the lawns into private sledding and snowshoeing terrain.",
  },
];

export default function GroundsPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Gardens & Grounds", href: "/grounds/" },
        ]}
      />

      {/* Hero: Four Seasons photo-first full-bleed on mobile, consistent Explore layout on desktop */}
      <section className="flex flex-col-reverse bg-white pb-8 pt-0 md:flex-col md:pb-16 md:pt-12">
        <div className="lux-container pt-6 md:pt-0">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <ScalingHeroTitle className="text-[clamp(1.85rem,4vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
              Gardens &amp; Grounds
            </ScalingHeroTitle>

            <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.55] text-[#44403c] md:mx-auto md:mt-4 md:text-balance md:text-lg">
              28 private acres of perennial gardens, spring-fed trout ponds, clay tennis, and Wiessner Woods trails.
            </p>
            <p className="mt-2 text-xs font-medium tracking-[0.04em] text-[#6f5a2e] sm:text-sm md:mx-auto">
              28 Acres · Clay Tennis · Trout Ponds · Wiessner Woods
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 md:mt-6 md:justify-center md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Book direct
              </Link>
              <Link
                href="/chapel/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                St. Katherine Chapel →
              </Link>
            </div>
          </div>
        </div>

        <div className="w-full md:mx-auto md:mt-8 md:max-w-6xl md:px-10">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none md:aspect-auto md:h-[50svh] md:min-h-[340px] md:max-h-[540px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/3"
              alt="Sunrise over Mount Mansfield and Eden: The Lemelson Estate's 28 private acres, circular driveway, clay tennis court, and pond"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={1200}
              height={800}
              priority={true}
              className="h-full w-full object-cover object-center lg:object-[50%_62%]"
            />
          </div>
        </div>
      </section>

      {/* Section 1: Across 28 Secluded Acres */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-14">
          <RevealBlock className="space-y-3">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Across 28 secluded acres
            </h2>
            <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Play morning matches on the private clay court, swim or fish the chemical-free spring-fed trout ponds, and wander wildflower-lined lawns and bluestone terraces surrounded by Vermont pines.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="space-y-4">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/140"
                  alt="Wide aerial view of Eden: The Lemelson Estate's 28 private acres below the Mount Mansfield ski trails in Stowe, Vermont"
                  sizes="(min-width: 1280px) 1152px, 100vw"
                  width={1600}
                  height={900}
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/111"
                  alt="Private clay tennis court and shaded bluestone umbrella dining patio at Eden Estate"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover object-[20%_50%] md:absolute md:inset-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/Eden-Site%20Photos/117"
                      alt="Eden: The Lemelson Estate reflected in the calm spring-fed pond with ducks swimming"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={1200}
                      height={900}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/Eden-Site%20Photos/58"
                      alt="Spring-fed pond reflecting blue sky with pink and purple wildflowers along the bank and Eden Estate nestled among summer trees and rolling lawns"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={1536}
                      height={1024}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-x-6 gap-y-5 md:grid-cols-3 md:gap-x-6 md:gap-y-6 lg:gap-x-8 lg:gap-y-8">
              {groundsHighlights.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2 md:text-base">{item.detail}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Perennial Gardens + Nearby Trails & Wonders */}
      <section className="bg-white py-10 md:py-16">
        <div className="lux-container space-y-10 md:space-y-16">
          <RevealBlock className="grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
            <div className="flex flex-col justify-center rounded-2xl bg-[#f8f3ea] p-6 sm:p-8 lg:col-span-6">
              <h2 className="text-2xl font-normal leading-[1.15] text-[#1f1b17] md:text-3xl">
                Perennial stone gardens in every season
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Dry-laid Vermont fieldstone walls, antique rose urns, and manicured lawns surround the residence—blooming through summer, turning crimson in October, and blanketing in fresh snow all winter.
              </p>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl lg:col-span-6 lg:aspect-auto lg:min-h-[260px]">
              <ResponsivePhoto
                basePath="/gallery/Eden-Site%20Photos/120"
                alt="Stone garden pathway lined with ornamental plantings and antique urns overflowing with pink roses at Eden Estate"
                sizes="(min-width: 1024px) 48vw, 100vw"
                width={1086}
                height={1448}
                className="h-full w-full object-cover object-[50%_62%] lg:object-center lg:absolute lg:inset-0"
              />
            </div>
          </RevealBlock>

          <RevealBlock delayMs={30}>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {gardenShowcase.map((photo) => (
                <div key={photo.basePath} className="aspect-[3/4] w-full overflow-hidden rounded-2xl">
                  <ResponsivePhoto
                    basePath={photo.basePath}
                    alt={photo.alt}
                    sizes="(min-width: 1024px) 23vw, 48vw"
                    width={photo.width}
                    height={photo.height}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              ))}
            </div>
          </RevealBlock>

          <RevealBlock delayMs={40} className="rounded-2xl bg-[#f8f3ea] p-5 sm:p-8 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="space-y-4 lg:col-span-5">
                <h2 className="text-3xl font-normal leading-[1.1] text-[#1f1b17] md:text-4xl">
                  Trails, waterfalls &amp; alpine icons
                </h2>
                <p className="max-w-[46ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                  Located in the secluded Edson Hill Road area with immediate access to Stowe&apos;s hiking trails, stables, waterfalls, and Mount Mansfield lifts.
                </p>
              </div>

              <dl className="grid gap-2.5 lg:col-span-7">
                {nearbyWonders.map((d) => (
                  <div
                    key={d.place}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[15px]"
                  >
                    <dt className="font-medium text-[#1f1b17] text-pretty">{d.place}</dt>
                    <dd className="whitespace-nowrap font-medium text-[#6f5a2e]">{d.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </RevealBlock>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Gardens & grounds questions"
        items={groundsFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[440px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/2"
            alt="Sunset aerial view over Eden: The Lemelson Estate's 28 private acres showing the residence, heated pool, spring-fed pond, clay tennis court, and Green Mountains"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={2400}
            height={1600}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Experience 28 private acres
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Reserve directly with our Stowe team for summer tennis and pond swims, autumn foliage, or winter trails right outside your door.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Check availability
            </Link>
            <Link
              href="/stays/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              View floor plans &amp; suites →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
