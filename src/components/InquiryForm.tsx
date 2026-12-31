"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { StayCalendar, type EditingDate } from "@/components/booking/StayCalendar";
import { BOOKED_NIGHTS, FEES, MAX_OVERNIGHT_GUESTS, type NightRange } from "@/data/rates";
import {
  WEDDING_CHOICES,
  WEDDING_ESTIMATE_EXTRAS_NOTE,
  WEDDING_EXTRAS_NOTE,
  WEDDING_FEE_AND_EXTRAS_NOTE,
  WEDDING_MAX_EVENT_GUESTS,
  WEDDING_MAX_OVERNIGHT,
  WEDDING_PACKAGES,
  type WeddingChoice,
} from "@/data/wedding-packages";
import { captureEvent } from "@/lib/analytics";
import {
  LAST_NIGHT,
  addDays,
  estateToday,
  formatDate,
  formatMoney,
  isOpenNight,
  isValidStay,
  latestCheckOut,
  nightsBetween,
  quoteStay,
} from "@/lib/booking";
import { canStartWedding, extraGuests, guestCount, quoteWedding, weddingFromPrice, weddingMoney, weddingPackage, weddingStart, weddingTotal } from "@/lib/wedding";

interface InquiryFormProps {
  endpoint?: string;
}

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  checkIn: "",
  checkOut: "",
  flexibleDates: false,
  customDuration: "",
  flexibleMonth: "Anytime",
  guests: FEES.guestsIncluded,
  eventGuests: "",
  hasPet: false,
  eventType: "Vacation",
  weddingChoice: "weekend" as WeddingChoice,
  staysOver: false,
  wantsTour: false,
  requirements: "",
};

type FormData = typeof EMPTY_FORM;

/** One day at the estate, with nobody staying the night. */
function isOneDay(form: FormData): boolean {
  return form.eventType === "Wedding" && weddingPackage(form.weddingChoice, form.staysOver).nights === 0;
}

/** Keeps dates and guests possible when the occasion or the wedding package changes. */
function settleStay(prev: FormData, change: Partial<FormData>, today: string, booked: NightRange[]): FormData {
  const next = { ...prev, ...change };
  if (next.eventType !== "Wedding") {
    // A one-day event has no departure to carry over.
    return isOneDay(prev) && !next.checkOut ? { ...next, checkIn: "" } : next;
  }
  const pack = weddingPackage(next.weddingChoice, next.staysOver);
  const keep = Boolean(today && next.checkIn) && canStartWedding(pack, next.checkIn, today, booked);
  return {
    ...next,
    guests: Math.min(next.guests, WEDDING_MAX_OVERNIGHT),
    checkIn: keep ? next.checkIn : "",
    checkOut: keep && pack.nights ? addDays(next.checkIn, pack.nights) : "",
  };
}

const FLEXIBLE_SEASONS = [
  { value: "Winter 2026–2027", months: "Dec – Feb", ends: "2027-02-28" },
  { value: "Spring 2027", months: "Mar – May", ends: "2027-05-31" },
  { value: "Summer 2027", months: "June – Aug", ends: "2027-08-31" },
  { value: "Autumn 2027", months: "Sept – Nov", ends: "2027-11-30" },
  { value: "Winter 2027–2028", months: "Dec – Feb", ends: "2028-02-29" },
  { value: "Spring 2028", months: "Mar – May", ends: "2028-05-31" },
  { value: "Summer 2028", months: "June – Aug", ends: "2028-08-31" },
  { value: "Autumn 2028", months: "Sept – Nov", ends: LAST_NIGHT },
];

const PURPOSES = [
  { value: "Vacation", label: "Vacation" },
  { value: "Wedding", label: "Wedding" },
  { value: "Corporate Retreat", label: "Corporate retreat" },
  { value: "Family Gathering", label: "Family gathering" },
  { value: "Other Event", label: "Other event" },
];

/** Links from other pages can open the form on an occasion, as in /contact/?occasion=wedding. */
const LINKED_OCCASIONS: Record<string, string> = {
  wedding: "Wedding",
  retreat: "Corporate Retreat",
  family: "Family Gathering",
};

const labelClass = "block text-sm leading-snug text-[#57534e]";
const inputClass =
  "contact-line w-full min-h-[48px] rounded-none border-0 border-b border-[#b5aa99] bg-transparent px-0 py-2 text-lg text-[#1f1b17] placeholder:text-[#78716c] transition-colors duration-150 hover:border-[#1f1b17] focus-visible:border-[#1f1b17] focus-visible:shadow-[0_1px_0_0_#1f1b17] focus-visible:outline-none";
const rowClass =
  "grid gap-x-10 gap-y-2 border-b border-[#e0d6c6] py-5 md:py-6 min-[960px]:grid-cols-[190px_minmax(0,1fr)]";
const titleClass =
  "text-[clamp(2.5rem,5vw,4rem)] font-normal leading-[1.04] tracking-[-0.02em] text-balance text-[#1f1b17] outline-none";
const headingClass = "text-[1.375rem] font-normal leading-tight text-[#1f1b17]";
/** The tinted surface: what the stay comes to, and the stay being asked for. The chosen wedding package shares its color. */
const panelClass = "bg-[#f7f0e3] px-5 sm:px-8";
const primaryButtonClass =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#1f1b17] px-10 py-3 text-base font-medium !text-white transition duration-200 hover:bg-black active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer";
const textButtonClass =
  "min-h-[44px] cursor-pointer text-sm font-medium text-[#1f1b17] underline decoration-[#d2c4a3] underline-offset-4 transition hover:text-[#6f5a2e]";

