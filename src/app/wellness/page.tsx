import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { PRODUCTION_URL, getVacationRentalSchema } from "@/lib/seo-schema";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Private Spa, Sauna & Wellness Sanctuary in Stowe, VT | Eden Estate",
  description:
    "Unwind in Eden's private indoor travertine whirlpool, Finnish dry cedar sauna, mosaic steam shower, year-round 102°F Garden Spa, heated summer pool, and sunlit fitness studio in Stowe, Vermont.",
  alternates: {
    canonical: `${PRODUCTION_URL}/wellness/`,
  },
  openGraph: {
    title: "Private Spa, Sauna & Wellness Sanctuary in Stowe, VT | Eden Estate",
    description:
      "Three spas, dry cedar sauna, mosaic steam shower, heated pool, sunlit fitness studio, and in-residence massage & yoga—reserved solely for your group in Stowe, Vermont.",
    url: `${PRODUCTION_URL}/wellness/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Outdoor Garden Spa overlooking the spring-fed pond at Eden: The Lemelson Estate",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Private Spa, Sauna & Wellness Sanctuary in Stowe, VT | Eden Estate",
    description:
      "Private indoor thermal wing, year-round 102°F pondside Garden Spa, heated summer pool, and sunlit fitness studio in Stowe, Vermont.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const indoorSanctuary = [
  {
    title: "Indoor whirlpool",
    detail:
      "Deep soaking indoor whirlpool tub set in warm Italian stone.",
  },
  {
    title: "Finnish dry cedar sauna",
    detail:
      "Dry cedar sauna built for deep warmth and recovery after a day on the slopes.",
  },
  {
    title: "Mosaic steam shower",
    detail:
      "Glass-enclosed stone mosaic steam room with dual overhead rain and body sprays.",
  },
  {
    title: "Fitness studio",
    detail:
      "Commercial cardio equipment, strength bench, free weights, yoga mats, and garden views. Private trainers are available through concierge.",
  },
];

const outdoorWaters = [
  {
    title: "Year-round 102°F Garden Spa",
    summary:
      "Set beside the spring-fed pond under the Stowe night sky, our 7-person Garden Spa stays heated to 102°F all year—ready for summer evenings and snowy winter nights alike.",
    photo: "/gallery/enhanced/92",
    alt: "Steaming outdoor Garden Spa surrounded by snow and pine trees in winter at Eden Estate",
  },
  {
    title: "Heated pool & in-ground jacuzzi",
    summary:
      "Open May through September on a bluestone sun terrace with an independently heated swimming pool, circular in-ground jacuzzi, lounge seating, and views of the Worcester Range.",
    photo: "/gallery/Eden-Site%20Photos/72",
    alt: "Sunset aerial view of Eden's heated swimming pool, circular jacuzzi, and twin spring-fed ponds",
  },
];

const wellnessFaqs: FaqItem[] = [
  {
    question: "Which spa and pool amenities are open year-round?",
    answer:
      "The indoor travertine whirlpool, dry cedar sauna, mosaic steam shower, fitness studio, and 7-person 102°F pondside Garden Spa are open all year. The heated outdoor swimming pool and poolside in-ground jacuzzi are open May through September.",
  },
  {
    question: "Can we arrange private massages, yoga, or personal training at Eden?",
    answer:
      "Yes. Our concierge can schedule licensed massage therapists, private yoga instructors, and personal trainers directly at the estate. Third-party wellness services are billed separately.",
  },
  {
    question: "Are the spa and pool reserved exclusively for our group?",
    answer:
      "Yes. Every stay includes private, exclusive use of the entire residence, indoor spa wing, Garden Spa, pool terrace, and 28 acres.",
  },
];

export default function WellnessPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getVacationRentalSchema()) }}
      />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Spa & Wellness", href: "/wellness/" },
        ]}
      />

      {/* Hero: Four Seasons photo-first full-bleed on mobile, consistent Explore layout on desktop */}
      <section className="flex flex-col-reverse bg-white pb-8 pt-0 md:flex-col md:pb-16 md:pt-12">
        <div className="lux-container pt-6 md:pt-0">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <ScalingHeroTitle className="text-[clamp(1.85rem,4vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
              Spa &amp; Wellness at Eden
            </ScalingHeroTitle>

            <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.55] text-[#44403c] md:mx-auto md:mt-4 md:text-balance md:text-lg">
              Indoor spa wing, year-round 102°F Garden Spa, heated summer pool, and private fitness studio.
            </p>
            <p className="mt-2 text-xs font-medium tracking-[0.04em] text-[#6f5a2e] sm:text-sm md:mx-auto">
              3 Spas · Cedar Sauna · Steam Room · Heated Pool
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 md:mt-6 md:justify-center md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Check availability
              </Link>
              <Link
                href="/grounds/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                Explore Grounds &amp; Ponds →
              </Link>
            </div>
          </div>
        </div>

        <div className="w-full md:mx-auto md:mt-8 md:max-w-6xl md:px-10">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none md:aspect-auto md:h-[50svh] md:min-h-[340px] md:max-h-[540px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/90"
              alt="Year-round 102°F outdoor Garden Spa bubbling beside the spring-fed pond at Eden Estate"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={1200}
              height={800}
              priority={true}
              className="h-full w-full object-cover object-[50%_62%] md:object-[50%_58%]"
            />
          </div>
        </div>
      </section>

      {/* Section 1: Private Indoor Spa Sanctuary */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-14">
          <RevealBlock className="space-y-3">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Indoor spa &amp; fitness wing
            </h2>
            <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Warm up after skiing Mount Mansfield in the cedar sauna, steam shower, or travertine whirlpool. Private massage therapists, yoga instructors, and trainers can be arranged directly at the estate.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/106"
                  alt="Candlelit indoor Italian travertine whirlpool spa at Eden: The Lemelson Estate"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={1086}
                  height={1448}
                  className="h-full w-full object-cover object-[50%_68%] md:absolute md:inset-0 md:object-[50%_62%]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/70"
                      alt="Private Finnish-style dry cedar sauna with stacked spa towels at Eden Estate"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={1086}
                      height={1448}
                      className="h-full w-full object-cover object-[50%_82%] md:object-[50%_85%]"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/52"
                      alt="Glass-enclosed stone mosaic steam shower inside Eden's indoor spa wing"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={1086}
                      height={1448}
                      className="h-full w-full object-cover object-[50%_45%] md:object-[50%_42%]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 lg:grid-cols-4">
              {indoorSanctuary.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2 md:text-base">{item.detail}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Outdoor Four-Season Waters */}
      <section className="bg-white py-10 md:py-16">
        <div className="lux-container space-y-6 md:space-y-8">
          <RevealBlock>
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Four-season thermal waters
            </h2>
          </RevealBlock>

          <div className="space-y-5">
            {outdoorWaters.map((item, idx) => (
              <RevealBlock
                key={item.title}
                delayMs={idx * 40}
                className="grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5"
              >
                <div className="flex flex-col justify-center rounded-2xl bg-[#f8f3ea] p-6 sm:p-8 lg:col-span-6">
                  <h3 className="text-xl font-medium text-[#1f1b17] md:text-2xl">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#44403c] md:text-base">{item.summary}</p>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl lg:col-span-6 lg:aspect-auto lg:min-h-[240px]">
                  <ResponsivePhoto
                    basePath={item.photo}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    width={1200}
                    height={800}
                    className={`h-full w-full object-cover lg:absolute lg:inset-0 ${
                      idx === 1 ? "object-[50%_68%] lg:object-[50%_72%]" : "object-[50%_55%] lg:object-[50%_50%]"
                    }`}
                  />
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Wellness questions"
        items={wellnessFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[440px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/96"
            alt="Sunlit private fitness studio with cardio and strength equipment at Eden Estate"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={1200}
            height={800}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Reserve Eden for your stay
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Book directly on lemelsonestate.com with zero platform fees, and let our concierge arrange in-residence massage, private yoga, or personal training.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Check availability
            </Link>
            <Link
              href="/dining/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Explore Dining &amp; Chef →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
