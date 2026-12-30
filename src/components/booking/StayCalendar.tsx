"use client";

import { Fragment, memo, useEffect, useMemo, useRef, useState } from "react";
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

/** The field being changed when dates are already chosen, "" for none. */
export type EditingDate = "" | "arrival" | "departure";

interface StayCalendarProps {
  today: string;
  booked: NightRange[];
  checkIn: string;
  checkOut: string;
  editing: EditingDate;
  onSelect: (checkIn: string, checkOut: string) => void;
  /** The price of a stay as the estimate will show it, or "" without one. */
  priceFor: (checkIn: string, checkOut: string) => string;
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

interface DayButtonProps {
  day: string;
  label: string;
  isToday: boolean;
  isTabStop: boolean;
  isPressed: boolean;
  isDisabled: boolean;
  isClickable: boolean;
  isEdge: boolean;
  /** Classes for the band behind the day, "" for none. */
  band: string;
  tone: string;
}

/**
 * One day. Its props are plain values and the grid handles its events, so moving the
 * pointer redraws only the days that change and not both months.
 */
const DayButton = memo(function DayButton({ day, label, isToday, isTabStop, isPressed, isDisabled, isClickable, isEdge, band, tone }: DayButtonProps) {
  return (
    <button
      type="button"
      data-day={day}
      tabIndex={isTabStop ? 0 : -1}
      aria-disabled={isDisabled}
      aria-pressed={isPressed}
      aria-current={isToday ? "date" : undefined}
      aria-label={label}
      className={`group relative flex h-11 min-w-0 touch-manipulation select-none items-center justify-center text-base leading-none tabular-nums outline-none [-webkit-tap-highlight-color:transparent] ${isClickable ? "cursor-pointer" : "cursor-default"}`}
    >
      {band && <span aria-hidden="true" className={`absolute inset-y-0.5 bg-[#f3ead9] ${band}`} />}
      <span
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border group-focus-visible:outline-2 group-focus-visible:outline-offset-1 group-focus-visible:outline-[#8f7845] ${isEdge ? "forced-colors:border-[Highlight]" : ""} ${tone}`}
      >
        {Number(day.slice(8))}
        {isToday && <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-1 rounded-full bg-current" />}
      </span>
    </button>
  );
});

/** The day under an event anywhere in the grid, "" for none. */
function dayOf(event: React.SyntheticEvent): string {
  return (event.target as Element).closest<HTMLElement>("[data-day]")?.dataset.day ?? "";
}

export function StayCalendar({ today, booked, checkIn, checkOut, editing, onSelect, priceFor, pack = null, eventGuests = 0, offDayHelp, actions }: StayCalendarProps) {
  const canStart = (day: string) =>
    pack ? canStartWedding(pack, day, today, booked) : isOpenNight(day, today, booked);
  const firstMonth = today.slice(0, 7);
  // The start of the stay that a day selects. For a wedding weekend, any of its days will do.
  const startFor = (day: string) => (pack ? weddingStart(pack, day, today, booked) : canStart(day) ? day : "");
  const [startMonth, setStartMonth] = useState(() => (checkIn ? checkIn.slice(0, 7) : firstOpenMonth(today, canStart)));
  const setMonth = (value: string) => {
    setStartMonth(value);
    setHelpDay("");
  };
  const shown = useTwoMonths() ? 2 : 1;
  const [hovered, setHovered] = useState("");
  const [focused, setFocused] = useState("");
  // The day whose explanation is showing, after a click on a day that cannot be chosen.
  const [helpDay, setHelpDay] = useState("");
  // When a date is being changed or cleared, start from the instruction and not the last day used.
  const fresh = checkIn === "" ? "clear" : editing;
  const [lastFresh, setLastFresh] = useState(fresh);
  if (fresh !== lastFresh) {
    setLastFresh(fresh);
    if (fresh) {
      setHovered("");
      setFocused("");
      setHelpDay("");
    }
  }
  const helpRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const picking = !pack && checkIn !== "" && (editing === "departure" || (!checkOut && editing !== "arrival"));
  // This walks every night to the next booking, so not on each move of the pointer.
  const limit = useMemo(() => (picking ? latestCheckOut(checkIn, booked) : ""), [picking, checkIn, booked]);

  const months: string[] = [];
  for (let m = firstMonth; m <= LAST_MONTH; m = addMonths(m, 1)) months.push(m);
  // Never leave the second month hanging past the last priced one.
  const lastStart = addMonths(LAST_MONTH, 1 - shown);
  const month = startMonth > lastStart ? lastStart : startMonth;
  const canGoBack = month > firstMonth;
  const canGoForward = month < lastStart;

  const canCheckOut = (day: string) => picking && day > checkIn && day <= limit;
  const complete = checkIn !== "" && (pack !== null || checkOut !== "") && !editing;
  // Open again, but only after someone else's stay.
  const isPastLimit = (day: string) => picking && day > limit && isOpenNight(day, today, booked);
  const canChoose = (day: string) => canCheckOut(day) || (startFor(day) !== "" && !isPastLimit(day));
  // A new arrival keeps the departure when every night between them is open.
  const keepsDeparture = (day: string) =>
    !pack && editing === "arrival" && checkOut !== "" && day < checkOut && canStart(day) && checkOut <= latestCheckOut(day, booked);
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
    if (helpDay) helpRef.current?.scrollIntoView({ block: "nearest" });
  }, [helpDay]);

  const choose = (day: string, byKeyboard: boolean) => {
    setHelpDay(isOffDay(day) || isPastLimit(day) ? day : "");
    if (!canChoose(day)) return;
    if (canCheckOut(day)) return onSelect(checkIn, day);
    if (keepsDeparture(day)) return onSelect(day, checkOut);
    const first = startFor(day);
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

  const onKeyDown = (event: React.KeyboardEvent) => {
    const day = dayOf(event);
    if (!day) return;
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

  // On a phone, a sideways swipe turns the month.
  const onTouchEnd = (event: React.TouchEvent) => {
    const from = touchStart.current;
    touchStart.current = null;
    if (!from) return;
    const x = event.changedTouches[0].clientX - from.x;
    const y = event.changedTouches[0].clientY - from.y;
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 2) return;
    if (x < 0 && canGoForward) setMonth(addMonths(month, 1));
    if (x > 0 && canGoBack) setMonth(addMonths(month, -1));
  };

  // The band follows the pointer or the keyboard while a date is being chosen.
  // With a package, it shows the whole stay that the date being pointed at selects.
  const preview =
    [hovered, focused].find((day) => day && (pack ? startFor(day) : canCheckOut(day) || keepsDeparture(day))) ?? "";
  const start = pack ? (preview && startFor(preview)) || checkIn : preview && !picking ? preview : checkIn;
  const end = pack ? (start && pack.nights ? addDays(start, pack.nights) : "") : (picking && preview) || checkOut;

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
          : isPastLimit(day)
            ? ", after the latest departure"
          : taken
            ? ", booked"
            : past
              ? ", unavailable"
              : !pack
                ? `, ${formatMoney(rate!)} per night`
                : selectable
                  ? `${pack.startDays && pack.nights ? `, selects ${shortDay(startFor(day))} to ${shortDay(addDays(startFor(day), pack.nights))}` : ""}, ${weddingMoney(pack, weddingTotal(pack, startFor(day), eventGuests))}`
                  : ", not available for this celebration";

    // The stay reads as one soft band running between two solid dates. Where it carries on
    // in the next week, it runs past the edge instead of closing.
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    const rowStart = weekday === 0 || day.endsWith("-01");
    const rowEnd = weekday === 6 || addDays(day, 1).endsWith("-01");
    const inBand = inRange || (isStart && end !== "") || (isEnd && start !== "");
    const band = [
      isStart ? "left-1/2" : rowStart ? "-left-1" : "left-0",
      isEnd ? "right-1/2" : rowEnd ? "-right-1" : "-right-px",
    ].join(" ");

    let tone = "border-transparent text-[#1f1b17] group-hover:border-[#1f1b17]";
    // A chosen wedding stays marked while another date is being pointed at.
    const chosen = (day === checkIn && (pack || start === checkIn)) || (day === checkOut && (pack || end === checkOut));
    if (chosen) tone = "border-[#1f1b17] bg-[#1f1b17] font-medium text-white";
    else if (isStart || isEnd) tone = "border-[#1f1b17] bg-white text-[#1f1b17]";
    else if (inRange && selectable) tone = "border-transparent text-[#1f1b17] group-hover:border-[#1f1b17]";
    else if (inRange) tone = "border-transparent text-[#1f1b17]";
    else if (taken && !selectable) tone = "border-transparent text-[#968c7f] line-through decoration-[#d2c8b9] decoration-1";
    else if (isOffDay(day)) tone = day === helpDay ? "border-[#8f7845] text-[#1f1b17]" : "border-transparent text-[#7d7365]";
    else if (!selectable) tone = "border-transparent text-[#c4baab]";

    return (
      <DayButton
        key={day}
        day={day}
        label={`${formatDate(day, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${state}`}
        isToday={day === today}
        isTabStop={day === tabStop}
        isPressed={day === checkIn || day === checkOut}
        isDisabled={!selectable}
        isClickable={selectable || isOffDay(day) || isPastLimit(day)}
        isEdge={isStart || isEnd}
        band={inBand ? band : ""}
        tone={tone}
      />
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
        {/* Room for six weeks, so the buttons below stay put from month to month. */}
        <div className="grid min-h-[264px] grid-cols-7 content-start">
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

  const describe = (from: string, to: string) => {
    const nights = to ? nightsBetween(from, to) : 0;
    const length = nights ? `${nights} ${nights === 1 ? "night" : "nights"}` : "";
    return {
      title: to ? `${shortDay(from)} to ${shortDay(to)}` : shortDay(from),
      note: [length, priceFor(from, to)].filter(Boolean).join(", "),
    };
  };

  // What to do next, or the stay that is chosen.
  const status = complete
    ? describe(checkIn, checkOut)
    : picking
      ? { title: checkOut ? "Choose a new departure." : "Choose your departure.", note: `Arriving ${shortDay(checkIn)}.` }
      : {
          title: editing && checkIn ? "Choose a new arrival." : (pack?.prompt ?? "Choose your arrival."),
          note: "We will confirm availability.",
        };

  // The stay, or the night, being pointed at.
  let shownStatus = status;
  if (preview) shownStatus = describe(start, end);
  else if (!pack && !picking && !complete) {
    const pointed = [hovered, focused].find((day) => day && isOpenNight(day, today, booked));
    if (pointed) shownStatus = { title: shortDay(pointed), note: `${formatMoney(rateFor(pointed)!)} a night` };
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
          {`${status.title} ${status.note}`}
        </p>
        <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => setMonth(addMonths(month, -1))} className={`${arrowClass} left-0`}>
          <Chevron direction="left" />
        </button>
        <button type="button" aria-label="Next month" disabled={!canGoForward} onClick={() => setMonth(addMonths(month, 1))} className={`${arrowClass} right-0`}>
          <Chevron direction="right" />
        </button>

        <div
          ref={gridRef}
          onClick={(event) => {
            const day = dayOf(event);
            if (!day) return;
            setFocused(day);
            setHovered("");
            choose(day, event.detail === 0);
          }}
          onKeyDown={onKeyDown}
          onPointerOver={(event) => {
            const day = dayOf(event);
            // Once a stay is chosen, pointing at a day changes nothing to redraw.
            if (day && event.pointerType === "mouse" && (pack || !complete)) setHovered(day);
          }}
          onPointerLeave={() => setHovered("")}
          onTouchStart={(event) => {
            const touch = event.touches.length === 1 ? event.touches[0] : null;
            touchStart.current = touch && { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={onTouchEnd}
          className={`grid gap-x-10 ${shown > 1 ? "grid-cols-2" : "grid-cols-1"}`}
        >
          {shownMonths.map(renderMonth)}
        </div>
      </div>

      <div className="mt-2 flex min-h-[84px] items-center justify-between gap-3 border-t border-[#eee6d9] px-3 py-2 text-sm text-[#57534e] sm:min-h-[68px] sm:gap-4 md:px-1.5">
        <div ref={helpRef} aria-live="polite" className="scroll-mb-6">
          {helpDay && isPastLimit(helpDay) ? (
            <p className="text-pretty">{`${shortDay(limit)} is booked, so that is the latest departure. Clear to choose other dates.`}</p>
          ) : helpDay && isOffDay(helpDay) ? (
            offDayHelp?.(helpDay)
          ) : (
            <div aria-hidden="true">
              <p className="text-[15px] font-medium leading-6 text-[#1f1b17] sm:text-base">{shownStatus.title}</p>
              <p className="text-pretty tabular-nums">{shownStatus.note}</p>
            </div>
          )}
        </div>
        <span className="flex shrink-0 items-center gap-4 sm:gap-5">{actions}</span>
      </div>
    </div>
  );
}
