/**
 * Live forecast for the estate from the U.S. National Weather Service.
 * Public-domain data: free for commercial use, no API key, CORS-enabled.
 * The browser calls it directly, so `connect-src` in public/_headers must allow api.weather.gov.
 */

// NWS grid square containing the estate's coordinates (see seo-schema.ts):
// https://api.weather.gov/points/44.4926,-72.7126
const GRID_URL = "https://api.weather.gov/gridpoints/BTV/105,60";

export const FORECAST_PAGE_URL =
  "https://forecast.weather.gov/MapClick.php?lat=44.4926&lon=-72.7126";

const TIME_ZONE = "America/New_York";
const HOUR = 3_600_000;
const MAX_DAYS = 7;

export type Sky =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "wind"
  | "rain"
  | "snow"
  | "mix"
  | "storm";

export interface ForecastDay {
  date: string;
  /** "Today", "Tonight", or a short weekday. */
  label: string;
  longLabel: string;
  dateLabel: string;
  sky: Sky;
  isNight: boolean;
  summary: string;
  high: number | null;
  low: number | null;
  /** Highest chance of rain or snow across the day and its night. */
  chance: number;
  /** Expected new snow, or null when the NWS has not forecast an amount yet. */
  snowInches: number | null;
  wind: string;
}

export interface StoweForecast {
  days: ForecastDay[];
  now: { temperature: number; feelsLike: number | null } | null;
  updated: string;
}

interface Period {
  startTime: string;
  endTime: string;
  isDaytime: boolean;
  temperature: number;
  probabilityOfPrecipitation?: { value: number | null };
  windSpeed: string | null;
  shortForecast: string;
  icon: string | null;
}

interface GridSeries {
  values: { validTime: string; value: number | null }[];
}

interface Grid {
  temperature?: GridSeries;
  apparentTemperature?: GridSeries;
  snowfallAmount?: GridSeries;
}

const dateKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** A forecast day runs 6am to 6am, so the small hours belong to the evening before. */
const forecastDate = (ms: number) => dateKeyFormat.format(ms - 6 * HOUR);

function parseInterval(validTime: string): [start: number, end: number] {
  const [start, duration = ""] = validTime.split("/");
  const [, days = "0", hours = "0"] = duration.match(/^P(?:(\d+)D)?(?:T(\d+)H)?/) ?? [];
  const from = Date.parse(start);
  return [from, from + (Number(days) * 24 + Number(hours)) * HOUR];
}

function valueAt(series: GridSeries | undefined, now: number): number | null {
  const match = series?.values.find(({ validTime }) => {
    const [start, end] = parseInterval(validTime);
    return start <= now && now < end;
  });
  return match?.value ?? null;
}

const toFahrenheit = (celsius: number) => Math.round((celsius * 9) / 5 + 32);

