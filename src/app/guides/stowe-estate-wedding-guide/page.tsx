import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ResponsivePhoto } from "@/components/ResponsivePhoto";
import { RevealBlock, ScalingHeroTitle } from "@/components/WeddingMotion";

export const dynamic = "force-static";

const PRODUCTION_URL = "https://lemelsonestate.com";
const PAGE_URL = `${PRODUCTION_URL}/guides/stowe-estate-wedding-guide/`;

export const metadata: Metadata = {
  title: "Stowe Private Estate Wedding Planning Guide | Eden",
  description:
    "Plan a Stowe estate wedding: weekend buyouts, Upper Meadow tented receptions up to 300, Great Room ceremonies, zero F&B minimums.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Stowe Private Estate Wedding Planning Guide | Eden",
    description:
      "Complete 2026 guide to private estate weddings in Stowe, VT: estate vs. resort comparison, weekend buyout formats, tented meadow logistics up to 300 guests, on-site lodging for 20, and zero food & beverage minimums.",
    url: PAGE_URL,
    type: "article",
    images: [
      {
        url: `${PRODUCTION_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Illuminated white sailcloth wedding reception tent at Eden: The Lemelson Estate in Stowe, Vermont",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@LemelsonEstate",
    title: "Stowe Private Estate Wedding Planning Guide | Eden",
    description:
      "Compare private estate vs. resort weddings in Stowe, VT. Explore buyout formats, Upper Meadow tent logistics up to 300 guests & zero F&B minimums at Eden.",
    images: [`${PRODUCTION_URL}/opengraph-image.png`],
  },
};

const estateVsResortRows = [
  {
    factor: "Exclusivity & privacy",
    estate: "Entire 28-acre private estate reserved solely for your celebration; only a limited number of weddings hosted annually.",
    resort: "Shared lobbies, public resort guests, and neighboring events on the same weekend.",
  },
  {
    factor: "Guest capacity",
    estate: "Intimate indoor ceremonies up to 20 guests year-round; seasonal tented Upper Meadow receptions up to 300 guests.",
    resort: "Ballrooms or resort lawns with fixed indoor/outdoor room blocks and rigid turnover windows.",
  },
  {
    factor: "Food & beverage minimums",
    estate: "Zero preset menus and zero food & beverage minimums; bespoke menus designed directly with our in-house private chef.",
    resort: "Strict per-head package tiers and high contractual F&B minimums.",
  },
  {
    factor: "On-site lodging & prep",
    estate: "11,400 sq ft residence with 8 bedrooms & 8 baths sleeping up to 20 overnight, plus private bridal suite, spa, sauna, pool & game room.",
    resort: "Individual hotel rooms split across hallways or buildings with separate spa/amenity fees.",
  },
  {
    factor: "Weekend flow",
    estate: "Friday–Sunday weekend buyouts (or 7-night weeks) for rehearsal dinner, ceremony, Upper Meadow cocktail hour, reception, and patio or meadow after-party.",
    resort: "Timed event slots with strict room flips and separate venue fees for each gathering.",
  },
];

const weddingPackages = [
  {
    packageName: "Rehearsal Dinner Only (1-Night)",
    seasonality: "Peak & Off-Peak",
    notes: "Includes up to 25 guests, select interior touring areas, and full access to the estate's outdoor grounds.",
  },
  {
    packageName: "Ceremony-Only (Mon–Thurs)",
    seasonality: "Peak & Off-Peak",
    notes: "Ideal for weekday ceremonies; off-peak dates (mid-April–mid-May & mid-Oct–mid-Nov) are typically held indoors with day-of ceremony management.",
  },
  {
    packageName: "1-Night + Rehearsal Dinner",
    seasonality: "Peak & Off-Peak",
    notes: "Overnight estate stay for up to 20 guests paired with a private rehearsal gathering on the grounds.",
  },
  {
    packageName: "2-Nights Intimate Wedding (≤20 guests)",
    seasonality: "Year-Round",
    notes: "Full interior access to the Great Room, formal dining room, upper patio, and all 8 bedrooms for up to 20 guests.",
  },
  {
    packageName: "2-Night Wedding Weekend (Fri–Sun)",
    seasonality: "Peak & Off-Peak",
    notes: "Exclusive weekend buyout sleeping up to 20 overnight across 8 bedrooms, with outdoor Upper Meadow receptions scaling up to 300 guests.",
  },
  {
    packageName: "7-Night Full Estate Week",
    seasonality: "Peak & Off-Peak",
    notes: "Extended destination wedding week with full 28-acre estate access, pool, spas, sauna, clay tennis court, and concierge services.",
  },
];

const planningPillars = [
  {
    title: "Indoor (≤20) vs. Upper Meadow (up to 300)",
    detail:
      "Gatherings of 20 or fewer may use the Great Room, formal dining room, and upper patio year-round. Above 20 guests (up to 300), cocktail hour, tented receptions, and after-parties take place outdoors in the Upper Meadow while interior access stays reserved for the wedding party and up to 20 overnight guests.",
  },
  {
    title: "Tent layouts & vendor access",
    detail:
      "Multiple outdoor ceremony sites accommodate an arbor, and the grounds support sailcloth or frame tent configurations (such as 40'×50' or 20'×90' reception tents paired with dedicated 20'×20' catering cook tents) with back-driveway vendor access off Edson Hill Road.",
  },
  {
    title: "Bespoke chef dining, zero minimums",
    detail:
      "Every couple receives a private culinary consultation with our in-house chef to design passed hors d'oeuvres, plated dinners, family-style, or buffet presentations tailored to your vision and dietary needs, with zero preset menus and zero F&B minimums.",
  },
  {
    title: "Concierge & day-of coordination",
    detail:
      "Led by Tiffany M. (15+ years serving private estate clients), our team supports your celebration from tour to departure. Optional month-of event management and day-of coordination with a dedicated lead planner is available.",
  },
  {
    title: "Peak vs. off-peak seasons in Stowe",
    detail:
      "Off-peak spans mid-April to mid-May and mid-October to mid-November (ideal for cozy indoor fireplace ceremonies). Peak summer and autumn foliage weekends showcase the Upper Meadow, heated pool (May–September), and Green Mountain views.",
  },
  {
    title: "A weekend retreat for your guests",
    detail:
      "Unwind before “I Do” in Eden's private cedar sauna, steam shower, and hot tubs, or send guests out to Wiessner Woods (5-min walk), Topnotch Stable sleigh/horseback rides (2 min), Stowe Mountain Resort & Bingham Falls (5 min), and Smugglers' Notch (6 min).",
  },
];

const guestWeekendStops = [
  { activity: "Topnotch Stable (Horseback & Sleigh Rides)", time: "2 min drive" },
  { activity: "Notchbrook Swimming Hole", time: "3 min drive" },
  { activity: "Wiessner Woods & Catamount Trail", time: "5 min walk" },
  { activity: "Mount Mansfield Skiing & Bingham Falls", time: "5 min drive" },
  { activity: "Smugglers' Notch State Park", time: "6 min drive" },
  { activity: "Burlington International Airport (BTV)", time: "~45 min drive" },
];

const weddingGuideFaqs: FaqItem[] = [
  {
    question: "What wedding buyout and stay formats does Eden offer in Stowe?",
    answer:
      "Eden offers Friday–Sunday full wedding weekends, 7-night estate weeks, 2-night intimate stays (20 guests or fewer), Mon–Thurs ceremony-only dates, and 1-night rehearsal dinners (up to 25 guests). Request our 2026 private brochure for current seasonal packages and availability.",
  },
  {
    question: "How do tented receptions for 100 to 300 guests work on the estate?",
    answer:
      "Larger celebrations take place outdoors in the Upper Meadow and manicured grounds, with multiple ceremony sites for an arbor, room for sailcloth or frame reception tents plus dedicated catering cook tents, and back-driveway vendor access off Edson Hill Road. When more than 20 guests are on site, interior residence access remains reserved for the wedding party and up to 20 overnight guests.",
  },
  {
    question: "Does Eden require food and beverage minimums or fixed catering packages?",
    answer:
      "No. Eden has zero preset menus and zero food and beverage minimums. Every couple meets directly with our in-house chef for a private culinary consultation to design passed hors d'oeuvres, plated, family-style, or buffet dining tailored to their vision and dietary needs.",
  },
  {
    question: "When is off-peak wedding season in Stowe, Vermont?",
    answer:
      "At Eden, off-peak season runs mid-April to mid-May and mid-October to mid-November. Because Vermont temperatures are cooler during these windows, off-peak ceremonies are typically held indoors in the fireplace-warmed Great Room.",
  },
  {
    question: "How do private estate tours work?",
    answer:
      "Private estate tours cover the 28-acre grounds, ceremony and tent sites, and select interior areas of the residence. Contact our estate team to schedule a private walkthrough and receive the 2026 wedding brochure with floor plans and tent layouts.",
  },
  {
    question: "What can wedding guests do in Stowe during a destination wedding weekend?",
    answer:
      "Guests staying at Eden or nearby Stowe Village are a 2-minute drive from Topnotch Stable horseback and winter sleigh rides, a 5-minute walk from Wiessner Woods trails, 5 minutes from Stowe Mountain Resort and Bingham Falls, 6 minutes from Smugglers' Notch State Park, and minutes from the 5.3-mile Stowe Recreation Path and downtown restaurants.",
  },
];

export default function StoweEstateWeddingGuidePage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Stowe, VT Private Estate Wedding Planning Guide (Formats & Logistics)",
    description:
      "Comprehensive 2026 guide to planning a private estate wedding in Stowe, Vermont, comparing estate buyouts vs. resorts, buyout formats, Upper Meadow tented receptions up to 300 guests, and zero F&B minimums at Eden: The Lemelson Estate.",
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: "2026-12-01",
    dateModified: "2026-12-01",
    image: [`${PRODUCTION_URL}/images/weddings-tent-banner.jpg`],
    about: {
      "@id": `${PRODUCTION_URL}/#event-venue`,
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
          { name: "Weddings", href: "/weddings/" },
          { name: "Stowe Estate Wedding Guide", href: "/guides/stowe-estate-wedding-guide/" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Hero */}
      <section className="bg-white pb-8 pt-5 md:pb-16 md:pt-12">
        <div className="lux-container">
          <div className="mx-auto max-w-3xl text-center">
            <ScalingHeroTitle className="text-[clamp(2.25rem,4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1f1b17]">
              Planning a Stowe Estate Wedding
            </ScalingHeroTitle>

            <p className="mx-auto mt-3 max-w-[58ch] text-balance text-base leading-[1.5] text-[#44403c] md:mt-4 md:text-lg">
              Your 2026 guide to private estate weddings in Stowe, Vermont, covering estate buyouts vs. resorts, weekend formats, tented Upper Meadow logistics up to 300 guests, and zero F&amp;B minimums at{" "}
              <Link href="/weddings/" className="font-medium text-[#1f1b17] underline underline-offset-4 hover:text-[#6f5a2e]">
                Eden: The Lemelson Estate
              </Link>
              .
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 md:mt-6 md:gap-5">
              <Link
                href="/contact/?occasion=wedding"
                className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] md:min-h-11 md:px-7 md:py-3 md:text-[15px]"
              >
                Schedule a private tour
              </Link>
              <Link
                href="/weddings/"
                className="whitespace-nowrap text-sm font-medium text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e] md:text-[15px]"
              >
                Explore Eden Weddings →
              </Link>
            </div>
          </div>
        </div>

        <div className="lux-container mt-5 md:mt-8">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl md:aspect-auto md:h-[46svh] md:min-h-[300px] md:max-h-[500px] md:rounded-3xl">
            <picture>
              <source
                type="image/avif"
                srcSet="/images/weddings-tent-banner@400w.avif?v=3 400w, /images/weddings-tent-banner@800w.avif?v=3 800w, /images/weddings-tent-banner@1200w.avif?v=3 1200w"
                sizes="(min-width: 1152px) 1152px, 100vw"
              />
              <source
                type="image/webp"
                srcSet="/images/weddings-tent-banner@400w.webp?v=3 400w, /images/weddings-tent-banner@800w.webp?v=3 800w, /images/weddings-tent-banner@1200w.webp?v=3 1200w"
                sizes="(min-width: 1152px) 1152px, 100vw"
              />
              <img
                src="/images/weddings-tent-banner.jpg?v=3"
                alt="Illuminated white sailcloth wedding reception tent at twilight on the grounds of Eden: The Lemelson Estate in Stowe, Vermont"
                width={2048}
                height={1143}
                fetchPriority="high"
                className="h-full w-full object-cover object-center"
              />
            </picture>
          </div>
        </div>
      </section>

      {/* Section 1: 2026 Wedding Package Formats & Capacities */}
      <section className="bg-[#f8f3ea] py-10 md:py-14">
        <div className="lux-container space-y-8 md:space-y-10">
          <RevealBlock className="space-y-3">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              2026 Wedding Package Formats &amp; Capacities
            </h2>
            <p className="max-w-[60ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
              Eden hosts a limited number of private estate weddings each year across 28 secluded acres. Off-peak spans mid-April to mid-May and mid-October to mid-November.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={40}>
            <div className="overflow-x-auto rounded-2xl border border-[#e7dfd1] bg-white">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm md:text-[15px]">
                <thead>
                  <tr className="border-b border-[#e7dfd1] bg-[#faf6ef] text-[#1f1b17]">
                    <th className="w-[32%] px-5 py-4 font-semibold">Package Format</th>
                    <th className="w-[18%] whitespace-nowrap px-5 py-4 font-semibold">Seasonality</th>
                    <th className="px-5 py-4 font-semibold">Capacity &amp; What&apos;s Included</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee7da] bg-white text-[#44403c]">
                  {weddingPackages.map((row) => (
                    <tr key={row.packageName} className="align-top">
                      <td className="px-5 py-4 font-semibold text-[#1f1b17]">{row.packageName}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-[#6f5a2e]">{row.seasonality}</td>
                      <td className="px-5 py-4 leading-relaxed">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#575049] sm:text-sm">
              Couples receive a private culinary consultation with our in-house chef, with zero food &amp; beverage minimums (dining quoted separately), plus optional month-of &amp; day-of coordination. Request our 2026 private brochure for seasonal rates, three-level floor plans, and outdoor tent layouts.
            </p>
          </RevealBlock>
        </div>
      </section>

      {/* Section 2: Estate vs Resort Comparison + Planning Pillars */}
      <section className="bg-white py-10 md:py-14">
        <div className="lux-container space-y-12 md:space-y-16">
          <RevealBlock className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
                Private Estate Buyout vs. Stowe Resort Venue
              </h2>
              <p className="max-w-[58ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
                How reserving an exclusive 28-acre Stowe estate compares to booking a traditional slopeside resort ballroom or shared lawn.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#e7dfd1]">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm md:text-[15px]">
                <thead>
                  <tr className="border-b border-[#e7dfd1] bg-[#f8f3ea] text-[#1f1b17]">
                    <th className="w-[22%] px-5 py-4 font-semibold">Planning Factor</th>
                    <th className="w-[42%] px-5 py-4 font-semibold">Eden: Private Estate Buyout</th>
                    <th className="px-5 py-4 font-semibold">Traditional Stowe Resort</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee7da] bg-white text-[#44403c]">
                  {estateVsResortRows.map((row) => (
                    <tr key={row.factor} className="align-top">
                      <td className="px-5 py-4 font-semibold text-[#1f1b17]">{row.factor}</td>
                      <td className="px-5 py-4 font-medium text-[#1f1b17]">{row.estate}</td>
                      <td className="px-5 py-4">{row.resort}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </RevealBlock>

          <RevealBlock delayMs={40} className="space-y-6">
            <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
              Key Logistics for a Stowe Estate Wedding
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {planningPillars.map((pillar) => (
                <div key={pillar.title} className="rounded-2xl bg-[#f8f3ea] p-5 sm:p-6">
                  <h3 className="text-lg font-medium text-[#1f1b17] md:text-xl">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-[1.6] text-[#44403c] sm:text-base">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </RevealBlock>

          <RevealBlock delayMs={50} className="rounded-2xl bg-[#f8f3ea] p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-2.5 lg:col-span-5">
                <h2 className="text-3xl md:text-4xl font-normal leading-[1.15] text-[#1f1b17]">
                  Stowe Wedding Weekend Proximity
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#44403c]">
                  Close enough to Stowe Village and Mount Mansfield for effortless guest itineraries, yet secluded on 28 private acres.
                </p>
                <div className="pt-1">
                  <Link
                    href="/stays/"
                    className="text-sm font-semibold text-[#1f1b17] underline underline-offset-4 transition hover:text-[#6f5a2e]"
                  >
                    See the 3-level residence &amp; 8 bedrooms →
                  </Link>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                {guestWeekendStops.map((stop) => (
                  <div key={stop.activity} className="rounded-xl bg-white px-4 py-3.5">
                    <p className="text-sm font-medium text-[#44403c]">{stop.activity}</p>
                    <p className="mt-0.5 text-base font-semibold text-[#1f1b17]">{stop.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      <FaqSection
        className="!bg-[#f8f3ea]"
        title="Stowe estate wedding planning questions"
        items={weddingGuideFaqs}
      />

      {/* Dark Split CTA */}
      <section className="grid bg-[#161412] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[360px] lg:min-h-[460px]">
          <ResponsivePhoto
            basePath="/gallery/enhanced/87"
            alt="Twilight view of Eden: The Lemelson Estate illuminated rear terrace and grounds in Stowe, Vermont"
            sizes="(min-width: 768px) 50vw, 100vw"
            width={2400}
            height={1600}
            className="h-full w-full object-cover md:absolute md:inset-0"
          />
        </div>

        <RevealBlock className="flex flex-col items-start justify-center gap-6 bg-[#161412] px-6 py-12 text-[#f8f3ea] sm:px-10 md:px-12 lg:py-20 lg:pl-16 lg:pr-[max(4rem,calc((100vw-72rem)/2+2.5rem))] xl:pl-20">
          <h2 className="text-3xl font-normal leading-[1.1] text-white md:text-4xl">
            Request the 2026 Wedding Brochure
          </h2>
          <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#e8dac0] md:text-base">
            Receive 2026 package details, three-level floor plans, and outdoor tent layout maps, or schedule a private tour of Eden in Stowe.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact/?occasion=wedding"
              className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-[#f8f3ea] px-8 py-3.5 text-[15px] font-semibold !text-[#1f1b17] transition duration-200 hover:bg-white active:scale-[0.98]"
            >
              Inquire for dates
            </Link>
            <Link
              href="/weddings/"
              className="whitespace-nowrap text-[15px] font-medium text-[#f8f3ea] underline underline-offset-4 transition hover:text-white"
            >
              Back to Eden Weddings →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
