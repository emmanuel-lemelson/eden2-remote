import type { Sky } from "@/lib/stowe-weather";

const CLOUD = "M7 17.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.1 3.5 3.5 0 0 1-.2 6.9H7z";
const HIGH_CLOUD = "M7 14.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.1 3.5 3.5 0 0 1-.2 6.9H7z";
const MOON = "M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z";
const flake = (x: number, y: number) =>
  `M${x} ${y - 2}v4M${x - 1.73} ${y - 1}l3.46 2M${x + 1.73} ${y - 1}l-3.46 2`;

/** Line icons drawn to match the site's existing 1.5-weight strokes; gold marks sun, rain and snow. */
const SHAPES: Record<Sky, { base?: string; accent?: string }> = {
  clear: {
    accent:
      "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  },
  partly: {
    base: "M9 19.5a3.5 3.5 0 0 1-.3-7 4.8 4.8 0 0 1 9.2 1 3 3 0 0 1-.1 6H9z",
    accent: "M5.6 12.2a4 4 0 1 1 6.6-4.3M8.5 2v1.5M2.5 8.5H4M4.3 4.3l1 1M12.7 4.3l-1 1",
  },
  cloudy: { base: CLOUD },
  fog: { base: HIGH_CLOUD, accent: "M5 18h14M8 21h8" },
  wind: {
    base: "M3 9h11a2.75 2.75 0 1 0-2.6-3.6M3 13h15.5a2.5 2.5 0 1 1-2.4 3.2",
    accent: "M3 17h8.5a2 2 0 1 1-1.9 2.6",
  },
  rain: { base: HIGH_CLOUD, accent: "M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3" },
  snow: { base: HIGH_CLOUD, accent: flake(8.5, 19.5) + flake(15.5, 19.5) },
  mix: { base: HIGH_CLOUD, accent: `M8.5 17.5l-1 3${flake(15, 19.5)}` },
  storm: { base: HIGH_CLOUD, accent: "M12.8 12.5l-2.8 4.2h3.6L11 21.5" },
};

interface WeatherIconProps {
  sky: Sky;
  isNight?: boolean;
  className?: string;
}

export function WeatherIcon({ sky, isNight = false, className }: WeatherIconProps) {
  const { base, accent } = sky === "clear" && isNight ? { base: undefined, accent: MOON } : SHAPES[sky];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {base ? <path d={base} /> : null}
      {accent ? <path d={accent} className="stroke-[#a5823f]" strokeWidth={sky === "snow" || sky === "mix" ? 1.1 : undefined} /> : null}
    </svg>
  );
}
