import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";

export const dynamic = "force-static";

const PRODUCTION_URL = "https://lemelsonestate.com";
const PAGE_URL = `${PRODUCTION_URL}/guides/vermont-luxury-estate-rental/`;

export const metadata: Metadata = {
  title: "Luxury Mansion & Private Estate Rental in Vermont (Sleeps Up to 20) — Eden",
  description:
    "Rent an 11,400 sq ft, 8-bedroom luxury private estate in Vermont on 28 secluded acres in Stowe. Ideal for groups up to 20 guests (with no minimum guest count), featuring a heated pool, 3 hot tubs, sauna, clay tennis court, pets welcome & zero platform fees.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Luxury Mansion & Private Estate Rental in Vermont (Sleeps Up to 20) — Eden",
    description:
      "Rent an 11,400 sq ft, 8-bedroom luxury private estate in Vermont on 28 secluded acres in Stowe. Ideal for groups up to 20 guests, with heated pool, 3 hot tubs, sauna, clay tennis court, pets welcome & zero platform fees.",
    url: PAGE_URL,
    type: "article",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Aerial sunset view of Eden: The Lemelson Estate in Stowe, Vermont",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Luxury Mansion & Private Estate Rental in Vermont (Sleeps Up to 20) — Eden",
    description:
      "11,400 sq ft private Vermont mansion on 28 acres in Stowe. Sleeps up to 20 guests across 8 bedrooms with heated pool, 3 hot tubs, cedar sauna, clay tennis court & zero platform fees.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const estateHighlights = [
  {
    title: "8 bedrooms, 8 bathrooms",
    detail:
      "11,400 sq ft across three levels: two primary suites, three first-floor guest bedrooms, a second-floor nursery, and a self-contained two-bedroom apartment suite—so couples and families never feel cramped.",
  },
  {
    title: "28 secluded mountain acres",
    detail:
      "Edson Hill Road area of Stowe with Worcester Range views, twin spring-fed trout ponds, and a 5-minute walk to Wiessner Woods.",
  },
  {
    title: "Year-round wellness & pool",
    detail:
      "Heated outdoor pool open May–September, two outdoor hot tubs, indoor spa, dry cedar sauna, steam shower, and private gym.",
  },
  {
    title: "Chef's kitchen & concierge",
    detail:
      "Sub-Zero & Thermador appliances, formal dining, outdoor grill, plus optional private chef dinners and pre-arrival grocery stocking.",
  },
  {
    title: "All-season recreation",
    detail:
      "Clay tennis court, lower-level game room with pool table & foosball, children's playroom, grand piano, Sonos, and 5-minute drive to skiing.",
  },
  {
    title: "Pets welcome & book direct",
    detail:
      "Dogs welcome on stays; reserve directly on lemelsonestate.com with zero Airbnb or Vrbo guest service fees.",
  },
];

const comparisonRows = [
  {
    category: "Privacy",
    eden: "Entire 11,400 sq ft residence & 28 private acres exclusively yours",
    resort: "Shared lobbies, pools, and neighboring walls",
    platform: "Often subdivision lots, neighboring chalets, or nearby roads",
  },
  {
    category: "Group & bedroom fit",
    eden: "Sleeps up to 20 guests across 8 bedrooms & 8 bathrooms",
    resort: "Multi-unit bookings split couples and families across buildings",
    platform: "Often rely on cramped bunk lofts, pull-out sofas, or few bathrooms",
  },
  {
    category: "Wellness & grounds",
    eden: "Heated pool, 2 outdoor hot tubs, indoor spa, cedar sauna, steam shower, gym, clay tennis & trout ponds",
    resort: "Crowded shared spa/pool hours; limited private outdoor space",
    platform: "Typically a single hot tub—rarely a heated pool, sauna, tennis court & ponds",
  },
  {
    category: "Guest service fees",
    eden: "Zero third-party platform fees when booking direct",
    resort: "Resort fees, valet charges, and taxes per unit",
    platform: "14%–18%+ Airbnb or Vrbo guest service fees added at checkout",
  },
  {
    category: "Concierge & pets",
    eden: "Direct estate concierge (private chef, groceries, transfers) & pets welcome",
    resort: "Standard front desk; strict pet limits or fees per room",
    platform: "Platform-gated messaging, minimal concierge, and stricter pet restrictions",
  },
];

const travelTimes = [
  { origin: "Burlington International Airport (BTV)", time: "~45 min drive" },
  { origin: "Montreal, QC", time: "~2 hr drive" },
  { origin: "Boston, MA", time: "~3 hr 15 min drive" },
  { origin: "New York City, NY", time: "~5 hr 15 min drive" },
];

