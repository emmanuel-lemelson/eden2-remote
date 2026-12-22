import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GalleryChapters } from "@/components/GalleryChapters";
import { galleryChapters } from "@/data/gallery-chapters";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Photo Gallery | Eden 8-Bedroom Estate, Stowe VT",
  description:
    "Photos of Eden, an 8-bedroom Stowe, Vermont estate: heated pool, cedar sauna, clay tennis court and Green Mountain views.",
  alternates: {
    canonical: "https://lemelsonestate.com/gallery/",
  },
  openGraph: {
    title: "Photo Gallery | Eden 8-Bedroom Estate, Stowe VT",
    description:
      "Curated images of Eden’s grounds, interiors, bedrooms, and spa amenities across all seasons in Stowe, Vermont.",
    url: "https://lemelsonestate.com/gallery/",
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

export default function GalleryPage() {
  return (
    <div className="bg-[#fdfbf7]">
      <section className="lux-container pb-5 pt-6 md:pb-7 md:pt-8">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Gallery", href: "/gallery/" },
          ]}
        />
        <div className="mt-1">
          <h1 className="text-[clamp(2.5rem,4.6vw,4rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#1f1b17]">
            Scenes from Eden
          </h1>
          <p className="mt-3 text-base leading-[1.6] text-[#575049] text-pretty md:text-lg">
            A private mountain estate in Stowe, Vermont.
          </p>
        </div>
      </section>

      <GalleryChapters chapters={galleryChapters} />

      <section className="lux-container py-24 text-center md:py-32">
        <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#1f1b17]">
          Make Eden yours
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-[1.6] text-[#575049] text-pretty">
          Our team will be glad to arrange your stay, celebration or retreat.
        </p>
        <Link
          href="/contact"
          prefetch={true}
          className="mt-8 inline-flex items-center rounded-full bg-[#111111] px-8 py-3.5 text-[15px] font-semibold !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98]"
        >
          Connect with the Team
        </Link>
      </section>
    </div>
  );
}
