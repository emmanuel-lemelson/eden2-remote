"use client";

import { useEffect, useRef, useState } from "react";
import { WeatherIcon } from "@/components/WeatherIcon";
import { FORECAST_PAGE_URL, fetchStoweForecast, type ForecastDay, type StoweForecast } from "@/lib/stowe-weather";

function formatSnow(inches: number | null): string | null {
  if (inches === null || inches < 0.1) return null;
  return inches < 1 ? "Under 1 in" : `${Math.round(inches)} in`;
}

const degrees = (value: number | null) => (value === null ? "" : `${value}°`);

function describeDay(day: ForecastDay): string {
  const snow = formatSnow(day.snowInches);
  return [
    `${day.longLabel}, ${day.dateLabel}`,
    day.summary,
    day.high === null ? null : `high ${day.high}°`,
    day.low === null ? null : `low ${day.low}°`,
    `${day.chance}% chance of rain or snow`,
    snow ? `${snow} of new snow` : null,
  ]
    .filter(Boolean)
    .join(", ");
}

/** The live seven-day forecast, as one slim card. */
export function StoweWeather() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [forecast, setForecast] = useState<StoweForecast | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const controller = new AbortController();

    // Wait until the card is close, so it costs nothing to visitors who never reach it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        fetchStoweForecast(controller.signal)
          .then(setForecast)
          .catch(() => {
            if (!controller.signal.aborted) setFailed(true);
          });
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(card);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  const today = forecast?.days[0];

  return (
    <section data-analytics-context="stowe_weather" className="bg-white py-8 md:py-10">
      <div className="lux-container">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-2xl font-normal tracking-[-0.01em] text-[#1f1b17]">Weather in Stowe</h2>
          <p className="text-sm text-stone-700">
            Live from the{" "}
            <a
              href={FORECAST_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="!underline decoration-[#8f7845] underline-offset-4 hover:text-stone-900"
            >
              National Weather Service
            </a>
          </p>
        </div>

        <div
          ref={cardRef}
          className="flex min-h-[10.5rem] flex-col rounded-3xl bg-[#faf6ef] p-2 lg:min-h-[8rem] lg:flex-row lg:items-center"
        >
          {today && forecast ? (
            <>
              <div className="flex shrink-0 items-center gap-3 px-3 py-2 lg:w-60">
                <p className="font-serif text-5xl leading-none tracking-[-0.03em] lining-nums text-stone-900">
                  {degrees(forecast.now?.temperature ?? today.high ?? today.low)}
                </p>
                <p className="text-sm leading-snug text-stone-700">
                  <span className="block font-semibold text-stone-900">{forecast.now ? "Right now" : today.longLabel}</span>
                  {today.summary}
                </p>
              </div>
              <ul
                role="list"
                className="grid min-w-0 flex-1 auto-cols-[5.75rem] grid-flow-col gap-1 overflow-x-auto [scrollbar-width:none] md:auto-cols-fr"
              >
                {forecast.days.map((day) => (
                  <Day key={day.date} day={day} />
                ))}
              </ul>
            </>
          ) : (
            <p className="m-auto px-4 text-center text-base text-stone-700" aria-live="polite">
              {failed
                ? "The live forecast isn’t available right now. The link above has the latest."
                : "Checking the sky over Eden…"}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Day({ day }: { day: ForecastDay }) {
  // On a mostly rainy day, a trace of snow would be misleading.
  const snow = day.sky === "snow" || day.sky === "mix" ? formatSnow(day.snowInches) : null;
  return (
    <li className="rounded-2xl bg-white px-3 py-2.5 text-stone-900">
      <span className="sr-only">{describeDay(day)}</span>
      <div aria-hidden="true">
        <div className="flex items-center justify-between gap-1">
          <span className="text-sm font-semibold">{day.label}</span>
          <WeatherIcon sky={day.sky} isNight={day.isNight} className="h-6 w-6 shrink-0" />
        </div>
        <p className="mt-1 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-lg font-semibold leading-tight">{degrees(day.high ?? day.low)}</span>
          {day.high === null ? null : <span className="text-sm text-stone-600">{degrees(day.low)}</span>}
        </p>
        <p className={`mt-0.5 whitespace-nowrap text-xs tabular-nums ${snow ? "font-semibold text-[#75602f]" : "text-stone-600"}`}>
          {snow ? (
            `${snow.replace("Under ", "<")} snow`
          ) : (
            <span className="inline-flex items-center gap-1">
              <svg viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3 w-[9px] text-[#8f7845]">
                <path d="M6 1.5C8 4.5 10.5 7 10.5 10a4.5 4.5 0 0 1-9 0C1.5 7 4 4.5 6 1.5z" />
              </svg>
              {day.chance}%
            </span>
          )}
        </p>
      </div>
    </li>
  );
}