const estateFaqs: FaqItem[] = [
  {
    question: "Can groups smaller than 20 (or couples and small families) rent the estate?",
    answer:
      "Yes. Eden is always rented exclusively to one party at a time, with no minimum guest count. Whether you are planning an intimate getaway or a full 20-guest gathering across all 8 bedrooms, your group receives complete privacy across the entire 11,400 sq ft residence and 28 acres.",
  },
  {
    question: "How are the 8 bedrooms arranged for couples, kids, and grandparents?",
    answer:
      "The first floor includes a primary suite and three guest bedrooms alongside the Great Room, formal dining room, and chef's kitchen for comfortable stair-free living. Upstairs, the second floor offers the main primary suite with mountain-view balcony, a nursery, and a private self-contained apartment suite with its own kitchen, living room, primary bedroom, and twin bedroom.",
  },
  {
    question: "How does booking direct on lemelsonestate.com compare to Airbnb or Vrbo?",
    answer:
      "You stay in the exact same Stowe estate with the exact same 5.0-star hospitality team, while eliminating third-party guest service fees charged by Airbnb and Vrbo and connecting directly with our concierge for custom pre-arrival planning.",
  },
  {
    question: "What makes Stowe one of the best locations in Vermont for a private estate stay?",
    answer:
      "Stowe pairs four-season outdoor access with Vermont's strongest dining and village scene. From Eden's Edson Hill Road grounds, you are a 5-minute walk from Wiessner Woods trails, a 5-minute drive from Stowe Mountain Resort and Mount Mansfield, 6 minutes from Smugglers' Notch, and minutes from Stowe Village restaurants and breweries.",
  },
  {
    question: "How far is Eden from Boston, New York City, and Burlington Airport (BTV)?",
    answer:
      "Burlington International Airport (BTV) is roughly 45 minutes away, with private transfers available through our concierge. By car, Stowe is approximately 2 hours from Montreal, 3 hours 15 minutes from Boston, and 5 hours 15 minutes from New York City.",
  },
];