function skyFromIcon(icon: string | null): Sky {
  // e.g. .../icons/land/day/rain,30/snow,90?size=medium — use the likelier half.
  const codes = (icon?.split("?")[0].split(/\/(?:day|night)\//)[1] ?? "")
    .split("/")
    .map((part) => {
      const [code, chance = "0"] = part.split(",");
      return { code, chance: Number(chance) };
    })
    .sort((a, b) => b.chance - a.chance);
  const code = codes[0]?.code ?? "";

  if (/tsra|tornado|hurricane|tropical/.test(code)) return "storm";
  if (/sleet|fzra|rain_snow/.test(code)) return "mix";
  if (/snow|blizzard/.test(code)) return "snow";
  if (/rain/.test(code)) return "rain";
  if (/fog|haze|smoke|dust/.test(code)) return "fog";
  if (/wind/.test(code)) return "wind";
  if (/skc|few|hot|cold/.test(code)) return "clear";
  if (/sct/.test(code)) return "partly";
  return "cloudy";
}

const sentenceCase = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

const chanceOf = (period: Period) => period.probabilityOfPrecipitation?.value ?? 0;

function formatWind(speed: string | null): string {
  if (!speed || speed === "0 mph") return "Calm";
  return speed.startsWith("0 to ") ? speed.replace("0 to", "Up to") : speed.replace(" to ", "–");
}

function snowByDay(series: GridSeries | undefined, now: number): Map<string, number> {
  const totals = new Map<string, number>();
  for (const { validTime, value } of series?.values ?? []) {
    const [start, end] = parseInterval(validTime);
    if (end <= now || value === null) continue;
    const key = forecastDate((start + end) / 2);
    totals.set(key, (totals.get(key) ?? 0) + value / 25.4);
  }
  return totals;
}

function buildDays(periods: Period[], snow: Map<string, number>): ForecastDay[] {
  const byDate = new Map<string, Period[]>();
  for (const period of periods) {
    const date = period.isDaytime
      ? period.startTime.slice(0, 10)
      : forecastDate(Date.parse(period.startTime));
    byDate.set(date, [...(byDate.get(date) ?? []), period]);
  }

  return [...byDate].slice(0, MAX_DAYS).map(([date, group], index) => {
    const day = group.find((period) => period.isDaytime);
    const night = group.find((period) => !period.isDaytime);
    const lead = day ?? group[0];
    // A dry day before a wet night should say so, not just show a cloud beside "85%".
    const wetNight = day && night && chanceOf(day) < 30 && chanceOf(night) >= 50 ? night : null;
    // Noon UTC keeps the calendar date stable whatever the visitor's time zone.
    const calendarDate = new Date(`${date}T12:00:00Z`);
    const format = (options: Intl.DateTimeFormatOptions) =>
      calendarDate.toLocaleDateString("en-US", { timeZone: "UTC", ...options });
    const nearLabel = index === 0 ? (day ? "Today" : "Tonight") : null;

    return {
      date,
      label: nearLabel ?? format({ weekday: "short" }),
      longLabel: nearLabel ?? format({ weekday: "long" }),
      dateLabel: format({ month: "short", day: "numeric" }),
      sky: skyFromIcon((wetNight ?? lead).icon),
      isNight: !day,
      summary: wetNight
        ? `${sentenceCase(lead.shortForecast)}, ${wetNight.shortForecast.toLowerCase()} overnight`
        : sentenceCase(lead.shortForecast),
      high: day?.temperature ?? null,
      low: night?.temperature ?? null,
      chance: Math.max(...group.map(chanceOf)),
      snowInches: snow.get(date) ?? null,
      wind: formatWind(lead.windSpeed),
    };
  });
}

async function fetchProperties<T>(url: string, signal: AbortSignal): Promise<T> {
  // The NWS API occasionally returns a one-off 5xx, so try twice.
  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error(`Forecast request failed: ${response.status}`);
      return (await response.json()).properties as T;
    } catch (error) {
      if (signal.aborted || attempt === 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  }
}

export async function fetchStoweForecast(signal: AbortSignal): Promise<StoweForecast> {
  const [forecast, grid] = await Promise.all([
    fetchProperties<{ periods: Period[]; updateTime: string }>(`${GRID_URL}/forecast`, signal),
    // Adds the current hour and snow totals; the forecast still works without it.
    fetchProperties<Grid>(GRID_URL, signal).catch((): Grid => ({})),
  ]);

  const now = Date.now();
  const periods = forecast.periods.filter((period) => Date.parse(period.endTime) > now);
  if (periods.length === 0) throw new Error("Forecast is out of date");

  const temperature = valueAt(grid.temperature, now);
  const feelsLike = valueAt(grid.apparentTemperature, now);

  return {
    days: buildDays(periods, snowByDay(grid.snowfallAmount, now)),
    now:
      temperature === null
        ? null
        : {
            temperature: toFahrenheit(temperature),
            feelsLike: feelsLike === null ? null : toFahrenheit(feelsLike),
          },
    updated: new Date(forecast.updateTime).toLocaleString("en-US", {
      timeZone: TIME_ZONE,
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}
