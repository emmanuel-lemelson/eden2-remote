import Link from "next/link";

interface Platform {
  name: string;
  href: string;
  logo: string;
  alt: string;
  bgColor: string;
  hoverBgColor?: string;
  borderColor?: string;
  hoverBorderColor?: string;
  logoWidth: number;
  logoHeight: number;
  logoClassName?: string;
}

const platforms: Platform[] = [
  {
    name: "Airbnb",
    href: "https://www.airbnb.com/rooms/42793723?guests=1&adults=1&s=67&unique_share_id=ba8163d3-af1e-4825-ba7d-15abbe902ec4",
    logo: "/Airbnb_Logo_0.svg",
    alt: "Airbnb",
    bgColor: "bg-[#FF385C]",
    hoverBgColor: "hover:bg-[#FF4C6E]",
    logoWidth: 60,
    logoHeight: 20,
    logoClassName: "h-5 w-auto max-w-full object-contain sm:h-6",
  },
  {
    name: "Vrbo",
    href: "https://www.vrbo.com/1958794?referrerId=HOT.HIS.Share.Landed.Copy_Link",
    logo: "/Vrbo_idJM8XKT4-_1.svg",
    alt: "Vrbo",
    bgColor: "bg-white",
    hoverBgColor: "hover:bg-stone-100",
    logoWidth: 60,
    logoHeight: 20,
    logoClassName: "h-5 w-auto max-w-full object-contain sm:h-6",
  },
  {
    name: "Expedia",
    href: "https://www.expedia.com/Stowe-Hotels-Private-Luxury-Estate.h51018966.Hotel-Information?referrerId=HOT.HIS.Share.Landed.Copy_Link",
    logo: "/Expedia_Logo_1.png",
    alt: "Expedia",
    bgColor: "bg-[#141D38]",
    hoverBgColor: "hover:bg-[#1D2A52]",
    logoWidth: 112,
    logoHeight: 25,
    logoClassName: "h-[18px] w-auto max-w-full object-contain sm:h-[22px]",
  },
  {
    name: "The Knot",
    href: "https://www.theknot.com/marketplace/edenthe-lemelson-estate-stowe-vt-2087322",
    logo: "/the-knot-wordmark.svg",
    alt: "The Knot",
    bgColor: "bg-[#FF44CB]",
    logoWidth: 124,
    logoHeight: 29,
    logoClassName: "h-4 w-auto max-w-full object-contain sm:h-5",
  },
  {
    name: "Zola",
    href: "https://www.zola.com/wedding-vendors/wedding-venues/eden-the-lemelson-estate",
    logo: "/id56oBQafI_1758992156050.png",
    alt: "Zola",
    bgColor: "bg-white",
    borderColor: "border-white",
    hoverBorderColor: "hover:border-white/80",
    logoWidth: 88,
    logoHeight: 24,
    logoClassName: "h-5 w-auto max-w-full object-contain sm:h-6",
  },
  {
    name: "WeddingWire",
    href: "https://www.weddingwire.com/biz/eden-the-lemelson-estate/393d590ddd940149.html",
    logo: "/WeddingWire_idGDCwR69F_1.svg",
    alt: "WeddingWire",
    bgColor: "bg-white",
    borderColor: "border-white",
    hoverBgColor: "hover:bg-[#F3FBFB]",
    logoWidth: 112,
    logoHeight: 28,
    logoClassName: "h-5 w-auto max-w-full object-contain sm:h-6",
  },
];

interface WhereToFindUsProps {
  title?: string;
  className?: string;
  containerClassName?: string;
}

export function WhereToFindUs({ 
  title = "Where to Find Us",
  className = "",
  containerClassName = ""
   }: WhereToFindUsProps) {
  return (
    <div
      data-analytics-context="where_to_find_us"
      className={`flex flex-col items-center gap-6 text-center text-stone-900 md:gap-8 ${className}`}
    >
      <h2 className="![font-family:var(--font-body)] text-sm font-semibold uppercase tracking-[0.16em] text-stone-700 text-balance sm:text-base">
        {title}
      </h2>
      <ul
        role="list"
        className={`grid w-full max-w-4xl list-none grid-cols-3 justify-items-center gap-3 sm:gap-5 lg:grid-cols-6 ${containerClassName}`}
      >
        {platforms.map((platform) => (
          <li key={platform.name} className="flex w-full justify-center">
            <Link
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-full max-w-[120px] h-10 sm:h-12 items-center justify-center overflow-hidden rounded-full shadow-lg shadow-black/10 transition-colors transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#8f7845] sm:max-w-none px-3 sm:px-5 lg:px-4 ${platform.bgColor} ${platform.hoverBgColor || ""} ${platform.borderColor ? `border ${platform.borderColor}` : ""} ${platform.hoverBorderColor || ""}`}
              aria-label={`View Eden on ${platform.name}`}
            >
              <img
                src={platform.logo.endsWith(".svg") ? `${platform.logo}?v=2` : platform.logo}
                alt={platform.alt}
                className={platform.logoClassName}
                loading="lazy"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
