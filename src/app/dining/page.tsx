import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { PRODUCTION_URL } from "@/lib/seo-schema";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Private Chef Dining & Stowe Fine Dining | Eden: The Lemelson Estate",
  description:
    "Enjoy private chef dinners, wine pairings, pre-arrival grocery stocking, and Stowe's best restaurants minutes from Eden: The Lemelson Estate in Stowe, Vermont.",
  alternates: {
    canonical: `${PRODUCTION_URL}/dining/`,
  },
  openGraph: {
    title: "Private Chef Dining & Stowe Fine Dining | Eden: The Lemelson Estate",
    description:
      "Multi-course dinners with our private in-house chef, gourmet kitchen, sunlit breakfast nook, and Stowe & Waterbury fine dining minutes from Eden.",
    url: `${PRODUCTION_URL}/dining/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Formal dining room at Eden: The Lemelson Estate in Stowe, Vermont",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Private Chef Dining & Stowe Fine Dining | Eden: The Lemelson Estate",
    description:
      "Private chef dinners, pre-arrival grocery stocking, and Stowe & Waterbury fine dining minutes from Eden.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const culinaryPillars = [
  {
    title: "Bespoke in-house chef",
    detail:
      "From intimate multi-course tasting menus and sommelier wine pairings to abundant Vermont farm-to-table family feasts and holiday dinners, every course is tailored to your palate.",
  },
  {
    title: "White-glove table service",
    detail:
      "Dedicated waitstaff, custom tablescapes, and sommelier wine pairings served in the formal dining room, three-seasons sunroom, or stone terrace.",
  },
  {
    title: "Concierge pre-stocking",
    detail:
      "Prefer to arrive to a thoughtfully provisioned kitchen and curated wine cellar? Share your grocery and vintage requests with our concierge before arrival.",
  },
];

const localRestaurants = [
  {
    name: "Alpine Hall at Spruce Peak",
    note: "Mountain views, Vermont alpine dishes, local cheeses, and a broad wine list.",
    time: "5 min drive",
  },
  {
    name: "The Bistro at Ten Acres",
    note: "Candlelit Stowe dining room known for seasonal American plates and prime cuts.",
    time: "5 min drive",
  },
  {
    name: "Cork Restaurant & Wine Shop",
    note: "Farm-to-table bistro and Vermont's first natural wine bar pouring organic and biodynamic bottles.",
    time: "6 min drive",
  },
  {
    name: "Harrison's Restaurant",
    note: "Intimate Main Street dining room serving prime steaks, fresh seafood, and classic New England fare.",
    time: "6 min drive",
  },
  {
    name: "Plate",
    note: "Village dining featuring scratch-made seasonal dishes, handmade pastas, and craft cocktails.",
    time: "6 min drive",
  },
  {
    name: "Hen of the Wood",
    note: "James Beard-recognized Waterbury landmark serving wood-fired, seasonal Vermont cuisine.",
    time: "15 min drive",
  },
];

const localMarkets = [
  { name: "Commodities Natural Market", time: "4 min drive" },
  { name: "Edelweiss Mountain Deli", time: "4 min drive" },
  { name: "Stowe Village Market", time: "6 min drive" },
  { name: "Shaw's Supermarket (Downtown Stowe)", time: "6 min drive" },
  { name: "Woodstock Farmers' Market", time: "15 min drive" },
  { name: "Summer Sunday Stowe Farmers' Market", time: "Seasonal" },
];

const diningFaqs: FaqItem[] = [
  {
    question: "How do we arrange a private chef dinner during our stay?",
    answer:
      "Let our concierge know when you inquire or ahead of your arrival. Our in-house chef will plan a custom menu for your group, from plated multi-course dinners with wine pairings to family-style feasts and holiday meals. Private chef services are quoted separately based on guest count and menu.",
  },
  {
    question: "Can the kitchen and bar be stocked before we arrive?",
    answer:
      "Yes. Share your grocery list, breakfast items, and wine or spirits selections with our concierge prior to arrival. We shop directly at local Stowe markets, including Commodities Natural Market and Stowe Village Market.",
  },
  {
    question: "What kitchen and dining spaces are inside the estate?",
    answer:
      "Eden includes a gourmet kitchen with double ovens and a granite island, a sunlit breakfast nook, a formal dining room, a wooden lounge bar, a three-seasons sunroom, an outdoor gas grill, and a full second kitchen in the upper Guest Apartment.",
  },
  {
    question: "Can concierge reserve tables at local Stowe restaurants?",
    answer:
      "Yes. Popular Stowe and Waterbury restaurants such as Hen of the Wood and Alpine Hall book weeks ahead during ski season and autumn foliage. Our concierge can arrange your reservations in advance.",
  },
];

export default function DiningPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Dining", href: "/dining/" },
        ]}
      />

      {/* Hero: Four Seasons photo-first full-bleed on mobile, consistent Explore layout on desktop */}
      <section className="flex flex-col-reverse bg-white pb-8 pt-0 md:flex-col md:pb-16 md:pt-12">
        <div className="lux-container pt-6 md:pt-0">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <ScalingHeroTitle className="text-[clamp(1.85rem,4vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
              Dining at Eden
            </ScalingHeroTitle>

            <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.55] text-[#44403c] md:mx-auto md:mt-4 md:text-balance md:text-lg">
              Bespoke dining with our private in-house chef—candlelit vintages, seasonal Vermont harvests, morning espresso in the breakfast turret, and Stowe&apos;s finest dining rooms minutes away.
            </p>
            <p className="mt-2 text-xs font-medium tracking-[0.04em] text-[#6f5a2e] sm:text-sm md:mx-auto">
              Private Chef · Pre-Arrival Groceries · 5 Min to Stowe
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 md:mt-6 md:justify-center md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Arrange private dining
              </Link>
              <Link
                href="/stays/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                Explore Luxury Stays →
              </Link>
            </div>
          </div>
        </div>

        <div className="w-full md:mx-auto md:mt-8 md:max-w-6xl md:px-10">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none md:aspect-auto md:h-[50svh] md:min-h-[340px] md:max-h-[540px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/28"
              alt="Formal Great Dining Room with crystal chandelier, heirloom hutch, and garden views at Eden: The Lemelson Estate"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={1200}
              height={800}
              priority={true}
              className="h-full w-full object-cover object-[50%_52%] md:object-[50%_48%]"
            />
          </div>
        </div>
      </section>

      {/* Section 1: In-House Culinary & Estate Venues */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-14">
          <RevealBlock className="space-y-3">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              From morning espresso to fireside aperitifs
            </h2>
            <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Whether cooking together around the granite island or hosting a white-glove dinner with our private in-house chef, Eden&apos;s dining spaces flow seamlessly from sunrise breakfast in the walnut-domed turret to late-evening digestifs at the hand-carved lounge bar.
            </p>
          </RevealBlock>

          {/* Flush 3-photo bento grid */}
          <RevealBlock delayMs={40}>
            <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/22"
                  alt="Skylit vaulted gourmet kitchen with granite island and custom white cabinetry at Eden Estate"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={1200}
                  height={800}
                  className="h-full w-full object-cover md:absolute md:inset-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <img
                      src="/images/private-chef.jpg"
                      alt="Private in-house chef plating a seasonal course for guests at Eden: The Lemelson Estate"
                      loading="lazy"
                      className="h-full w-full object-cover object-[50%_58%] md:object-[50%_52%]"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/13"
                      alt="Hand-carved wooden lounge bar with wine glasses and olive leather armchairs at Eden Estate"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={1086}
                      height={1448}
                      className="h-full w-full object-cover object-[50%_34%] md:object-[50%_40%]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 lg:grid-cols-3">
              {culinaryPillars.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2 md:text-base">{item.detail}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Formal Great Dining Room + Local Fine Dining & Markets */}
      <section className="bg-white py-10 md:py-16">
        <div className="lux-container space-y-10 md:space-y-16">
          <RevealBlock className="grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
            <div className="flex flex-col justify-center rounded-2xl bg-[#f8f3ea] p-6 sm:p-8 lg:col-span-6">
              <h2 className="text-2xl font-normal leading-[1.15] text-[#1f1b17] md:text-3xl">
                Bespoke private dining at Eden
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Elevate your stay with a private dining experience crafted exclusively for your table by our private in-house chef. Gather around candlelit vintages, seasonal Vermont harvests, and unhurried conversation—with multi-course tasting menus, dedicated waitstaff, and sommelier pairings.
              </p>
            </div>
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl lg:col-span-6 lg:aspect-auto lg:min-h-[300px]">
              <img
                src="/images/private-dining-wine.jpg"
                alt="Red wine being poured at a candlelit private chef dinner table with seasonal greenery and warm bokeh lights at Eden Estate"
                loading="lazy"
                className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
              />
            </div>
          </RevealBlock>

          {/* Local Fine Dining & Markets (balanced 2-column grid of /stays/-style white rows) */}
          <RevealBlock delayMs={40} className="rounded-2xl bg-[#f8f3ea] p-5 sm:p-8 lg:p-12">
            <div className="space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2.5">
                  <h2 className="text-3xl font-normal leading-[1.1] text-[#1f1b17] md:text-4xl">
                    Fine dining &amp; markets nearby
                  </h2>
                  <p className="max-w-[54ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                    Stowe&apos;s top dining rooms fill weeks ahead during ski season and autumn foliage. Let our concierge reserve your table or stock the kitchen from nearby Stowe markets before you arrive.
                  </p>
                </div>
                <Link
                  href="/contact/"
                  className="shrink-0 whitespace-nowrap text-[15px] font-semibold text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e]"
                >
                  Ask concierge to book a table →
                </Link>
              </div>

              <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#6f5a2e]">Fine dining</h3>
                  <dl className="grid gap-2.5">
                    {localRestaurants.map((r) => (
                      <div
                        key={r.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[15px]"
                      >
                        <dt className="font-medium text-[#1f1b17] text-pretty">{r.name}</dt>
                        <dd className="whitespace-nowrap font-medium text-[#6f5a2e]">{r.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#6f5a2e]">Local grocers &amp; markets</h3>
                  <dl className="grid gap-2.5">
                    {localMarkets.map((m) => (
                      <div
                        key={m.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[15px]"
                      >
                        <dt className="font-medium text-[#1f1b17] text-pretty">{m.name}</dt>
                        <dd className="whitespace-nowrap font-medium text-[#6f5a2e]">{m.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Dining questions"
        items={diningFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[440px]">
          <ResponsivePhoto
            basePath="/gallery/Eden-Site%20Photos/29"
            alt="Sunlit breakfast nook overlooking Stowe gardens at Eden: The Lemelson Estate"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={1024}
            height={1536}
            className="h-full w-full object-cover object-[50%_88%] md:absolute md:inset-0 md:object-[50%_86%]"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Plan your stay &amp; dining
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Share your dates and dining preferences with our concierge to book a private chef, pre-stock the kitchen, or reserve local Stowe restaurants.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Inquire with concierge
            </Link>
            <Link
              href="/wellness/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Explore Spa &amp; Wellness →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