export default function VermontLuxuryEstateRentalPage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Luxury Mansion & Private Estate Rental in Vermont (Sleeps Up to 20)",
    description:
      "Guide to renting Eden: The Lemelson Estate—an 11,400 sq ft, 8-bedroom private luxury estate on 28 secluded acres in Stowe, Vermont for groups up to 20 guests.",
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    image: [`${PRODUCTION_URL}/gallery/enhanced/3@1200w.webp`],
    about: {
      "@id": `${PRODUCTION_URL}/#vacation-rental`,
    },
    publisher: {
      "@id": `${PRODUCTION_URL}/#organization`,
    },
  };

  return (
    <div className="bg-white text-[#1f1b17]">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Stays", href: "/stays/" },
          { name: "Vermont Luxury Estate", href: "/guides/vermont-luxury-estate-rental/" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Hero */}
      <section className="bg-white pb-8 pt-4 md:pb-14 md:pt-8">
        <div className="lux-container">
          <div className="mx-auto max-w-3xl text-center">
            <ScalingHeroTitle className="text-[clamp(2.25rem,4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1f1b17]">
              A Private Vermont Estate
            </ScalingHeroTitle>

            <p className="mx-auto mt-3 max-w-[56ch] text-balance text-base leading-[1.5] text-[#44403c] md:mt-4 md:text-lg">
              An 11,400 sq ft private mansion on 28 secluded acres in Stowe, Vermont—built for groups up to 20 guests across 8 bedrooms, just five minutes from Stowe Mountain Resort with direct booking and zero third-party fees.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 md:mt-6 md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Inquire for dates
              </Link>
            </div>
          </div>
        </div>

        <div className="lux-container mt-3 md:mt-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:aspect-auto md:h-[46svh] md:min-h-[300px] md:max-h-[500px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/3"
              alt="Aerial front approach of Eden: The Lemelson Estate with circular driveway, clay tennis court, and Green Mountain sunset in Stowe, Vermont"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={2400}
              height={1600}
              priority={true}
              className="h-full w-full object-cover object-[50%_55%]"
            />
          </div>
        </div>
      </section>

      {/* Estate Highlights Grid + Photo Spread */}
      <section className="bg-[#f8f3ea] py-10 md:py-14">
        <div className="lux-container space-y-8 md:space-y-12">
          <RevealBlock className="space-y-4">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Built for groups up to 20 guests
            </h2>
            <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Whether you are hosting an intimate family escape or filling all 8 bedrooms, Eden gives everyone room to gather together and retreat in complete privacy across Vermont&apos;s Green Mountains.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {estateHighlights.map((item) => (
                <div key={item.title} className="rounded-2xl bg-white p-4 sm:p-6">
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2.5 md:text-base">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/99"
                  alt="Double-height Great Room with Chesterfield sofas, stone hearth, and mountain views at Eden"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={2560}
                  height={1704}
                  className="h-full w-full object-cover md:absolute md:inset-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/87"
                      alt="Heated outdoor swimming pool and glowing stone terrace at twilight in Stowe, Vermont"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={2000}
                      height={1333}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/Eden-Site%20Photos/102"
                      alt="Primary king bedroom suite with vaulted wood ceiling and mountain views at Eden"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={2560}
                      height={1707}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Comparison Table & Travel Logistics */}
      <section className="bg-white py-10 md:py-14">
        <div className="lux-container space-y-12 md:space-y-16">
          <RevealBlock className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
                Private Estate (Direct) vs. Resort &amp; Platforms
              </h2>
              <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Compare booking Eden directly against splitting your group across resort rooms or paying third-party service fees on Airbnb and Vrbo.
              </p>
            </div>

            {/* Mobile stacked comparison cards (no awkward horizontal scroll) */}
            <div className="space-y-4 md:hidden">
              {comparisonRows.map((row) => (
                <div
                  key={row.category}
                  className="overflow-hidden rounded-2xl border border-[#e7dfd1] bg-white"
                >
                  <div className="border-b border-[#e7dfd1] bg-[#f8f3ea] px-4 py-3 text-sm font-semibold text-[#1f1b17]">
                    {row.category}
                  </div>
                  <dl className="divide-y divide-[#eee7da] px-4 text-sm">
                    <div className="py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-[#6f5a2e]">
                        Eden: Private Estate (Direct)
                      </dt>
                      <dd className="mt-1 font-medium text-[#1f1b17]">{row.eden}</dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Slopeside Resort Suites
                      </dt>
                      <dd className="mt-1 text-[#44403c]">{row.resort}</dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Typical Airbnb / Vrbo Rentals
                      </dt>
                      <dd className="mt-1 text-[#44403c]">{row.platform}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            {/* Desktop comparison table */}
            <div className="hidden overflow-x-auto rounded-2xl border border-[#e7dfd1] md:block">
              <table className="w-full min-w-[680px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[#e7dfd1] bg-[#f8f3ea] text-[#1f1b17]">
                    <th className="px-5 py-4 font-semibold">Feature</th>
                    <th className="px-5 py-4 font-semibold">Eden: Private Estate (Direct)</th>
                    <th className="px-5 py-4 font-semibold">Slopeside Resort Suites</th>
                    <th className="px-5 py-4 font-semibold">Typical Airbnb / Vrbo Rentals</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee7da] bg-white text-[#44403c]">
                  {comparisonRows.map((row) => (
                    <tr key={row.category} className="align-top">
                      <td className="px-5 py-4 font-semibold text-[#1f1b17]">{row.category}</td>
                      <td className="px-5 py-4 font-medium text-[#1f1b17]">{row.eden}</td>
                      <td className="px-5 py-4">{row.resort}</td>
                      <td className="px-5 py-4">{row.platform}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={40} className="rounded-2xl bg-[#f8f3ea] p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-2 lg:col-span-5">
                <h2 className="text-3xl md:text-4xl font-normal leading-[1.15] text-[#1f1b17]">
                  Getting to Stowe, Vermont
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#44403c]">
                  Easy year-round access from major Northeast cities and regional airports, with private BTV transfers available via concierge.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                {travelTimes.map((item) => (
                  <div key={item.origin} className="rounded-xl bg-white px-4 py-3.5">
                    <p className="text-sm font-medium text-[#44403c]">{item.origin}</p>
                    <p className="mt-0.5 text-base font-semibold text-[#1f1b17]">{item.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Common questions"
        items={estateFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[460px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/4"
            alt="High-angle view from the loft balcony overlooking the Great Room's leather Chesterfield sofas, grand piano, and lit stone fireplace at Eden: The Lemelson Estate"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={2560}
            height={1704}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Reserve Vermont&apos;s private mountain estate
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Check seasonal availability and book directly with our Stowe estate team—no Airbnb or Vrbo guest fees.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Request stay dates
            </Link>
            <Link
              href="/gallery/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              View full photo gallery →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