const shortDate = (iso: string, withYear = false) =>
  formatDate(iso, { month: "short", day: "numeric", ...(withYear && { year: "numeric" }) });
const longDate = (iso: string) => formatDate(iso, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const countNights = (nights: number) => `${nights} ${nights === 1 ? "night" : "nights"}`;

function SelectChevron() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-500">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
      </svg>
    </span>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-[#8f7845]">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.75h14v12H3zM3 8.5h14M6.75 2.75v3.5M13.25 2.75v3.5" />
    </svg>
  );
}

/** One choice from a short list, as plain text with a gold underline. */
function TextChoices({
  name,
  labelledBy,
  options,
  value,
  onChange,
}: {
  name: string;
  labelledBy: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-x-6 sm:gap-x-7">
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={onChange}
            className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full"
          />
          <span className="pointer-events-none relative flex min-h-[44px] items-center whitespace-nowrap text-base text-[#57534e] underline decoration-transparent decoration-2 underline-offset-8 transition-colors duration-200 peer-checked:text-[#1f1b17] peer-checked:decoration-[#c2a060] peer-hover:text-[#1f1b17] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#1f1b17]">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}

/** The wedding packages as one list, so their length, size and price can be compared at a glance. */
function PackageChoices({
  labelledBy,
  value,
  staysOver,
  onChange,
}: {
  labelledBy: string;
  value: WeddingChoice;
  staysOver: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="divide-y divide-[#eee6d9]">
      {WEDDING_CHOICES.map((choice) => {
        const pack = weddingPackage(choice, staysOver);
        return (
          <label key={choice} className="group relative isolate flex min-h-[56px] flex-wrap content-center cursor-pointer items-center gap-3.5 py-1.5 before:absolute before:-inset-x-3 before:inset-y-0 before:-z-10 before:transition-colors before:duration-150 has-checked:before:bg-[#f7f0e3] sm:min-h-[48px] sm:gap-4 sm:py-1">
            <input
              type="radio"
              name="weddingChoice"
              value={choice}
              checked={value === choice}
              onChange={onChange}
              className="peer h-5 w-5 shrink-0 cursor-pointer appearance-none rounded-full border border-[#a89c8a] bg-transparent transition-[border-color,border-width] duration-150 checked:border-[6px] checked:border-[#1f1b17] group-hover:border-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] motion-reduce:transition-none forced-colors:appearance-auto"
            />
            <span className="min-w-0 flex-1 text-[#44403c] transition-colors sm:flex sm:items-baseline group-hover:text-[#1f1b17] peer-checked:text-[#1f1b17]">
              <span className="block shrink-0 text-base font-medium leading-snug sm:w-[10rem]">{WEDDING_PACKAGES[choice].label}</span>
              <span className="mt-0.5 block text-pretty text-sm leading-snug sm:mt-0 text-[#57534e]">{pack.summary}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-right text-[#1f1b17]">
              <span className="block text-sm leading-tight text-[#57534e] sm:mr-1.5 sm:inline">From</span>
              <span className="text-lg lining-nums tabular-nums [font-family:var(--font-heading)] sm:text-xl">
                {formatMoney(weddingFromPrice(pack))}
              </span>
            </span>
            {value === choice && (
              <span className="-mt-3 basis-full pl-[34px] text-pretty text-sm leading-snug text-[#57534e] sm:-mt-4 sm:pb-1 sm:pl-9">
                {pack.description}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

/** Opens a price breakdown. Sits in a <details className="group">. */
function DetailsSummary({ children }: { children: React.ReactNode }) {
  return (
    <summary className="flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-[#1f1b17] transition hover:text-[#6f5a2e] [&::-webkit-details-marker]:hidden">
      <span className="underline decoration-[#c2a060] underline-offset-4">{children}</span>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-3.5 w-3.5 text-[#8f7845] transition-transform group-open:rotate-180 motion-reduce:transition-none">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6l4 4 4-4" />
      </svg>
    </summary>
  );
}

function CheckChoice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-[44px] w-fit cursor-pointer select-none items-center gap-2.5 text-[15px] text-[#1f1b17]">
      <span className="relative flex h-5 w-5 shrink-0">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer h-5 w-5 cursor-pointer appearance-none rounded-none border border-[#a89c8a] bg-transparent transition-colors hover:border-[#1f1b17] checked:border-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] forced-colors:appearance-auto"
        />
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className="pointer-events-none absolute inset-0 text-[#1f1b17] opacity-0 transition-opacity peer-checked:opacity-100 forced-colors:hidden">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 10.5l3.5 3.5L15 6.5" />
        </svg>
      </span>
      {children}
    </label>
  );
}

export function InquiryForm({ endpoint = "https://formspree.io/f/mlgvzjrj" }: InquiryFormProps) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<{
    submitting: boolean;
    succeeded: boolean;
    error: string | null;
  }>({
    submitting: false,
    succeeded: false,
    error: null,
  });
  // Empty until mounted: the page is built ahead of time, so "today" is only known in the browser.
  const [today, setToday] = useState("");
  const booked = BOOKED_NIGHTS;
  // Two short steps: the stay, then who is asking.
  const [step, setStep] = useState<1 | 2>(1);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [editingDate, setEditingDate] = useState<EditingDate>("");

  const hasStartedRef = useRef(false);
  const sheetRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedStepRef = useRef(false);
  const datesButtonRef = useRef<HTMLButtonElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const datesTopRef = useRef<number | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const { checkIn, checkOut, flexibleDates, guests, eventType } = formData;
  const wedding = eventType === "Wedding" ? weddingPackage(formData.weddingChoice, formData.staysOver) : null;
  const isDayEvent = isOneDay(formData);
  const hasPet = formData.hasPet && !isDayEvent;
  const eventGuestCount = guestCount(formData.eventGuests);
  const tooManyGuests = wedding !== null && eventGuestCount > wedding.maxGuests;
  const extraGuestFee = wedding?.extraGuestFee ?? 0;
  const extraGuestCount = wedding ? extraGuests(wedding, eventGuestCount) : 0;
  const pricesExtraGuests = tooManyGuests && extraGuestFee > 0 && eventGuestCount <= WEDDING_MAX_EVENT_GUESTS;
  // Without a price for more guests, the package stays up as a starting point. An intimate wedding has a firm limit.
  const quotesExtraGuests =
    tooManyGuests && !extraGuestFee && formData.weddingChoice !== "intimate" && eventGuestCount <= WEDDING_MAX_EVENT_GUESTS;
  const showsWeddingPrices = !tooManyGuests || pricesExtraGuests || quotesExtraGuests;
  const customQuote = `We will prepare a custom quote for ${eventGuestCount} guests.`;
  const quoteFor = (from: string, to: string) => {
    if (wedding) return from && (!tooManyGuests || pricesExtraGuests) ? quoteWedding(wedding, from, hasPet, eventGuestCount) : null;
    return from && to ? quoteStay(from, to, guests, hasPet) : null;
  };
  const quote = flexibleDates ? null : quoteFor(checkIn, checkOut);
  const quoteTotal = quote ? (wedding ? weddingMoney(wedding, quote.total, true) : formatMoney(quote.total)) : "";
  // The calendar quotes the same total as the estimate. Nightly rates leave out cleaning and other fees, so say they are in it.
  const calendarPrice = (from: string, to: string) => {
    const total = quoteFor(from, to)?.total;
    if (total === undefined) return "";
    return wedding ? `${weddingMoney(wedding, total, !to)} plus tax` : `${formatMoney(total)} with fees, plus tax`;
  };
  // Only a stay has two dates to change separately, and only once there is a date to change.
  const editing: EditingDate = wedding || !checkIn || (editingDate === "departure" && !checkOut) ? "" : editingDate;
  // The date the next click on the calendar sets, if one is still to be chosen.
  const activeDate: EditingDate = editing || (!checkIn ? "arrival" : !checkOut && !wedding ? "departure" : "");
  const maxGuests = wedding ? WEDDING_MAX_OVERNIGHT : MAX_OVERNIGHT_GUESTS;
  // Only a wedding asks for its total guests. Everyone else gives the overnight count alone.
  const eventGuests = wedding ? formData.eventGuests : "";
  const canExtendToWeek =
    !wedding && quote !== null && quote.nights >= 5 && quote.nights < 7 && nightsBetween(checkIn, latestCheckOut(checkIn, booked)) >= 7;
  const weekQuote = canExtendToWeek ? quoteStay(checkIn, addDays(checkIn, 7), guests, hasPet) : null;

  useEffect(() => {
    setToday(estateToday());
    const linked = LINKED_OCCASIONS[new URLSearchParams(window.location.search).get("occasion") ?? ""];
    if (linked) setFormData((prev) => ({ ...prev, eventType: linked }));
  }, []);

  // Choosing a wedding date folds the price list above it. Hold the dates where they were.
  useLayoutEffect(() => {
    const before = datesTopRef.current;
    datesTopRef.current = null;
    const after = datesButtonRef.current?.getBoundingClientRect().top;
    if (before === null || after === undefined || Math.abs(after - before) < 1) return;
    window.scrollBy({ top: after - before, behavior: "instant" });
  }, [checkIn, checkOut]);

  // A fresher calendar can take dates that were already selected.
  useEffect(() => {
    if (!today) return;
    setFormData((prev) => {
      if (!prev.checkIn) return prev;
      const stillOpen = prev.checkOut
        ? isValidStay(prev.checkIn, prev.checkOut, today, booked)
        : isOpenNight(prev.checkIn, today, booked);
      return stillOpen ? prev : { ...prev, checkIn: "", checkOut: "" };
    });
  }, [booked, today]);

  // A new step starts at its heading, for the eye and for screen readers.
  useEffect(() => {
    if (!movedStepRef.current) return;
    movedStepRef.current = false;
    headingRef.current?.focus({ preventScroll: true });
    if ((sheetRef.current?.getBoundingClientRect().top ?? 0) < 0) sheetRef.current?.scrollIntoView({ block: "start" });
  }, [step]);

  // The confirmation is far shorter than the form, so bring it back into view.
  useEffect(() => {
    if (status.succeeded) successRef.current?.scrollIntoView({ block: "start" });
  }, [status.succeeded]);

  const trackFormStart = () => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    captureEvent("inquiry_form_started", {
      source_page: window.location.pathname,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    trackFormStart();
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) =>
        name === "staysOver"
          ? settleStay(prev, { [name]: checked }, today, booked)
          : { ...prev, [name]: checked },
      );
    } else {
      setFormData((prev) =>
        name === "eventType" || name === "weddingChoice"
          ? settleStay(prev, { [name]: value }, today, booked)
          : { ...prev, [name]: value },
      );
      if (name === "eventType") {
        captureEvent("inquiry_purpose_selected", {
          event_type: value,
          source_page: window.location.pathname,
        });
      }
    }
  };

  const setDateMode = (flexible: boolean) => {
    if (flexible === flexibleDates) return;
    trackFormStart();
    setCalendarOpen(false);
    setFormData((prev) => ({ ...prev, flexibleDates: flexible }));
    captureEvent("inquiry_date_mode_toggled", {
      date_mode: flexible ? "flexible" : "specific",
      source_page: window.location.pathname,
    });
  };

  // A ceremony alone is Monday to Thursday. Someone who wants a Saturday is offered that wedding weekend.
  const ceremonyOffDay = (day: string) => {
    const weekend = weddingPackage("weekend", false);
    const from = weddingStart(weekend, day, today, booked);
    if (!from) return <p>Please choose a day from Monday to Thursday.</p>;
    const to = addDays(from, weekend.nights);
    return (
      <>
        <p className="text-pretty text-[#1f1b17]">
          {`${formatDate(day, { weekday: "long" })}s are part of a wedding weekend, ${weddingMoney(weekend, weddingTotal(weekend, from, eventGuestCount))}.`}
        </p>
        <button
          type="button"
          onClick={() => {
            selectDates(from, to, "weekend");
            closeCalendar();
          }}
          className={`${textButtonClass} text-left`}
        >
          {`Choose ${shortDate(from)} to ${shortDate(to)}`}
        </button>
      </>
    );
  };

  const closeCalendar = () => {
    setCalendarOpen(false);
    datesButtonRef.current?.focus({ preventScroll: true });
  };

  // Each field opens the calendar to change that date alone. Pressing it again closes the calendar.
  const pressDateField = (field: "arrival" | "departure") => {
    if (calendarOpen && (wedding || !checkIn || activeDate === field)) return closeCalendar();
    setEditingDate(field);
    setCalendarOpen(true);
  };

  const selectDates = (nextIn: string, nextOut: string, weddingChoice = formData.weddingChoice) => {
    trackFormStart();
    datesTopRef.current = datesButtonRef.current?.getBoundingClientRect().top ?? null;
    setFormData((prev) => ({ ...prev, weddingChoice, checkIn: nextIn, checkOut: nextOut }));
    setEditingDate("");
    if (nextIn && (nextOut || isDayEvent)) {
      captureEvent("inquiry_dates_selected", {
        check_in: nextIn,
        check_out: nextOut || nextIn,
        nights: nextOut ? nightsBetween(nextIn, nextOut) : 0,
        estimate: weddingChoice === formData.weddingChoice ? quoteFor(nextIn, nextOut)?.total ?? null : null,
        source_page: window.location.pathname,
      });
    }
  };

  const setGuests = (next: number) => {
    trackFormStart();
    setFormData((prev) => ({ ...prev, guests: Math.min(maxGuests, Math.max(1, next)) }));
  };

  // Opening the dates brings the whole calendar on screen.
  useEffect(() => {
    if (!calendarOpen) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    calendarRef.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [calendarOpen]);

  const showStep = (next: 1 | 2) => {
    setCalendarOpen(false);
    setStep(next);
    movedStepRef.current = true;
  };

  // The second step has its own place in the browser's history, so Back returns to the stay and keeps every answer.
  const goToStep = (next: 1 | 2) => {
    if (next === 1 && window.history.state?.inquiryStep === 2) {
      window.history.back();
      return;
    }
    if (next === 2) {
      window.history.replaceState({ inquiryStep: 1 }, "");
      window.history.pushState({ inquiryStep: 2 }, "");
    }
    showStep(next);
  };

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const saved = event.state?.inquiryStep;
      if (saved === 1 || saved === 2) showStep(saved);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const stayLength = wedding?.label ?? (formData.customDuration || "Flexible Stay");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ submitting: true, succeeded: false, error: null });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          "Name": formData.name,
          // Formspree sets Reply-To from a field with exactly this name.
          email: formData.email,
          "Phone": formData.phone || "Not Provided",
          "Date Type": flexibleDates ? "Flexible" : "Specific Dates",
          "Requested Stay": flexibleDates
            ? `${stayLength} in ${formData.flexibleMonth}`
            : isDayEvent
              ? checkIn || "Not Selected"
              : `${checkIn || "Not Selected"} to ${checkOut || "Not Selected"}`,
          "Guests": isDayEvent ? "No overnight stay" : `${guests} overnight`,
          ...(wedding && { "Event Guests": eventGuests || "Not Specified" }),
          "Pet": hasPet ? "Yes" : "No",
          "Stay Purpose": eventType,
          ...(wedding && {
            "Wedding Package": wedding.label,
            "Private Tour": formData.wantsTour ? "Yes, please arrange" : "Not requested",
          }),
          "Estimate Shown": quote
            ? `${quoteTotal} before taxes (${quote.lines.map((line) => `${line.label}: ${formatMoney(line.amount)}`).join("; ")})`
            : tooManyGuests
              ? "None, to be quoted individually"
              : "None",
          "Notes": formData.requirements || "None",
        }),
      });

      if (response.ok) {
        setStatus({ submitting: false, succeeded: true, error: null });
        captureEvent("inquiry_submitted", {
          event_type: eventType,
          date_mode: flexibleDates ? "flexible" : "specific",
          guests: String(guests),
          has_pet: hasPet,
          estimate: quote?.total ?? null,
          flexible_month: flexibleDates ? formData.flexibleMonth : null,
          stay_length: flexibleDates ? stayLength : null,
          check_in: !flexibleDates ? checkIn || null : null,
          check_out: !flexibleDates ? checkOut || null : null,
          has_phone: Boolean(formData.phone.trim()),
          has_notes: Boolean(formData.requirements.trim()),
          source_page: window.location.pathname,
        });
      } else {
        const data = await response.json();
        const errorMessage = data.errors
          ? data.errors.map((err: { message: string }) => err.message).join(", ")
          : "An error occurred. Please check your information and try again.";
        setStatus({
          submitting: false,
          succeeded: false,
          error: errorMessage,
        });
        captureEvent("inquiry_submit_failed", {
          error_type: "http_error",
          status_code: response.status,
          error_message: errorMessage,
          event_type: eventType,
          source_page: window.location.pathname,
        });
      }
    } catch {
      const errorMessage =
        "Unable to submit your inquiry. Please check your internet connection and try again.";
      setStatus({
        submitting: false,
        succeeded: false,
        error: errorMessage,
      });
      captureEvent("inquiry_submit_failed", {
        error_type: "network_error",
        status_code: null,
        error_message: errorMessage,
        event_type: eventType,
        source_page: window.location.pathname,
      });
    }
  };

  if (status.succeeded) {
    const dates = flexibleDates
      ? `Flexible: ${stayLength} in ${formData.flexibleMonth}`
      : isDayEvent && checkIn
        ? longDate(checkIn)
      : checkIn && checkOut
        ? `${checkIn.slice(0, 4) === checkOut.slice(0, 4) ? formatDate(checkIn, { weekday: "short", month: "short", day: "numeric" }) : longDate(checkIn)} to ${longDate(checkOut)}`
        : checkIn
          ? `Arriving ${longDate(checkIn)}`
          : "To be arranged";
    const summary = [
      ["Dates", dates],
      ...(isDayEvent ? [] : [["Guests", `${guests} overnight`]]),
      ["Occasion", PURPOSES.find((purpose) => purpose.value === eventType)?.label ?? eventType],
      ...(wedding ? [["Celebration", wedding.label]] : []),
      ...(eventGuests ? [["Event guests", eventGuests]] : []),
      ...(wedding && formData.wantsTour ? [["Private tour", "Requested"]] : []),
      ...(quote ? [["Estimate before taxes", quoteTotal]] : []),
    ];
    return (
      <div ref={successRef} data-inquiry-sent role="status" aria-live="polite" className="contact-reveal scroll-mt-28 text-center">
        <h1 className={titleClass}>
          Thank you, <span data-ph-mask className="break-words">{formData.name}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-balance text-[17px] leading-relaxed text-[#44403c]">
          Your request is with our estate team. We will contact you at{" "}
          <span data-ph-mask className="break-words text-[#1f1b17]">{formData.email}</span> to confirm availability.
        </p>
        <dl className="mx-auto mt-8 max-w-[36rem] border-t border-[#e0d6c6] text-base">
          {summary.map(([term, detail]) => (
            <div key={term} className="flex justify-between gap-6 border-b border-[#e0d6c6] py-3.5">
              <dt className="text-[#57534e]">{term}</dt>
              <dd className="text-balance text-right font-medium tabular-nums text-[#1f1b17]">{detail}</dd>
            </div>
          ))}
        </dl>
        <Link href="/gallery/" className={`${primaryButtonClass} mt-8 w-full sm:w-auto sm:min-w-[220px]`}>
          Explore the estate
        </Link>
        <button
          type="button"
          onClick={() => {
            setFormData(EMPTY_FORM);
            setStep(1);
            movedStepRef.current = true;
            hasStartedRef.current = false;
            setStatus({ submitting: false, succeeded: false, error: null });
          }}
          className={`${textButtonClass} mx-auto mt-3 block`}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  const stepperClass =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#cfc5b5] text-lg leading-none text-[#1f1b17] transition hover:border-[#1f1b17] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-default disabled:opacity-35";

  // What the list price depends on, one fact to a line. Once a date is chosen, the estimate takes over.
  const weddingNotes = wedding
    ? [
        ...(!quote && showsWeddingPrices
          ? [
              `Peak dates add ${formatMoney(wedding.peak - wedding.offPeak)}.`,
              wedding.eventFee ? WEDDING_FEE_AND_EXTRAS_NOTE : WEDDING_EXTRAS_NOTE,
            ]
          : []),
        ...(wedding.houseAccess && eventGuestCount > WEDDING_MAX_OVERNIGHT ? [wedding.houseAccess] : []),
      ]
    : [];
  // Says what the guest count does to the price, right beside it.
  const weddingGuestHelp = !wedding
    ? ""
    : eventGuestCount > WEDDING_MAX_EVENT_GUESTS && formData.weddingChoice !== "intimate"
      ? `The estate welcomes up to ${WEDDING_MAX_EVENT_GUESTS} guests outdoors.`
      : pricesExtraGuests
        ? `Adds ${formatMoney(extraGuestCount * extraGuestFee)} for ${extraGuestCount} ${extraGuestCount === 1 ? "guest" : "guests"} above ${wedding.maxGuests}.`
        : quotesExtraGuests
          ? customQuote
          : extraGuestFee
            ? `${wedding.maxGuests} included, then ${formatMoney(extraGuestFee)} each.`
            : `${wedding.maxGuests} included.`;

  const stayStep = (
    <div>
      <div className="contact-hero-text mb-6 text-center md:mb-8">
        <h1 ref={headingRef} tabIndex={-1} className={titleClass}>
          Plan Your Stay
        </h1>
        <p className="mx-auto mt-3.5 text-balance text-base leading-relaxed text-[#44403c] md:text-[17px]">
          Tell us a little about your visit, and our estate team will be in touch.
        </p>
      </div>

      <section aria-labelledby="purpose-heading" className={`${rowClass} border-t`}>
        <h2 id="purpose-heading" className={`${headingClass} min-[960px]:pt-[7px]`}>
          Occasion
        </h2>
        <div>
          <TextChoices name="eventType" labelledBy="purpose-heading" options={PURPOSES} value={eventType} onChange={handleChange} />
        </div>
      </section>

      {wedding && (
        <section aria-labelledby="celebration-heading" className={`${rowClass} contact-reveal`}>
          <h2 id="celebration-heading" className={`${headingClass} min-[960px]:pt-[10px]`}>
            Celebration
          </h2>
          <div>
            <PackageChoices
              labelledBy="celebration-heading"
              value={formData.weddingChoice}
              // The checkbox only shows with the rehearsal dinner, so its price does too.
              staysOver={formData.weddingChoice === "rehearsal" && formData.staysOver}
              onChange={handleChange}
            />
            {formData.weddingChoice === "rehearsal" && (
              <div className="pl-[34px] sm:pl-9">
                <CheckChoice name="staysOver" checked={formData.staysOver} onChange={handleChange}>
                  <span>Stay the night</span>
                </CheckChoice>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 border-t border-[#e0d6c6] py-2">
              <div>
                <label htmlFor="eventGuests" className="block text-base font-medium leading-snug text-[#1f1b17]">
                  Total guests <span className="text-sm font-normal text-[#57534e]">(optional)</span>
                </label>
                <div id="wedding-guest-help" aria-live="polite" className="mt-0.5 text-pretty text-sm leading-snug text-[#57534e]">
                  {formData.weddingChoice === "intimate" && tooManyGuests ? (
                    <>
                      For more than {wedding.maxGuests},{" "}
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => settleStay(prev, { weddingChoice: "weekend" }, today, booked))}
                        className={`${textButtonClass} -my-3`}
                      >
                        choose a wedding weekend
                      </button>
                    </>
                  ) : (
                    weddingGuestHelp
                  )}
                </div>
              </div>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-describedby="wedding-guest-help"
                id="eventGuests"
                name="eventGuests"
                placeholder={`Up to ${wedding.maxGuests < 100 ? wedding.maxGuests : WEDDING_MAX_EVENT_GUESTS}`}
                value={formData.eventGuests}
                onChange={handleChange}
                className={`${inputClass} max-w-[7rem] shrink-0 text-right`}
              />
            </div>

            <div className="mt-2 text-pretty text-sm leading-relaxed text-[#57534e] empty:hidden">
              {weddingNotes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        aria-labelledby="dates-heading"
        className={`${rowClass} ${calendarOpen && !flexibleDates ? "border-b-transparent" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && calendarOpen) closeCalendar();
        }}
      >
        <div className="flex items-center justify-between gap-4 min-[960px]:flex-col min-[960px]:items-start min-[960px]:justify-start min-[960px]:gap-0">
          <h2 id="dates-heading" className={headingClass}>
            Dates
          </h2>
          <button type="button" onClick={() => setDateMode(!flexibleDates)} className={textButtonClass}>
            {flexibleDates ? "Choose exact dates" : "I’m flexible"}
          </button>
        </div>

        <div>
          {flexibleDates ? (
            <div className="contact-reveal grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="flexibleMonth" className={labelClass}>
                Season
              </label>
              <div className="relative">
                <select
                  id="flexibleMonth"
                  name="flexibleMonth"
                  value={formData.flexibleMonth}
                  onChange={handleChange}
                  className={`${inputClass} appearance-none pr-10`}
                >
                  <option value="Anytime">Anytime</option>
                  {FLEXIBLE_SEASONS.filter((option) => option.ends >= today).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.value} ({option.months})
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
            {!wedding && <div className="space-y-1.5">
              <label htmlFor="customDuration" className={labelClass}>
                Length of stay <span className="font-normal text-[#57534e]">(optional)</span>
              </label>
              <input
                type="text"
                id="customDuration"
                name="customDuration"
                placeholder="e.g. 1 week, 1 month, or ski season"
                value={formData.customDuration}
                onChange={handleChange}
                className={inputClass}
              />
            </div>}
          </div>
          ) : (
            <div className="grid auto-cols-fr grid-flow-col gap-x-5 sm:gap-x-8">
              {([
                { field: "arrival", term: isDayEvent ? "Date" : "Arrival", date: checkIn },
                ...(isDayEvent ? [] : [{ field: "departure", term: "Departure", date: checkOut }]),
              ] as { field: "arrival" | "departure"; term: string; date: string }[]).map(({ field, term, date }) => (
                <button
                  key={field}
                  ref={field === "arrival" ? datesButtonRef : undefined}
                  type="button"
                  aria-expanded={calendarOpen}
                  aria-controls="stay-calendar"
                  onClick={() => pressDateField(field)}
                  className={`cursor-pointer text-left outline-none transition-colors duration-200 focus-visible:border-b-2 focus-visible:border-[#1f1b17] focus-visible:pb-[9px] forced-colors:focus-visible:outline-2 ${calendarOpen && activeDate === field ? "border-b-2 border-[#a5833f] pb-[9px]" : "border-b border-[#b5aa99] pb-2.5 hover:border-[#1f1b17]"}`}
                >
                  <span className="block text-sm text-[#57534e]">{term}</span>
                  <span className={`mt-1 flex items-center justify-between gap-2 whitespace-nowrap text-base sm:text-lg ${date ? "text-[#1f1b17]" : "text-[#6b6459]"}`}>
                    <span>
                    {date ? (
                      <>
                        <span className="max-[359px]:hidden">{formatDate(date, { weekday: "short" })}, </span>
                        {shortDate(date, true)}
                      </>
                    ) : wedding && field === "departure" ? `${countNights(wedding.nights)} later` : "Select date"}
                    </span>
                    {/* A full date needs the icon's room on a phone. */}
                    {!(wedding && field === "departure") && (
                      <span className={date ? "max-[399px]:hidden" : ""}>
                        <CalendarIcon />
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
          {!wedding && (
            <p className="mt-3 text-sm text-[#57534e]">
              {flexibleDates ? (
                "Inquire for monthly, seasonal, or annual rates."
              ) : (
                <button
                  type="button"
                  onClick={() => setDateMode(true)}
                  className={`${textButtonClass} -my-3 text-left`}
                >
                  Inquire for monthly, seasonal, or annual rates
                </button>
              )}
            </p>
          )}
        </div>

        {!flexibleDates && calendarOpen && today && (
          <div
            ref={calendarRef}
            id="stay-calendar"
            className="contact-reveal [animation-duration:160ms]! -mx-3 mt-4 scroll-mb-3 scroll-mt-44 border border-[#e0d6c6] bg-white pb-1.5 pt-4 min-[360px]:px-1 min-[480px]:mx-0 md:px-6 md:pt-5 min-[960px]:col-span-2"
          >
            <StayCalendar
              key={wedding?.label ?? "stay"}
              pack={wedding}
              eventGuests={eventGuestCount}
              today={today}
              booked={booked}
              checkIn={checkIn}
              checkOut={checkOut}
              editing={editing}
              onSelect={(from, to) => selectDates(from, to)}
              priceFor={calendarPrice}
              offDayHelp={wedding && formData.weddingChoice === "ceremony" ? ceremonyOffDay : undefined}
              actions={
                <>
                  {checkIn && (
                    <button
                      type="button"
                      onClick={() => {
                        selectDates("", "");
                        // This button is about to go. Keep the keyboard in the calendar.
                        calendarRef.current?.querySelector<HTMLButtonElement>('[data-day][tabindex="0"]')?.focus({ preventScroll: true });
                      }}
                      className={textButtonClass}
                    >
                      Clear
                    </button>
                  )}
                  {checkIn && (checkOut || isDayEvent) ? (
                    <button
                      type="button"
                      onClick={closeCalendar}
                      className="min-h-[44px] cursor-pointer rounded-full bg-[#1f1b17] px-5 text-sm sm:px-6 font-medium text-white transition hover:bg-black active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17]"
                    >
                      Done
                    </button>
                  ) : (
                    <button type="button" onClick={closeCalendar} className={textButtonClass}>
                      Close
                    </button>
                  )}
                </>
              }
            />
          </div>
        )}
      </section>

      {!isDayEvent && (
      <section aria-labelledby="guests-label" className={rowClass}>
        <h2 id="guests-label" className={`${headingClass} min-[960px]:pt-[7px]`}>
          Overnight guests
        </h2>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-1 max-[959px]:mt-1 max-[479px]:justify-between max-[479px]:gap-x-4">
          <div role="group" aria-labelledby="guests-label" className="flex items-center gap-1">
            <button type="button" aria-label="Remove a guest" disabled={guests <= 1} onClick={() => setGuests(guests - 1)} className={stepperClass}>
              −
            </button>
            <output aria-live="polite" className="w-10 text-center text-lg font-medium tabular-nums text-[#1f1b17]">
              {guests}
            </output>
            <button type="button" aria-label="Add a guest" disabled={guests >= maxGuests} onClick={() => setGuests(guests + 1)} className={stepperClass}>
              +
            </button>
          </div>
          <CheckChoice name="hasPet" checked={formData.hasPet} onChange={handleChange}>
            <span>Bringing a pet</span>
            {hasPet && <span className="text-sm text-[#57534e]">{formatMoney(FEES.petPerStay)} per stay</span>}
          </CheckChoice>
          {(guests >= maxGuests || (!wedding && guests > FEES.guestsIncluded)) && (
            <p className="mt-1 w-full text-sm text-[#57534e]">
              {!wedding && `${formatMoney(FEES.extraGuestPerNight)} a night each after ${FEES.guestsIncluded}. `}
              {guests >= maxGuests && `Up to ${maxGuests} guests.`}
            </p>
          )}
        </div>
      </section>
      )}

      {quote && (
        <section aria-label="Estimate" className={`${panelClass} contact-reveal mt-6 pb-4 pt-5 sm:pb-5 sm:pt-6 md:mt-8`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className={headingClass}>Estimate</h2>
            <p className="whitespace-nowrap text-[2.25rem] leading-none lining-nums tabular-nums text-[#1f1b17] [font-family:var(--font-heading)] sm:text-[2.75rem]">
              {wedding?.startingAt && <span className="mr-2 text-lg">From</span>}
              {formatMoney(quote.total)}
            </p>
          </div>
          <p className="mt-1 text-pretty text-[15px] text-[#57534e]">
            {wedding?.label ?? countNights(quote.nights)}{pricesExtraGuests && ` for ${eventGuestCount} guests`}, before taxes. We confirm the final price.
          </p>
          {wedding ? (
            // Always open: these lines explain why the total is more than the price in the package list.
            <div className="mt-4 border-t border-[#dccdb0] pt-3.5">
              <ul className="space-y-1.5 text-[15px] text-[#1f1b17]">
                {quote.lines.map((line, index) => (
                  <li key={line.label} className="flex justify-between gap-4">
                    <span>{line.label}</span>
                    <span className="tabular-nums">{`${index > 0 ? "+" : ""}${formatMoney(line.amount)}`}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-[#57534e]">{WEDDING_ESTIMATE_EXTRAS_NOTE}</p>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 border-t border-[#dccdb0] pt-1.5">
              <details className="group text-[15px] text-[#44403c] open:w-full">
                <DetailsSummary>View price details</DetailsSummary>
                <ul className="space-y-2 pb-3 pt-1">
                  {quote.lines.map((line) => (
                    <li key={line.label} className="flex justify-between gap-4">
                      <span>{line.label}</span>
                      <span className="tabular-nums">
                        {line.amount < 0 ? `−${formatMoney(-line.amount)}` : formatMoney(line.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
              {weekQuote && (
                <button type="button" onClick={() => {
                  selectDates(checkIn, addDays(checkIn, 7));
                  closeCalendar();
                }} className={`${textButtonClass} text-left`}>
                  {`Make it seven nights for ${formatMoney(weekQuote.total)}`}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      <div className="flex flex-col items-center gap-2.5 pt-7">
        <button type="submit" className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[220px]`}>
          Continue
        </button>
        <p className="text-center text-sm text-[#57534e]">
          {checkIn || flexibleDates ? "Nothing is due today." : "Your dates can be decided later."}
        </p>
      </div>
    </div>
  );

  const purposeLabel = PURPOSES.find((purpose) => purpose.value === eventType)?.label ?? eventType;
  const recap = [
    [wedding ? "Celebration" : "Occasion", wedding?.label ?? purposeLabel],
    [
      isDayEvent ? "Date" : "Dates",
      flexibleDates
        ? !wedding && formData.customDuration ? `${formData.customDuration}, ${formData.flexibleMonth}` : formData.flexibleMonth
        : isDayEvent && checkIn
          ? shortDate(checkIn, true)
          : checkIn && checkOut
            ? `${shortDate(checkIn, checkIn.slice(0, 4) !== checkOut.slice(0, 4))} to ${shortDate(checkOut, true)}`
            : checkIn
              ? `Arriving ${shortDate(checkIn, true)}`
              : "To be decided",
    ],
    ...(isDayEvent ? [] : [["Guests", `${guests} overnight`]]),
    ...(quote ? [["Estimate before taxes", quoteTotal]] : []),
  ];

  const detailsStep = (
    <div className="contact-reveal space-y-6">
      <div className="text-center">
        <h1 ref={headingRef} tabIndex={-1} className={titleClass}>
          Where can we reach you?
        </h1>
      </div>

        <div className={`${panelClass} !mt-7 flex flex-col gap-x-8 gap-y-1 pb-2 pt-4 sm:flex-row sm:items-center sm:justify-between sm:py-4 md:!mt-8`}>
          <dl className="min-w-0 max-sm:space-y-2 sm:max-[959px]:grid sm:max-[959px]:grid-cols-[auto_1fr] sm:max-[959px]:gap-x-12 sm:max-[959px]:gap-y-3 min-[960px]:flex min-[960px]:gap-x-9">
            {recap.map(([term, detail]) => (
              <div key={term} className="flex min-w-0 items-baseline justify-between gap-4 sm:block">
                <dt className={labelClass}>{term}</dt>
                <dd className="min-w-0 break-words text-right text-[15px] tabular-nums text-[#1f1b17] sm:mt-0.5 sm:text-left sm:text-base">{detail}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => goToStep(1)} className={`${textButtonClass} shrink-0 self-start sm:self-center`}>
            {wedding ? "Edit details" : "Edit stay"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="name" className={labelClass}>
              Full name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone <span className="font-normal text-[#57534e]">(optional)</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="requirements" className={labelClass}>
            Anything we should know? <span className="font-normal text-[#57534e]">(optional)</span>
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={2}
            placeholder={eventType === "Corporate Retreat" ? "Your team, your agenda, any daytime guests" : "Your group, the occasion, any special requests"}
            value={formData.requirements}
            onChange={handleChange}
            className={`${inputClass} min-h-[84px] resize-y supports-[field-sizing:content]:resize-none [field-sizing:content]`}
          />
        </div>

        {wedding && (
          <CheckChoice name="wantsTour" checked={formData.wantsTour} onChange={handleChange}>
            <span>I’d like a private tour of the estate</span>
          </CheckChoice>
        )}

        {/* Error Feedback */}
        {status.error && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-900"
          >
            <p className="font-medium">Unable to submit inquiry</p>
            <p className="mt-0.5 text-red-800">{status.error}</p>
            <p className="mt-1 text-red-800">
              You can also email us at{" "}
              <a href="mailto:admin@lemelsoncapital.com" className="font-medium">
                <span className="underline underline-offset-4">admin@lemelsoncapital.com</span>
              </a>
            </p>
          </div>
        )}

        {/* Submit Action */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <button type="submit" disabled={status.submitting} className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[220px]`}>
            {status.submitting ? (
              <>
                <svg className="h-4 w-4 animate-spin text-stone-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Sending...</span>
              </>
            ) : (
              <span>{quote ? "Request these dates" : "Send inquiry"}</span>
            )}
          </button>
          <p className="text-center text-sm leading-relaxed text-[#57534e]">
            <span className="block text-balance">Nothing is due today. We will write to confirm availability.</span>
            <span className="block text-balance">A refundable security deposit may be required 30 days prior to check-in.</span>
          </p>
        </div>
    </div>
  );

  return (
    <form
      ref={sheetRef}
      // Enter in a first-step field moves on; only the second step ever sends.
      onSubmit={
        step === 1
          ? (event) => {
              event.preventDefault();
              goToStep(2);
            }
          : handleSubmit
      }
      onFocus={trackFormStart}
      className="scroll-mt-28"
    >
      {step === 1 ? stayStep : detailsStep}
    </form>
  );
}
