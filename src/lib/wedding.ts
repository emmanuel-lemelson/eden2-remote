/** Date and price rules for wedding packages. Prices live in src/data/wedding-packages.ts. */
import { FEES, type NightRange } from "../data/rates";
import {
  WEDDING_EVENT_FEE,
  WEDDING_OFF_PEAK,
  WEDDING_PACKAGES,
  type WeddingChoice,
  type WeddingPackage,
} from "../data/wedding-packages";
import { addDays, formatMoney, isOpenNight, isValidStay, type Quote } from "./booking";

export function weddingPackage(choice: WeddingChoice, staysOver: boolean): WeddingPackage {
  return WEDDING_PACKAGES[choice === "rehearsal" && staysOver ? "rehearsalOvernight" : choice];
}

function isOffPeak(day: string): boolean {
  const monthDay = day.slice(5);
  return WEDDING_OFF_PEAK.some((range) => monthDay >= range.from && monthDay <= range.to);
}

/** The season of the first day sets the price. */
export function weddingPrice(pack: WeddingPackage, day: string): number {
  return isOffPeak(day) ? pack.offPeak : pack.peak;
}

export function weddingMoney(pack: WeddingPackage, amount: number, sentenceStart = false): string {
  return pack.startingAt ? `${sentenceStart ? "From" : "from"} ${formatMoney(amount)}` : formatMoney(amount);
}

/** Sunday as 0. */
function weekdayOf(day: string): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}

/** Whether the whole package fits when it begins on this day. */
export function canStartWedding(
  pack: WeddingPackage,
  day: string,
  today: string,
  booked: NightRange[],
): boolean {
  if (pack.startDays && !pack.startDays.includes(weekdayOf(day))) return false;
  return pack.nights === 0
    ? isOpenNight(day, today, booked)
    : isValidStay(day, addDays(day, pack.nights), today, booked);
}

/**
 * The first day of the stay that choosing this day selects, or "" for none.
 * Any day of a wedding weekend selects that weekend, and a day between two selects the next one.
 */
export function weddingStart(pack: WeddingPackage, day: string, today: string, booked: NightRange[]): string {
  let start = day;
  if (pack.startDays && pack.nights) {
    if (day < today) return "";
    const back = (weekdayOf(day) - pack.startDays[0] + 7) % 7;
    start = addDays(day, back <= pack.nights ? -back : 7 - back);
  }
  return canStartWedding(pack, start, today, booked) ? start : "";
}

/** The largest number typed, so "80 to 120" counts as 120. */
export function guestCount(text: string): number {
  return Math.max(0, ...(text.replace(/,/g, "").match(/\d+/g) ?? []).map(Number));
}

/** Event guests above the number the price includes. */
export function extraGuests(pack: WeddingPackage, eventGuests: number): number {
  return Math.max(0, eventGuests - pack.maxGuests);
}

/** What the estimate adds to the package price, for a price shown on its own. */
export function weddingPlus(pack: WeddingPackage, eventGuests: number): string {
  const added = [
    ...(pack.eventFee ? ["event fee"] : []),
    ...(pack.extraGuestFee && extraGuests(pack, eventGuests) ? ["additional guests"] : []),
  ];
  return added.length ? ` plus ${added.join(" and ")}` : "";
}

export function quoteWedding(pack: WeddingPackage, day: string, hasPet: boolean, eventGuests: number): Quote {
  const lines = [
    { label: `${pack.label}, ${isOffPeak(day) ? "off-peak" : "peak season"}`, amount: weddingPrice(pack, day) },
  ];
  const extra = extraGuests(pack, eventGuests);
  if (pack.extraGuestFee && extra) {
    lines.push({
      label: `${extra} additional ${extra === 1 ? "guest" : "guests"} at ${formatMoney(pack.extraGuestFee)}`,
      amount: extra * pack.extraGuestFee,
    });
  }
  if (pack.eventFee) lines.push({ label: "Administration and event fee", amount: WEDDING_EVENT_FEE });
  if (hasPet) lines.push({ label: "Pet fee", amount: FEES.petPerStay });
  return { nights: pack.nights, lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}
