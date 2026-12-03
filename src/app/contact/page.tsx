import { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { WhereToFindUs } from "@/components/WhereToFindUs";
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

      {/* Editorial Header */}
      <section className="pt-6 pb-4 md:pt-9 md:pb-5">
        <div className="lux-container max-w-4xl">
          <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1f1b17]">
            Plan Your Stay
          </h1>
          <p className="mt-2.5 max-w-xl text-[15px] leading-[1.6] text-[#44403c] text-pretty">
            Book directly with our estate team to skip third-party platform fees. Submit your desired dates and guest details below to check availability at Eden, or reach us directly via email at{" "}
            <a
              href="mailto:admin@lemelsoncapital.com"
              className="font-medium text-[#1f1b17] underline decoration-[#d2c4a3] underline-offset-4 transition hover:text-[#6f5a2e]"
            >
              admin@lemelsoncapital.com
            </a>
          </p>
        </div>
      </section>

      {/* Main Inquiry Form */}
      <section className="pb-10 md:pb-12">
        <div className="lux-container max-w-4xl">
          <InquiryForm endpoint="https://formspree.io/f/mlgvzjrj" />
        </div>
      </section>

      {/* Alternative Platforms */}
      <section className="bg-[#f8f3ea] py-14 md:py-16">
        <div className="lux-container max-w-4xl">
          <WhereToFindUs title="Alternative Booking Platforms" />
        </div>
      </section>
    </div>
  );
}
