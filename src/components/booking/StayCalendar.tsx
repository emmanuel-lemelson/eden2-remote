"use client";

import { useEffect, useRef, useState } from "react";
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
  rateFor,
} from "@/lib/booking";

interface StayCalendarProps {
  today: string;
  booked: NightRange[];
  checkIn: string;
  checkOut: string;
  onSelect: (checkIn: string, checkOut: string) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LAST_MONTH = LAST_NIGHT.slice(0, 7);
// Two months need about 620px: tablets, and desktops wide enough to sit beside the estimate.
const TWO_MONTHS = "(min-width: 768px) and (max-width: 1023.98px), (min-width: 1280px)";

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

function firstOpenMonth(today: string, booked: NightRange[]): string {
  let day = today > FIRST_NIGHT ? today : FIRST_NIGHT;
  while (day < LAST_NIGHT && !isOpenNight(day, today, booked)) day = addDays(day, 1);
  return day.slice(0, 7);
}

function monthDays(month: string): { blanks: number; days: string[] } {
  const first = `${month}-01`;
  const days: string[] = [];
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) days.push(day);
  return { blanks: new Date(`${first}T00:00:00Z`).getUTCDay(), days };
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={direction === "left" ? "M10 4L6 8l4 4" : "M6 4l4 4-4 4"} />
    </svg>
  );
}

export function StayCalendar({ today, booked, checkIn, checkOut, onSelect }: StayCalendarProps) {
  const firstMonth = today.slice(0, 7);
  const [startMonth, setMonth] = useState(() => (checkIn ? checkIn.slice(0, 7) : firstOpenMonth(today, booked)));
  const shown = useTwoMonths() ? 2 : 1;
  const [hovered, setHovered] = useState("");
  const [focused, setFocused] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const picking = Boolean(checkIn && !checkOut);
  const limit = picking ? latestCheckOut(checkIn, booked) : "";

  const months: string[] = [];
  for (let m = firstMonth; m <= LAST_MONTH; m = addMonths(m, 1)) months.push(m);
  // Never leave the second month hanging past the last priced one.
  const lastStart = addMonths(LAST_MONTH, 1 - shown);
  const month = startMonth > lastStart ? lastStart : startMonth;
  const canGoBack = month > firstMonth;
  const canGoForward = month < lastStart;

  const canCheckOut = (day: string) => picking && day > checkIn && day <= limit;
  const canChoose = (day: string) => canCheckOut(day) || isOpenNight(day, today, booked);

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

  const choose = (day: string) => {
    if (canCheckOut(day)) onSelect(checkIn, day);
    else if (isOpenNight(day, today, booked)) onSelect(day, "");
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

  const end = checkOut || (picking && canCheckOut(hovered) ? hovered : "");

  const renderDay = (day: string) => {
    const rate = rateFor(day);
    const isStart = day === checkIn;
    const isEnd = day === end && end !== "";
    const inRange = checkIn !== "" && end !== "" && day > checkIn && day < end;
    const taken = day >= today && isBooked(day, booked);
    const selectable = canChoose(day);
    const checkOutOnly = canCheckOut(day) && !isOpenNight(day, today, booked);
    const past = day < today || rate === null;

    const state = isStart
      ? ", selected check-in"
      : day === checkOut
        ? ", selected check-out"
        : checkOutOnly
          ? ", check-out only"
          : taken
            ? ", booked"
            : past
              ? ", unavailable"
              : `, ${formatMoney(rate!)} per night`;

    let tone = "text-[#1f1b17] hover:bg-[#f2e8da] cursor-pointer";
    if (isStart || isEnd) tone = "bg-[#1f1b17] text-white cursor-pointer";
    else if (inRange) tone = "bg-[#f2e8da] text-[#1f1b17] cursor-pointer";
    else if (!selectable) tone = "text-stone-400 cursor-default";

    return (
      <button
        key={day}
        type="button"
        data-day={day}
        tabIndex={day === tabStop ? 0 : -1}
        aria-disabled={!selectable}
        aria-pressed={isStart || day === checkOut}
        aria-label={`${formatDate(day, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${state}`}
        onClick={() => {
          setFocused(day);
          choose(day);
        }}
        onKeyDown={(event) => onKeyDown(event, day)}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(day)}
        className={`flex h-[52px] min-w-0 touch-manipulation flex-col items-center justify-center rounded-lg tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8f7845] motion-reduce:transition-none ${tone}`}
      >
        <span className={`text-[15px] font-medium leading-none ${taken && !isEnd && !checkOutOnly ? "line-through" : ""}`}>
          {Number(day.slice(8))}
        </span>
        <span
          className={`mt-1.5 h-3 text-[10px] leading-3 tracking-tight min-[360px]:text-[10.5px] min-[400px]:text-[11px] ${
            isStart || isEnd ? "text-stone-300" : selectable || inRange ? "text-stone-600" : "text-stone-400"
          }`}
        >
          {checkOut && day === checkOut
            ? "Out"
            : checkOutOnly
              ? "Out only"
              : !past && !taken
                ? formatMoney(rate!)
                : ""}
        </span>
      </button>
    );
  };

  const renderMonth = (value: string) => {
    const { blanks, days } = monthDays(value);
    const title = formatDate(`${value}-01`, { month: "long", year: "numeric" });
    return (
      <div key={value} role="group" aria-label={title}>
        {shown > 1 && <p className="pb-2 text-center text-sm font-semibold text-[#1f1b17]">{title}</p>}
        <div aria-hidden="true" className="grid grid-cols-7 pb-1 text-center text-xs text-stone-500">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map(renderDay)}
        </div>
      </div>
    );
  };

  const arrowClass =
    "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f8f3ea] text-[#1f1b17] transition hover:bg-[#f2e8da] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-default disabled:opacity-35";

  return (
    <div>
      <div className="flex items-center justify-between gap-3 pb-4">
        <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => setMonth(addMonths(month, -1))} className={arrowClass}>
          <Chevron direction="left" />
        </button>
        <label className="relative min-w-0 max-w-[220px] flex-1">
          <span className="sr-only">Jump to month</span>
          <select
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="min-h-[44px] w-full cursor-pointer appearance-none rounded-full border border-[#d6cec2] bg-white py-2 pl-5 pr-10 text-base font-medium text-[#1f1b17] hover:border-[#b5aa99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] md:text-sm"
          >
            {months.map((value) => (
              <option key={value} value={value}>
                {formatDate(`${value}-01`, { month: "long", year: "numeric" })}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-stone-500">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6l4 4 4-4" />
            </svg>
          </span>
        </label>
        <button type="button" aria-label="Next month" disabled={!canGoForward} onClick={() => setMonth(addMonths(month, 1))} className={arrowClass}>
          <Chevron direction="right" />
        </button>
      </div>

      <div ref={gridRef} onPointerLeave={() => setHovered("")} className={`grid gap-7 ${shown > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
        {shownMonths.map(renderMonth)}
      </div>
    </div>
  );
}
