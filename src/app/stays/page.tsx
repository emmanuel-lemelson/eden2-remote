import { REVIEWS_PHRASE, REVIEW_AVERAGE, REVIEW_COUNT } from "@/data/review-stats";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { FloorPlanTabs } from "@/components/FloorPlanTabs";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";
import { getVacationRentalSchema } from "@/lib/seo-schema";

export const dynamic = "force-static";

const PRODUCTION_URL = "https://lemelsonestate.com";

export const metadata: Metadata = {
  title: "Luxury Vacation Rental in Stowe, VT | Eden",
  description:
    "Book direct: an 11,400 sq ft, 8-bedroom pet-friendly estate in Stowe, 5 minutes from Stowe Mountain Resort. Sleeps 20.",
  alternates: {
    canonical: `${PRODUCTION_URL}/stays/`,
  },
  openGraph: {
    title: "Luxury Vacation Rental in Stowe, VT | Eden",
    description:
      "Book direct: an 11,400 sq ft, 8-bedroom pet-friendly estate in Stowe, 5 minutes from Stowe Mountain Resort. Sleeps 20.",
    url: `${PRODUCTION_URL}/stays/`,
    type: "website",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Eden: The Lemelson Estate luxury vacation rental in Stowe, Vermont",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Luxury Vacation Rental in Stowe, VT | Eden",
    description:
      "8-bedroom, 11,400 sq ft pet-friendly luxury estate in Stowe, Vermont. Sleeps 20 guests, 5 min from Stowe Mountain Resort. Book direct with zero platform fees.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const quickSpecs = [
  { label: "Bedrooms", value: "8 bedrooms, 8 baths" },
  { label: "Capacity", value: "Sleeps up to 20" },
  { label: "Interior", value: "11,400 sq ft" },
  { label: "Property", value: "28 private acres" },
  { label: "Pets", value: "Pet-friendly stays" },
  { label: "Direct booking", value: "Zero platform fees" },
];

const amenities = [
  {
    title: "Pool, sauna & spas",
    detail:
      "Year-round 102°F pondside Garden Spa, indoor travertine whirlpool, dry cedar sauna, steam shower, plus a seasonal heated outdoor pool and poolside in-ground jacuzzi (May–September).",
  },
  {
    title: "Gourmet kitchen & dining",
    detail:
      "Well-equipped chef's kitchen, formal dining room, outdoor gas grill, and optional private-chef service.",
  },
  {
    title: "Family & children's spaces",
    detail:
      "Dedicated nursery, lower-level game and recreation room, family and baby gear, and spacious living areas across three levels for all ages.",
  },
  {
    title: "Recreation & grounds",
    detail:
      "Private fitness room, clay tennis court, spring-fed trout ponds, lower-level game room, 86-inch smart TV, Sonos, and grand piano.",
  },
  {
    title: "Extended & remote stays",
    detail:
      "High-speed fiber-optic Wi-Fi and dedicated workspaces throughout. Monthly, seasonal, and annual rates are available by inquiry.",
  },
  {
    title: "Concierge & pets",
    detail:
      "Bring the family dog along for stays on 28 secluded acres steps from Wiessner Woods. Available upon request, our concierge can coordinate pre-arrival groceries, in-home massages, private yoga, lift passes, and Burlington (BTV) airport transfers.",
  },
];

const levels = [
  {
    name: "First floor",
    summary:
      "Double-height Great Room with stone fireplace and grand piano, formal dining room, chef's kitchen, three-seasons sunroom, music room, second primary suite, and three additional guest bedrooms.",
    photo: "/gallery/Eden-Site%20Photos/99",
    alt: "Double-height Great Room with leather Chesterfield sofas, dining area, and loft walkway at Eden Estate",
    imgPosition: "lg:object-[50%_70%]",
  },
  {
    name: "Second floor",
    summary:
      "Main Primary Suite with private garden balcony, sitting lounge, and marble soaking tub, plus a nursery, executive office, and a private self-contained apartment suite with kitchen, living room, primary bedroom, and twin bedroom.",
    photo: "/gallery/Eden-Site%20Photos/102",
    alt: "Primary king bedroom suite at Eden Estate in Stowe",
    imgPosition: "lg:object-[50%_65%]",
  },
  {
    name: "Lower level",
    summary:
      "Indoor spa suite, dry cedar sauna, steam shower, spacious game and recreation room with pool table and foosball, and private fitness center.",
    photo: "/gallery/Eden-Site%20Photos/18",
    alt: "Lower-level family and media lounge with leather sofas, stone fireplace, and large television at Eden Estate",
    imgPosition: "lg:object-[50%_78%]",
  },
];

const suiteHighlights = [
  {
    title: "Upper Primary Suite",
    detail: "Private garden balcony, sitting lounge, marble soaking bath, and adjoining nursery.",
    photo: "/gallery/Eden-Site%20Photos/126",
    alt: "Upper Primary Suite with carved wooden king bed and French doors opening to the private garden balcony at Eden Estate",
    imgClassName: "h-full w-full object-cover object-[50%_52%] lg:object-[50%_48%]",
  },
  {
    title: "First-Floor Primary Suite",
    detail: "Spacious main-level primary bedroom with an en-suite bath and direct single-floor access.",
    photo: "/gallery/Eden-Site%20Photos/37",
    alt: "First-Floor Primary Suite with king bed at Eden Estate",
    imgClassName: "h-full w-full object-cover object-right",
  },
  {
    title: "Marble Dressing Room",
    detail: "Custom honey-wood walk-in closet with a central marble island and private in-suite safe.",
    photo: "/gallery/Eden-Site%20Photos/36",
    alt: "Custom walk-in dressing room with marble island and honey-wood cabinetry at Eden Estate",
    imgClassName: "h-full w-full object-cover object-center",
  },
  {
    title: "Nursery, Kids & Guest Apartment",
    detail: "Dedicated nursery, bunk rooms, lower-level game room, and a private two-bedroom Guest Apartment.",
    photo: "/gallery/Eden-Site%20Photos/127",
    alt: "Sunlit family guest suite with a bed, wooden crib, reading armchair, and bright windows at Eden Estate",
    imgClassName: "h-full w-full object-cover object-center",
  },
];

const additionalInteriorHighlights = [
  {
    title: "Sitting Parlor & Wet Bar",
    detail: "White cabinets, built-in wet bar, and sofa seating opening into the gallery hallway.",
    photo: "/gallery/Eden-Site%20Photos/144",
    alt: "Cream sitting parlor with a wet bar, white cabinetry, sofa, and doorway to the gallery hallway at Eden Estate",
  },
  {
    title: "Vaulted Guest Bedroom",
    detail: "High ceiling, arched windows, and white shutters looking out onto the grounds.",
    photo: "/gallery/Eden-Site%20Photos/147",
    alt: "Vaulted guest bedroom with arched windows and white shutters at Eden Estate",
  },
  {
    title: "Sage Marble Whirlpool Bath",
    detail: "En-suite bath with a whirlpool soaking tub and glass walk-in shower.",
    photo: "/gallery/Eden-Site%20Photos/148",
    alt: "Sage marble en-suite bathroom with a whirlpool tub and walk-in shower at Eden Estate",
  },
];

const distances = [
  { place: "Topnotch Stable & Sleigh Rides", time: "2 min drive" },
  { place: "Notchbrook Swimming Hole", time: "3 min drive" },
  { place: "Wiessner Woods & Catamount Trail", time: "5 min walk" },
  { place: "Stowe Mountain Resort & Mt. Mansfield", time: "5 min drive" },
  { place: "Bingham Falls (40-ft Waterfall)", time: "5 min drive" },
  { place: "Smugglers' Notch State Park", time: "6 min drive" },
];

const stayFactRows = [
  {
    spec: "Capacity & bedrooms",
    details: "8 bedrooms, 8 bathrooms across 11,400 sq ft; sleeps up to 20 guests overnight with no minimum guest count.",
  },
  {
    spec: "Sleeping layout",
    details: "1st floor: second primary suite + 3 guest bedrooms. 2nd floor: main primary suite with private garden balcony, nursery, plus a self-contained apartment suite (kitchen, living room, primary bedroom & twin bedroom).",
  },
  {
    spec: "Pool & spas",
    details: "Heated outdoor pool and poolside in-ground jacuzzi open seasonally (May–September). The 102°F pondside Garden Spa, indoor travertine whirlpool, dry cedar sauna, and steam shower are available year-round.",
  },
  {
    spec: "Direct booking & fees",
    details: "Book direct on lemelsonestate.com with zero Airbnb, Vrbo, or Expedia guest service fees (typically saving 14%–18%+). Nightly, monthly, seasonal, and annual rates are available—inquire for a direct quote.",
  },
  {
    spec: "Pets",
    details: "Pet-friendly stays across 28 private acres, with dog-friendly trails in Wiessner Woods a 5-minute walk away.",
  },
  {
    spec: "Connectivity & work",
    details: "High-speed fiber-optic Wi-Fi throughout, dedicated second-floor executive office, Sonos audio, and 86-inch smart TV.",
  },
  {
    spec: "Location & airport",
    details: "Edson Hill Road area of Stowe, Vermont—5 min drive to Stowe Mountain Resort and Stowe Village; ~45 min from Burlington International Airport (BTV).",
  },
  {
    spec: "Verified guest rating",
    details: `${REVIEW_AVERAGE} stars across ${REVIEW_COUNT} verified reviews on Airbnb, Vrbo, Expedia, The Knot, and Zola.`,
  },
];

const staysFaqs: FaqItem[] = [
  {
    question: "Why book directly on lemelsonestate.com instead of through Airbnb or Vrbo?",
    answer:
      "Reserving directly avoids the third-party guest service fees charged by Airbnb, Vrbo, and Expedia, and connects you directly with our local Stowe hospitality team for trip planning and smooth arrival coordination.",
  },
  {
    question: "How are the 8 bedrooms and living areas laid out across the three floors?",
    answer:
      "The first floor includes the double-height Great Room, formal dining room, chef's kitchen, three-seasons sunroom, music room, a second primary suite, and three additional guest bedrooms. The second floor holds the main primary suite, nursery, executive office, and a private self-contained apartment suite (with its own kitchen, living room, primary bedroom, and twin bedroom), while the lower level has the game room, fitness room, indoor spa, cedar sauna, and steam shower.",
  },
  {
    question: "When is the heated outdoor pool open, and which spas are available in cooler months?",
    answer:
      "The heated outdoor swimming pool and poolside in-ground jacuzzi are open seasonally from May through September. The year-round 102°F pondside Garden Spa, indoor travertine whirlpool, dry cedar sauna, and steam shower are available across autumn and winter stays as well.",
  },
  {
    question: "Can we bring our dogs on a vacation stay?",
    answer:
      "Yes. Pets are welcome on stays at Eden, with 28 secluded acres on site and dog-friendly trails in Wiessner Woods just a five-minute walk down the road.",
  },
  {
    question: "How convenient is the location for skiing, groceries, and airport arrivals?",
    answer:
      "Set in the Edson Hill Road area of Stowe, Eden is roughly a 5-minute drive from Stowe Mountain Resort, Spruce Peak, and Stowe Village, and about 45 minutes from Burlington International Airport (BTV). Before arrival, our concierge team can help coordinate pre-arrival grocery stocking, private chef dinners, in-home massages, or airport transfers.",
  },
  {
    question: "Do you offer monthly, seasonal, or annual stays?",
    answer:
      "Yes. In addition to short-term vacations, Eden is available for monthly, seasonal (such as winter ski season or summer), and annual stays. Reach out through our contact page with your preferred timeframe for a direct quote.",
  },
];

export default function StaysPage() {
  return (
    <div className="bg-white text-[#1f1b17]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getVacationRentalSchema()) }}
      />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Stays", href: "/stays/" },
        ]}
      />

      {/* Hero: Centered editorial headline, subtitle, CTA, and wide centered hero image */}
      <section className="bg-white pb-8 pt-5 md:pb-16 md:pt-12">
        <div className="lux-container">
          <div className="mx-auto max-w-3xl text-center">
            <ScalingHeroTitle className="text-[clamp(2.25rem,4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1f1b17]">
              Stays at Eden
            </ScalingHeroTitle>

            <p className="mx-auto mt-3 max-w-[54ch] text-balance text-base leading-[1.5] text-[#44403c] md:mt-4 md:text-lg">
              Five minutes from Stowe Mountain Resort on 28 private acres: 11,400 sq ft, 8 bedrooms, 20 guests, pet-friendly. Book direct for zero platform fees.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 md:mt-6 md:gap-5">
              <Link
                href="/contact/"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Book direct
              </Link>
              <Link
                href="/gallery/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                View gallery →
              </Link>
            </div>
          </div>
        </div>

        <div className="lux-container mt-5 md:mt-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:aspect-auto md:h-[50svh] md:min-h-[340px] md:max-h-[540px] md:rounded-3xl">
            <ResponsivePhoto
              basePath="/gallery/enhanced/2"
              alt="Aerial sunset view of Eden: The Lemelson Estate luxury vacation rental in Stowe, Vermont"
              sizes="(min-width: 1280px) 1152px, 100vw"
              width={2400}
              height={1600}
              priority={true}
              className="h-full w-full object-cover object-[50%_68%] lg:object-[50%_82%]"
            />
          </div>
        </div>
      </section>

      {/* Section 1: Estate at a glance + uneven gallery wall + plain amenities */}
      <section className="bg-[#f8f3ea] py-10 md:py-16">
        <div className="lux-container space-y-8 md:space-y-16">
          <RevealBlock className="space-y-4">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Estate at a glance
            </h2>
            <p className="max-w-[54ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Eden pairs the warmth of a private Vermont mountain home with resort amenities reserved solely for your group, backed by {REVIEW_COUNT} {REVIEWS_PHRASE} across Airbnb, Vrbo, and more.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {quickSpecs.map((spec) => (
                <div key={spec.label} className="rounded-xl bg-white p-3.5 sm:p-4">
                  <dt className="text-xs font-medium text-[#6f5a2e] sm:text-sm">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-semibold text-[#1f1b17] text-balance sm:mt-1 md:text-base">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </RevealBlock>

          {/* Flush 3-photo bento grid with zero dead voids */}
          <RevealBlock delayMs={50}>
            <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-7 md:aspect-auto">
                <ResponsivePhoto
                  basePath="/gallery/Eden-Site%20Photos/111"
                  alt="Private clay tennis court and shaded stone patio dining table at Eden in Stowe, VT"
                  sizes="(min-width: 768px) 58vw, 100vw"
                  width={2560}
                  height={1920}
                  className="h-full w-full object-cover object-[20%_50%] md:absolute md:inset-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/90"
                      alt="Year-round 102°F Garden Spa overlooking the spring-fed pond and Green Mountains at Eden"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={2400}
                      height={1600}
                      className="h-full w-full object-cover object-[50%_78%]"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] w-full md:aspect-[16/10]">
                    <ResponsivePhoto
                      basePath="/gallery/enhanced/70"
                      alt="Private indoor dry cedar sauna inside the lower-level spa wing at Eden"
                      sizes="(min-width: 768px) 40vw, 50vw"
                      width={2400}
                      height={1600}
                      className="h-full w-full object-cover object-[50%_88%]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 lg:grid-cols-3">
              {amenities.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#44403c] sm:mt-2 md:text-base">{item.detail}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Three levels paired row-by-row with equal-height level photography */}
      <section className="bg-white py-10 md:py-16">
        <div className="lux-container space-y-10 md:space-y-16">
          <div className="space-y-6">
            <RevealBlock>
              <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
                Three levels for twenty guests
              </h2>
            </RevealBlock>

            <div className="space-y-5">
              {levels.map((lvl, idx) => (
                <RevealBlock
                  key={lvl.name}
                  delayMs={idx * 40}
                  className="grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5"
                >
                  <div className="flex flex-col justify-center rounded-2xl bg-[#f8f3ea] p-6 sm:p-7 lg:col-span-6">
                    <h3 className="text-lg font-medium text-[#1f1b17]">{lvl.name}</h3>
                    <p className="mt-1.5 text-base leading-[1.6] text-[#44403c]">{lvl.summary}</p>
                  </div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl lg:col-span-6 lg:aspect-auto lg:min-h-[180px]">
                    <ResponsivePhoto
                      basePath={lvl.photo}
                      alt={lvl.alt}
                      sizes="(min-width: 1024px) 48vw, 100vw"
                      width={2560}
                      height={1707}
                      className={`h-full w-full object-cover lg:absolute lg:inset-0 ${lvl.imgPosition}`}
                    />
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>

          <RevealBlock delayMs={40}>
            <FloorPlanTabs />
          </RevealBlock>

          <RevealBlock delayMs={45} className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
                Eight suites &amp; family quarters
              </h2>
              <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Two primary wings, a custom marble dressing room, a dedicated nursery, a lower-level game room, and a private Guest Apartment—with complete interior privacy and zero interior cameras.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {suiteHighlights.map((suite) => (
                <div key={suite.title} className="overflow-hidden rounded-2xl bg-[#f8f3ea]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ResponsivePhoto
                      basePath={suite.photo}
                      alt={suite.alt}
                      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                      width={1200}
                      height={900}
                      className={suite.imgClassName}
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="text-lg font-medium text-[#1f1b17]">{suite.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#44403c]">{suite.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {additionalInteriorHighlights.map((item) => (
                <div key={item.title} className="overflow-hidden rounded-2xl bg-[#f8f3ea]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ResponsivePhoto
                      basePath={item.photo}
                      alt={item.alt}
                      sizes="(min-width: 640px) 32vw, 100vw"
                      width={1200}
                      height={900}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="text-lg font-medium text-[#1f1b17]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#44403c]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </RevealBlock>

          <RevealBlock delayMs={50} className="rounded-2xl bg-[#f8f3ea] p-5 sm:p-8 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="space-y-4 lg:col-span-5">
                <h2 className="text-3xl md:text-4xl font-normal leading-[1.1] text-[#1f1b17]">
                  Minutes from Stowe
                </h2>
                <p className="max-w-[46ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                  Located in the quiet Edson Hill Road area with quick access to Mount Mansfield lifts, October foliage drives, and Stowe trails.
                </p>
                <div className="flex flex-col items-start gap-y-2.5 pt-2 text-[15px] font-semibold text-[#1f1b17] sm:flex-row sm:flex-wrap sm:gap-x-6">
                  <Link href="/guides/vermont-luxury-estate-rental/" className="underline underline-offset-4 transition hover:text-[#6f5a2e]">
                    Vermont luxury estate guide →
                  </Link>
                  <Link href="/guides/ski-season/" className="underline underline-offset-4 transition hover:text-[#6f5a2e]">
                    Ski &amp; winter stays →
                  </Link>
                  <Link href="/guides/stowe-fall-foliage/" className="underline underline-offset-4 transition hover:text-[#6f5a2e]">
                    Fall foliage →
                  </Link>
                  <Link href="/guides/stowe-family-reunions/" className="underline underline-offset-4 transition hover:text-[#6f5a2e]">
                    Family reunions →
                  </Link>
                </div>
              </div>

              <dl className="grid gap-2.5 lg:col-span-7">
                {distances.map((d) => (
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
          <RevealBlock delayMs={50} className="space-y-6">
            <div className="space-y-2.5">
              <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
                Estate specifications &amp; booking policies
              </h2>
              <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                Verified property details, seasonal amenity availability, and direct-booking terms for planning a Stowe stay at Eden.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#e7dfd1]">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm md:text-[15px]">
                <thead>
                  <tr className="border-b border-[#e7dfd1] bg-[#f8f3ea] text-[#1f1b17]">
                    <th className="w-[30%] px-5 py-3.5 font-semibold">Category</th>
                    <th className="px-5 py-3.5 font-semibold">Verified Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee7da] bg-white text-[#44403c]">
                  {stayFactRows.map((row) => (
                    <tr key={row.spec} className="align-top">
                      <td className="px-5 py-3.5 font-semibold text-[#1f1b17]">{row.spec}</td>
                      <td className="px-5 py-3.5 leading-relaxed">{row.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </RevealBlock>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Common questions"
        items={staysFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#1f1b17] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[460px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/87"
            alt="Twilight exterior view of Eden: The Lemelson Estate in Stowe, Vermont"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={2400}
            height={1600}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#1f1b17] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-10 md:py-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Reserve Eden direct
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Share your dates and group size with our Stowe concierge team to reserve directly without third-party booking fees.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Check availability
            </Link>
            <Link
              href="/reviews/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Read {REVIEW_COUNT} reviews →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
