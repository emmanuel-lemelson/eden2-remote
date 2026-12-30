"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { NightRange } from "@/data/rates";
import {
  FIRST_NIGHT,
  LAST_NIGHT,
  addDays,
  addMonths,
  formatDate,
  formatMoney,
  isBooked,
  isOpenNight,
  latestCheckOut,
  nightsBetween,
  rateFor,
} from "@/lib/booking";
import { canStartWedding, weddingMoney, weddingStart, weddingTotal } from "@/lib/wedding";
import { WEDDING_OFF_PEAK_DATES, type WeddingPackage } from "@/data/wedding-packages";

interface StayCalendarProps {
  today: string;
  booked: NightRange[];
  checkIn: string;
  checkOut: string;
  onSelect: (checkIn: string, checkOut: string) => void;
  /** With a wedding package, one choice of start date sets the whole stay. */
  pack?: WeddingPackage | null;
  /** All the wedding's guests, 0 when not given. */
  eventGuests?: number;
  /** What to say when an open day falls outside the days the package runs. */
  offDayHelp?: (day: string) => React.ReactNode;
  /** Buttons shown beside the status line under the calendar. */
  actions?: React.ReactNode;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LAST_MONTH = LAST_NIGHT.slice(0, 7);
// Two months sit side by side wherever each day still gets a 40px target.
const TWO_MONTHS = "(min-width: 740px)";

function useTwoMonths(): boolean {
  const [two, setTwo] = useState(() => window.matchMedia(TWO_MONTHS).matches);
  useEffect(() => {
    const query = window.matchMedia(TWO_MONTHS);
    const update = () => setTwo(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return two;
}

function firstOpenMonth(today: string, canStart: (day: string) => boolean): string {
  const first = today > FIRST_NIGHT ? today : FIRST_NIGHT;
  let day = first;
  while (day < LAST_NIGHT && !canStart(day)) day = addDays(day, 1);
  return (canStart(day) ? day : first).slice(0, 7);
}

function monthDays(month: string): { blanks: number; days: string[] } {
  const first = `${month}-01`;
  const days: string[] = [];
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) days.push(day);
  return { blanks: new Date(`${first}T00:00:00Z`).getUTCDay(), days };
}

/** "$3,950 to $4,950 a night", or the package price, for the start dates still open in a month. */
function monthRates(
  month: string,
  canStart: (day: string) => boolean,
  pack: WeddingPackage | null,
  eventGuests: number,
): string {
  const rates = monthDays(month)
    .days.filter(canStart)
    .map((day) => (pack ? weddingTotal(pack, day, eventGuests) : rateFor(day)!));
  if (rates.length === 0) return pack ? "No dates open" : "Fully booked";
  const low = Math.min(...rates);
  const high = Math.max(...rates);
  if (pack) return low === high ? weddingMoney(pack, low, true) : `${weddingMoney(pack, low, true)} to ${formatMoney(high)}`;
  return low === high ? `${formatMoney(low)} a night` : `${formatMoney(low)} to ${formatMoney(high)} a night`;
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={direction === "left" ? "M10 4L6 8l4 4" : "M6 4l4 4-4 4"} />
    </svg>
  );
}

export function StayCalendar({ today, booked, checkIn, checkOut, onSelect, pack = null, eventGuests = 0, offDayHelp, actions }: StayCalendarProps) {
  const canStart = (day: string) =>
    pack ? canStartWedding(pack, day, today, booked) : isOpenNight(day, today, booked);
  const firstMonth = today.slice(0, 7);
  // The start of the stay that a day selects. For a wedding weekend, any of its days will do.
  const startFor = (day: string) => (pack ? weddingStart(pack, day, today, booked) : canStart(day) ? day : "");
  const [startMonth, setStartMonth] = useState(() => (checkIn ? checkIn.slice(0, 7) : firstOpenMonth(today, canStart)));
  const setMonth = (value: string) => {
    setStartMonth(value);
    setOffDay("");
  };
  const shown = useTwoMonths() ? 2 : 1;
  const [hovered, setHovered] = useState("");
  const [focused, setFocused] = useState("");
  const [offDay, setOffDay] = useState("");
  const helpRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const picking = !pack && Boolean(checkIn && !checkOut);
  const limit = picking ? latestCheckOut(checkIn, booked) : "";

  const months: string[] = [];
  for (let m = firstMonth; m <= LAST_MONTH; m = addMonths(m, 1)) months.push(m);
  // Never leave the second month hanging past the last priced one.
  const lastStart = addMonths(LAST_MONTH, 1 - shown);
  const month = startMonth > lastStart ? lastStart : startMonth;
  const canGoBack = month > firstMonth;
  const canGoForward = month < lastStart;

  const canCheckOut = (day: string) => picking && day > checkIn && day <= limit;
  const canChoose = (day: string) => canCheckOut(day) || startFor(day) !== "";
  const isOffDay = (day: string) => Boolean(pack && offDayHelp) && !canChoose(day) && isOpenNight(day, today, booked);

  // The one day in the grid that Tab lands on.
  const shownMonths = Array.from({ length: shown }, (_, i) => addMonths(month, i));
  const visible = shownMonths.flatMap((value) => monthDays(value).days);
  const tabStop = visible.includes(focused)
    ? focused
    : visible.includes(checkIn)
      ? checkIn
      : visible.find(canChoose) ?? visible[0];

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focused}"]`)?.focus();
  }, [focused, month]);

  // Bring the explanation into view on a small phone.
  useEffect(() => {
    if (offDay) helpRef.current?.scrollIntoView({ block: "nearest" });
  }, [offDay]);

  const choose = (day: string, byKeyboard: boolean) => {
    setOffDay(isOffDay(day) ? day : "");
    if (canCheckOut(day)) return onSelect(checkIn, day);
    const first = startFor(day);
    if (!first) return;
    if (pack) return onSelect(first, pack.nights ? addDays(first, pack.nights) : "");
    onSelect(day, "");

    // Arriving on the last day shown: bring the departures into view.
    const next = addDays(day, 1);
    if (canGoForward && next.slice(0, 7) > addMonths(month, shown - 1)) {
      setMonth(addMonths(month, 1));
      if (byKeyboard && shown === 1) {
        moveFocus.current = true;
        setFocused(next);
      }
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, day: string) => {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    };
    let target = "";
    if (event.key in steps) target = addDays(day, steps[event.key]);
    else if (event.key === "PageUp") target = `${addMonths(day.slice(0, 7), -1)}-01`;
    else if (event.key === "PageDown") target = `${addMonths(day.slice(0, 7), 1)}-01`;
    else return;

    event.preventDefault();
    const targetMonth = target.slice(0, 7);
    if (targetMonth < firstMonth || targetMonth > LAST_MONTH) return;

    // Keep the target on screen.
    if (targetMonth < month) setMonth(targetMonth);
    else if (targetMonth > addMonths(month, shown - 1)) setMonth(addMonths(targetMonth, 1 - shown));
    moveFocus.current = true;
    setFocused(target);
  };

  // Before a departure is chosen, the band follows the pointer or the keyboard.
  // With a package, it shows the whole stay that the date being pointed at selects.
  const preview = [hovered, focused].find((day) => day && (pack ? startFor(day) : canCheckOut(day))) ?? "";
  const start = (pack && preview && startFor(preview)) || checkIn;
  const end = pack ? (start && pack.nights ? addDays(start, pack.nights) : "") : checkOut || preview;

  const shortDay = (day: string) => formatDate(day, { month: "short", day: "numeric" });

  const renderDay = (day: string) => {
    const rate = rateFor(day);
    const isStart = day === start && start !== "";
    const isEnd = day === end && end !== "";
    const inRange = start !== "" && end !== "" && day > start && day < end;
    const taken = day >= today && isBooked(day, booked);
    const selectable = canChoose(day);
    const checkOutOnly = canCheckOut(day) && !isOpenNight(day, today, booked);
    const past = day < today || rate === null;

    const state = day === checkIn
      ? ", selected check-in"
      : day === checkOut
        ? ", selected check-out"
        : checkOutOnly
          ? ", check-out only"
          : taken
            ? ", booked"
            : past
              ? ", unavailable"
              : !pack
                ? `, ${formatMoney(rate!)} per night`
                : selectable
                  ? `${pack.startDays && pack.nights ? `, selects ${shortDay(startFor(day))} to ${shortDay(addDays(startFor(day), pack.nights))}` : ""}, ${weddingMoney(pack, weddingTotal(pack, startFor(day), eventGuests))}`
                  : ", not available for this celebration";

    // The stay reads as one soft band running between two solid dates.
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    const rowStart = weekday === 0 || day.endsWith("-01");
    const rowEnd = weekday === 6 || addDays(day, 1).endsWith("-01");
    const inBand = inRange || (isStart && end !== "" && !rowEnd) || (isEnd && !rowStart);
    const band = [
      isStart ? "left-1/2" : "left-0",
      isEnd ? "right-1/2" : "right-0",
      !isStart && rowStart ? "rounded-l-full" : "",
      !isEnd && rowEnd ? "rounded-r-full" : "",
    ].join(" ");

    let tone = "border-transparent text-[#1f1b17] group-hover:border-[#1f1b17]";
    if ((isStart && start === checkIn) || (day === checkOut && end === checkOut)) tone = "border-[#1f1b17] bg-[#1f1b17] font-medium text-white";
    else if (isStart || isEnd) tone = "border-[#1f1b17] bg-white text-[#1f1b17]";
    else if (inRange && selectable) tone = "border-transparent text-[#1f1b17] group-hover:border-[#1f1b17]";
    else if (inRange) tone = "border-transparent text-[#1f1b17]";
    else if (taken && !selectable) tone = "border-transparent text-[#968c7f] line-through decoration-[#d2c8b9] decoration-1";
    else if (isOffDay(day)) tone = day === offDay ? "border-[#8f7845] text-[#1f1b17]" : "border-transparent text-[#7d7365]";
    else if (!selectable) tone = "border-transparent text-[#c4baab]";

    return (
      <button
        key={day}
        type="button"
        data-day={day}
        tabIndex={day === tabStop ? 0 : -1}
        aria-disabled={!selectable}
        aria-pressed={day === checkIn || day === checkOut}
        aria-label={`${formatDate(day, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${state}`}
        onClick={(event) => {
          setFocused(day);
          choose(day, event.detail === 0);
        }}
        onKeyDown={(event) => onKeyDown(event, day)}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(day)}
        className={`group relative flex h-11 min-w-0 touch-manipulation select-none items-center justify-center text-base leading-none tabular-nums outline-none [-webkit-tap-highlight-color:transparent] ${selectable || isOffDay(day) ? "cursor-pointer" : "cursor-default"}`}
      >
        {inBand && <span aria-hidden="true" className={`absolute inset-y-0.5 bg-[#f3ead9] ${band}`} />}
        <span
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 group-focus-visible:outline-2 group-focus-visible:outline-offset-1 group-focus-visible:outline-[#8f7845] motion-reduce:transition-none ${isStart || isEnd ? "forced-colors:border-[Highlight]" : ""} ${tone}`}
        >
          {Number(day.slice(8))}
        </span>
      </button>
    );
  };

  const monthTitle = (value: string) => formatDate(`${value}-01`, { month: "long", year: "numeric" });

  const renderMonth = (value: string, position: number) => {
    const { blanks, days } = monthDays(value);
    return (
      <div key={position} role="group" aria-label={monthTitle(value)} className="min-w-0">
        <div className="flex h-11 items-center justify-center">
          {/* The title is the month menu: a native select laid over it. */}
          <label className="group relative flex h-11 cursor-pointer items-center gap-2 rounded-full px-3">
            <span className="sr-only">Jump to month</span>
            <select
              value={value}
              onChange={(event) => {
                const next = addMonths(event.target.value, -position);
                setMonth(next < firstMonth ? firstMonth : next);
              }}
              className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
            >
              {months.map((option) => (
                <option key={option} value={option}>
                  {monthTitle(option)}
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none whitespace-nowrap rounded-sm text-xl leading-none text-[#1f1b17] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[6px] peer-focus-visible:outline-[#8f7845]"
              style={{ fontFamily: "var(--font-heading)", fontVariantNumeric: "lining-nums" }}
            >
              {monthTitle(value)}
            </span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="pointer-events-none h-3.5 w-3.5 text-[#8f7845] transition-transform group-hover:translate-y-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6l4 4 4-4" />
            </svg>
          </label>
        </div>
        <p className="text-center text-sm leading-5 text-[#57534e]">{monthRates(value, canStart, pack, eventGuests)}</p>
        <div aria-hidden="true" className="mt-3 grid grid-cols-7 pb-1.5 text-center text-xs text-[#78716c]">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map(renderDay)}
        </div>
      </div>
    );
  };

  const arrowClass =
    "absolute top-0 z-10 flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[#1f1b17] transition-colors hover:bg-[#f3ead9] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8f7845] disabled:cursor-default disabled:bg-transparent disabled:opacity-25";

  const prompt = picking
    ? `Arriving ${shortDay(checkIn)}. Choose your departure.`
    : `${pack?.prompt ?? "Choose your arrival."} We will confirm availability.`;

  // The nights so far, or the exact rate of the date being pointed at.
  let detail = "";
  if (pack && preview) {
    const dates = pack.nights ? `${shortDay(start)} to ${shortDay(end)}` : shortDay(start);
    detail = `${dates}: ${weddingMoney(pack, weddingTotal(pack, start, eventGuests))}`;
  } else if (picking && preview) {
    const nights = nightsBetween(checkIn, preview);
    detail = `${shortDay(checkIn)} to ${shortDay(preview)}, ${nights} ${nights === 1 ? "night" : "nights"}`;
  } else if (!pack && !picking) {
    const pointed = [hovered, focused].find((day) => day && isOpenNight(day, today, booked));
    if (pointed) detail = `${shortDay(pointed)}: ${formatMoney(rateFor(pointed)!)} a night`;
  }

  return (
    <div className="mx-auto max-w-[26rem] min-[740px]:max-w-none">
      {pack && (
        <div className="mb-3 text-balance px-3 text-center leading-relaxed">
          {pack.dateRule && <p className="text-[15px] text-[#1f1b17]">{pack.dateRule}</p>}
          <p className="text-sm text-[#57534e]">
            Off-peak dates:{" "}
            {WEDDING_OFF_PEAK_DATES.map((range, index) => (
              <Fragment key={range}>
                {index > 0 && ", "}
                <span className="whitespace-nowrap">{range}</span>
              </Fragment>
            ))}
          </p>
        </div>
      )}
      <div className="relative">
        <p aria-live="polite" className="sr-only">
          {prompt}
        </p>
        <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => setMonth(addMonths(month, -1))} className={`${arrowClass} left-0`}>
          <Chevron direction="left" />
        </button>
        <button type="button" aria-label="Next month" disabled={!canGoForward} onClick={() => setMonth(addMonths(month, 1))} className={`${arrowClass} right-0`}>
          <Chevron direction="right" />
        </button>

        <div ref={gridRef} onPointerLeave={() => setHovered("")} className={`grid gap-x-10 ${shown > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {shownMonths.map(renderMonth)}
        </div>
      </div>

      <div className="mt-3 flex min-h-[52px] items-center justify-between gap-4 border-t border-[#eee6d9] px-3 pt-1.5 text-sm md:px-1.5 text-[#57534e]">
        <div ref={helpRef} aria-live="polite" className="scroll-mb-6">
          {offDay ? offDayHelp?.(offDay) : <p aria-hidden="true" className="text-balance">{detail || prompt}</p>}
        </div>
        <span className="flex shrink-0 gap-5">{actions}</span>
      </div>
    </div>
  );
}
