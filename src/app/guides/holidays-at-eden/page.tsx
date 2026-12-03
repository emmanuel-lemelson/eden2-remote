import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { PRODUCTION_URL } from "@/lib/seo-schema";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Holidays at Eden | Stowe Christmas, Thanksgiving & NYE Estate Rental",
  description:
    "Celebrate Thanksgiving, Christmas, and New Year's Eve in Stowe, VT at Eden: The Lemelson Estate. 8 bedrooms sleeping 20 across 28 snowy acres with private chef holiday feasts, bespoke Christmas trees, roaring hearths & steaming winter spas.",
  alternates: {
    canonical: `${PRODUCTION_URL}/guides/holidays-at-eden/`,
  },
  openGraph: {
    title: "Holidays at Eden | Stowe Christmas, Thanksgiving & NYE Estate Rental",
    description:
      "Gather up to 20 guests across 8 bedrooms and 28 private acres in Stowe for Thanksgiving, Christmas, and New Year's Eve—with private chef holiday feasts, bespoke Christmas trees, and steaming winter spas.",
    url: `${PRODUCTION_URL}/guides/holidays-at-eden/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Winter twilight exterior of Eden: The Lemelson Estate illuminated against fresh Stowe snow",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Holidays at Eden | Stowe Christmas, Thanksgiving & NYE Estate Rental",
    description:
      "Celebrate Thanksgiving, Christmas & New Year's Eve in Stowe, VT across 8 bedrooms and 28 snowy acres with private chef feasts and steaming winter spas.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const holidayPillars = [
  {
    title: "Thanksgiving harvest feasts",
    detail:
      "Host up to 20 guests around the formal dining table with double ovens in the gourmet kitchen—or let our private in-house chef prepare a Vermont farm-to-table Thanksgiving dinner.",
  },
  {
    title: "Christmas trees & bespoke décor",
    detail:
      "Arrive to twinkling garlands, freshly cut Vermont Christmas trees, and glowing hearths arranged by our concierge before your family steps through the door.",
  },
  {
    title: "New Year's Eve in Stowe",
    detail:
      "Ring in the New Year with a candlelit tasting menu, sommelier wine pairings, and midnight stargazing from the 102°F steaming Garden Spa.",
  },
];

const estateTraditions = [
  { name: "Roasting s'mores by the sunroom fire", note: "Every evening" },
  { name: "Stargazing in the 102°F Garden Spa", note: "Year-round" },
  { name: "Sledding & snowshoeing on 28 acres", note: "Right outside" },
  { name: "86-inch cinema & mahogany billiards", note: "Lower level" },
  { name: "St. Katherine Orthodox Chapel liturgy", note: "Sundays 10 a.m." },
];

const stoweHolidayMagic = [
  { name: "Topnotch horse-drawn sleigh rides", note: "2 min drive" },
  { name: "Wiessner Woods & Catamount Trail", note: "5 min walk" },
  { name: "Mount Mansfield skiing & Gondola", note: "5 min drive" },
  { name: "Spruce Peak ice skating & village lights", note: "5 min drive" },
  { name: "Historic Stowe Village holiday shopping", note: "6 min drive" },
];

const holidayFaqs: FaqItem[] = [
  {
    question: "Can concierge arrange a Christmas tree and holiday décor before we arrive?",
    answer:
      "Yes. Our concierge can coordinate freshly cut Vermont Christmas trees, twinkling garlands, table florals, and pre-arrival grocery and wine cellar stocking so the estate feels festive the moment your family arrives.",
  },
  {
    question: "Can our private in-house chef prepare Thanksgiving, Christmas, or New Year's Eve dinner?",
    answer:
      "Yes. Our private in-house chef crafts bespoke Thanksgiving harvest feasts, Christmas Eve and Christmas Day dinners, and multi-course New Year's Eve tasting menus with optional dedicated table service and sommelier wine pairings.",
  },
  {
    question: "How many family members can stay together for the holidays?",
    answer:
      "Eden sleeps up to 20 overnight guests across 8 bedrooms, 8 bathrooms, and 11,400 square feet—including a main-level primary suite for grandparents, a children's playroom and nursery, and a quiet second-floor guest apartment.",
  },
  {
    question: "Are the hot tubs, sauna, and fireplaces available all winter?",
    answer:
      "Yes. The 102°F outdoor Garden Spa, indoor travertine whirlpool, dry cedar sauna, mosaic steam shower, and wood-burning fireplaces are all open year-round—making winter evenings after skiing or sledding effortless.",
  },
  {
    question: "How far in advance should we book Thanksgiving, Christmas, or New Year's weeks?",
    answer:
      "Holiday weeks are our most requested dates of the year and often reserve months ahead. Inquire directly on lemelsonestate.com to lock in your dates with zero third-party platform fees.",
  },
];

export default function HolidaysAtEdenPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Stays", href: "/stays/" },
          { name: "Holidays at Eden", href: "/guides/holidays-at-eden/" },
        ]}
      />

      {/* Hero */}
      <section className="flex flex-col-reverse bg-white pb-8 pt-0 md:flex-col md:pb-16 md:pt-12">
        <div className="lux-container pt-6 md:pt-0">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <ScalingHeroTitle className="text-[clamp(1.85rem,4vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
              Holidays at Eden
            </ScalingHeroTitle>

            <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.55] text-[#44403c] md:mx-auto md:mt-4 md:text-balance md:text-lg">
              Gather three generations around roaring stone hearths, twinkling garlands, and candlelit holiday feasts across 28 secluded Vermont acres.
            </p>
            <p className="mt-2 text-xs font-medium tracking-[0.04em] text-[#6f5a2e] sm:text-sm md:mx-auto">
              Thanksgiving · Christmas · New Year&apos;s Eve · Sleeps 20 · Private Chef
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 md:mt-6 md:justify-center md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Reserve holiday dates
              </Link>
              <Link
                href="/guides/ski-season/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                Explore Ski Season →
              </Link>
            </div>
          </div>
        </div>

        <div className="w-full md:mx-auto md:mt-8 md:max-w-6xl md:px-10">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none md:aspect-auto md:h-[50svh] md:min-h-[340px] md:max-h-[540px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/78"
              alt="Winter twilight exterior of Eden: The Lemelson Estate illuminated with warm interior lights against deep Stowe snow"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={2400}
              height={1600}
              priority={true}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Section 1: Heirloom Family Gatherings */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-14">
          <RevealBlock className="space-y-3">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Heirloom family gatherings
            </h2>
            <p className="max-w-[58ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              There is nowhere quite like Eden during Vermont&apos;s autumn harvest and festive winter seasons. Celebrate Thanksgiving, Christmas, and New Year&apos;s Eve under one roof across 11,400 square feet, eight bedrooms, and roaring stone fireplaces.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/enhanced/11"
                  alt="Tall Christmas tree glowing with golden lights and red ornaments beside snowy forest windows at Eden Estate"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={1024}
                  height={1024}
                  className="h-full w-full object-cover md:absolute md:inset-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <img
                      src="/images/holiday-thanksgiving-table.jpg"
                      alt="Candlelit Thanksgiving harvest dining table with autumn pumpkins, berries, and custom menus"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/Eden-Site%20Photos/122"
                      alt="Roaring wood fire inside the Great Room stone hearth framed by warm wood paneling and glowing sconces at Eden Estate"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={896}
                      height={1200}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 lg:grid-cols-3">
              {holidayPillars.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2 md:text-base">{item.detail}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Bespoke Holiday Dining Split Card + Festive Traditions */}
      <section className="bg-white py-10 md:py-16">
        <div className="lux-container space-y-10 md:space-y-16">
          <RevealBlock className="grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
            <div className="flex flex-col justify-center rounded-2xl bg-[#f8f3ea] p-6 sm:p-8 lg:col-span-6">
              <h2 className="text-2xl font-normal leading-[1.15] text-[#1f1b17] md:text-3xl">
                Private holiday menus &amp; concierge décor
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Ask our concierge about bespoke holiday décor, freshly cut Vermont Christmas trees, pre-arrival grocery and wine cellar stocking, and custom Thanksgiving, Christmas, and New Year&apos;s Eve menus crafted by our private in-house chef.
              </p>
            </div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/10] lg:col-span-6 lg:aspect-auto lg:min-h-[300px]">
              <img
                src="/images/holiday-candlelit-tablescape.jpg"
                alt="Candlelit holiday table setting with evergreen pine boughs, coupe glasses, and glowing Christmas tree lights"
                loading="lazy"
                className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
              />
            </div>
          </RevealBlock>

          <RevealBlock delayMs={40} className="rounded-2xl bg-[#f8f3ea] p-5 sm:p-8 lg:p-12">
            <div className="space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2.5">
                  <h2 className="text-3xl font-normal leading-[1.1] text-[#1f1b17] md:text-4xl">
                    Festive traditions at Eden &amp; in Stowe
                  </h2>
                  <p className="max-w-[54ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                    Spend unhurried mornings by the fire and afternoons sleigh-riding, skiing Mount Mansfield, or strolling Stowe Village&apos;s holiday lights.
                  </p>
                </div>
                <Link
                  href="/contact/"
                  className="shrink-0 whitespace-nowrap text-[15px] font-semibold text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e]"
                >
                  Plan your holiday stay →
                </Link>
              </div>

              <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#6f5a2e]">Beloved estate traditions</h3>
                  <dl className="grid gap-2.5">
                    {estateTraditions.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[15px]"
                      >
                        <dt className="font-medium text-[#1f1b17] text-pretty">{item.name}</dt>
                        <dd className="whitespace-nowrap font-medium text-[#6f5a2e]">{item.note}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#6f5a2e]">Holiday magic nearby</h3>
                  <dl className="grid gap-2.5">
                    {stoweHolidayMagic.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[15px]"
                      >
                        <dt className="font-medium text-[#1f1b17] text-pretty">{item.name}</dt>
                        <dd className="whitespace-nowrap font-medium text-[#6f5a2e]">{item.note}</dd>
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
        title="Holiday stay questions"
        items={holidayFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[440px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/92"
            alt="Steaming outdoor Garden Spa hot tub surrounded by fresh winter snow and pine trees at Eden Estate"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={1448}
            height={1086}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Celebrate the holidays at Eden
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Reserve Thanksgiving, Christmas, or New Year&apos;s Eve directly with zero platform fees—and let our Stowe concierge handle every festive detail.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Inquire for holiday dates
            </Link>
            <Link
              href="/guides/stowe-family-reunions/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Explore Family Reunions →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
