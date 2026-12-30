/**
 * Date and price logic for the estimate calendar. Dates are YYYY-MM-DD strings
 * handled in UTC, so a visitor's time zone can never shift a night.
 */
import {
  FEES,
  MIN_NIGHTS,
  RATE_PERIODS,
  STAY_DISCOUNTS,
  type NightRange,
} from "../data/rates";

const DAY_MS = 86_400_000;

export const FIRST_NIGHT = RATE_PERIODS[0].from;
export const LAST_NIGHT = RATE_PERIODS[RATE_PERIODS.length - 1].to;

function toTime(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  return new Date(toTime(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function addMonths(month: string, count: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + count, 1)).toISOString().slice(0, 7);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((toTime(checkOut) - toTime(checkIn)) / DAY_MS);
}

/** Today at the estate, not at the visitor. */
export function estateToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Building a formatter is slow and the calendar formats every day it shows, so keep one per style.
const dateFormats = new Map<string, Intl.DateTimeFormat>();

export function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  const key = JSON.stringify(options);
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
    dateFormats.set(key, format);
  }
  return format.format(toTime(iso));
}

export function formatMoney(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function rateFor(night: string): number | null {
  const period = RATE_PERIODS.find((p) => night >= p.from && night <= p.to);
  return period ? period.rate : null;
}

export function isBooked(night: string, booked: NightRange[]): boolean {
  return booked.some((range) => night >= range.from && night <= range.to);
}

/** A night someone can still sleep here. */
export function isOpenNight(night: string, today: string, booked: NightRange[]): boolean {
  return night >= today && rateFor(night) !== null && !isBooked(night, booked);
}

/**
 * Latest check-out for a check-in: the first taken night after it (leaving that
 * morning is fine), or the morning after the last priced night.
 */
export function latestCheckOut(checkIn: string, booked: NightRange[]): string {
  let day = checkIn;
  while (rateFor(day) !== null && !isBooked(day, booked)) day = addDays(day, 1);
  return day;
}

export function isValidStay(
  checkIn: string,
  checkOut: string,
  today: string,
  booked: NightRange[],
): boolean {
  return (
    isOpenNight(checkIn, today, booked) &&
    nightsBetween(checkIn, checkOut) >= MIN_NIGHTS &&
    checkOut <= latestCheckOut(checkIn, booked)
  );
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  nights: number;
  lines: QuoteLine[];
  total: number;
}

export function quoteStay(
  checkIn: string,
  checkOut: string,
  guests: number,
  hasPet: boolean,
): Quote | null {
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return null;

  const nightsAtRate = new Map<number, number>();
  for (let i = 0; i < nights; i++) {
    const rate = rateFor(addDays(checkIn, i));
    if (rate === null) return null;
    nightsAtRate.set(rate, (nightsAtRate.get(rate) ?? 0) + 1);
  }

  const lines: QuoteLine[] = [];
  let nightly = 0;
  for (const [rate, count] of nightsAtRate) {
    lines.push({
      label: `${formatMoney(rate)} × ${count} ${count === 1 ? "night" : "nights"}`,
      amount: rate * count,
    });
    nightly += rate * count;
  }

  const discount = STAY_DISCOUNTS.find((d) => nights >= d.minNights);
  if (discount) {
    lines.push({
      label: `${discount.label} (${discount.percent}%)`,
      amount: -Math.round((nightly * discount.percent) / 100),
    });
  }

  const extraGuests = Math.max(0, guests - FEES.guestsIncluded);
  if (extraGuests > 0) {
    lines.push({
      label: `${extraGuests} extra ${extraGuests === 1 ? "guest" : "guests"} × ${nights} ${nights === 1 ? "night" : "nights"}`,
      amount: extraGuests * FEES.extraGuestPerNight * nights,
    });
  }

  lines.push({ label: "Cleaning fee", amount: FEES.cleaningPerStay });
  if (hasPet) lines.push({ label: "Pet fee", amount: FEES.petPerStay });

  return { nights, lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}
