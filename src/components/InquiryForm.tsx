"use client";

import { useEffect, useRef, useState } from "react";
import { StayCalendar } from "@/components/booking/StayCalendar";
import { BOOKED_NIGHTS, FEES, MAX_OVERNIGHT_GUESTS, type NightRange } from "@/data/rates";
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
  lowestRate,
  nightsBetween,
  quoteStay,
} from "@/lib/booking";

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
  requirements: "",
};

/** Purposes whose price is more than the stay itself. */
const QUOTED_SEPARATELY = ["Wedding", "Corporate Retreat", "Other Event"];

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

const labelClass = "block text-sm font-medium leading-snug text-[#1f1b17]";
const inputClass =
  "w-full min-h-[44px] rounded-xl border border-[#d6cec2] bg-white px-3.5 py-2 text-base md:text-sm text-[#1f1b17] placeholder:text-stone-400 transition-colors duration-150 hover:border-[#b5aa99] focus-visible:border-[#1f1b17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f1b17]/15";
const cardClass = "rounded-2xl border border-[#e5ddd0] bg-[#fdfbf7]";
const headingClass = "text-xl font-normal leading-tight text-[#1f1b17] md:text-2xl";
const primaryButtonClass =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#111111] px-7 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer";
const textButtonClass =
  "min-h-[44px] cursor-pointer text-sm font-medium text-[#1f1b17] underline decoration-[#d2c4a3] underline-offset-4 transition hover:text-[#6f5a2e]";

const shortDate = (iso: string) => formatDate(iso, { month: "short", day: "numeric" });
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
  const [booked, setBooked] = useState<NightRange[]>(BOOKED_NIGHTS);
  const [showBar, setShowBar] = useState(false);

  const hasStartedRef = useRef(false);
  const calendarRef = useRef<HTMLElement>(null);
  const totalRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const { checkIn, checkOut, flexibleDates, guests, hasPet, eventType } = formData;
  const quote = !flexibleDates && checkIn && checkOut ? quoteStay(checkIn, checkOut, guests, hasPet) : null;
  const isEvent = QUOTED_SEPARATELY.includes(eventType);
  const canExtendToWeek =
    quote !== null && quote.nights >= 5 && quote.nights < 7 && nightsBetween(checkIn, latestCheckOut(checkIn, booked)) >= 7;

  useEffect(() => {
    setToday(estateToday());
    fetch("/api/availability")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (Array.isArray(data?.booked)) setBooked(data.booked);
      })
      .catch(() => {
        // Keep the saved dates.
      });
  }, []);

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

  // Phones and tablets: keep the total in reach while neither it nor the form is on screen.
  const hasQuote = quote !== null;
  useEffect(() => {
    if (!hasQuote) {
      setShowBar(false);
      return;
    }
    const update = () => {
      const total = totalRef.current?.getBoundingClientRect();
      const details = detailsRef.current?.getBoundingClientRect();
      if (!total || !details) return;
      const totalVisible = total.top < window.innerHeight && total.bottom > 0;
      setShowBar(!totalVisible && details.top > window.innerHeight - 80);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [hasQuote, checkIn, checkOut]);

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
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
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
    setFormData((prev) => ({ ...prev, flexibleDates: flexible }));
    captureEvent("inquiry_date_mode_toggled", {
      date_mode: flexible ? "flexible" : "specific",
      source_page: window.location.pathname,
    });
  };

  const selectDates = (nextIn: string, nextOut: string) => {
    trackFormStart();
    setFormData((prev) => ({ ...prev, checkIn: nextIn, checkOut: nextOut }));
    if (nextIn && nextOut) {
      captureEvent("inquiry_dates_selected", {
        check_in: nextIn,
        check_out: nextOut,
        nights: nightsBetween(nextIn, nextOut),
        estimate: quoteStay(nextIn, nextOut, guests, hasPet)?.total ?? null,
        source_page: window.location.pathname,
      });
    }
  };

  const setGuests = (next: number) => {
    trackFormStart();
    setFormData((prev) => ({ ...prev, guests: Math.min(MAX_OVERNIGHT_GUESTS, Math.max(1, next)) }));
  };

  const goToDetails = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detailsRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  };

  const stayLength = formData.customDuration || "Flexible Stay";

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
          "Email": formData.email,
          "Phone": formData.phone || "Not Provided",
          "Date Type": flexibleDates ? "Flexible" : "Specific Dates",
          "Requested Stay": flexibleDates
            ? `${stayLength} in ${formData.flexibleMonth}`
            : `${checkIn || "Not Selected"} to ${checkOut || "Not Selected"}`,
          "Guests": `${guests} overnight`,
          ...(isEvent && { "Event Guests": formData.eventGuests || "Not Specified" }),
          "Pet": hasPet ? "Yes" : "No",
          "Stay Purpose": eventType,
          "Estimate Shown": quote
            ? `${formatMoney(quote.total)} before taxes (${quote.lines.map((line) => `${line.label}: ${formatMoney(line.amount)}`).join("; ")})`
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
      : checkIn && checkOut
        ? `${longDate(checkIn)} to ${longDate(checkOut)}`
        : "To be coordinated";
    return (
      <div
        ref={successRef}
        role="status"
        aria-live="polite"
        className={`${cardClass} mx-auto max-w-3xl scroll-mt-28 p-6 text-center sm:p-10 md:p-12`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f2e8da] text-[#6f5a2e]">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor" className="h-6 w-6" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h2 className="mt-5 text-2xl font-normal text-[#1f1b17] tracking-tight sm:text-3xl">
          Inquiry received
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-[#44403c] leading-relaxed">
          Thank you, <span data-ph-mask className="font-medium text-[#1f1b17]">{formData.name}</span>. We have received your stay request.
          A member of our team will contact you at <span data-ph-mask className="font-medium text-[#1f1b17]">{formData.email}</span> to confirm availability.
        </p>

        {/* Summary Details */}
        <div className="mx-auto mt-7 max-w-md rounded-xl border border-[#e8e1d5] bg-white p-5 text-left">
          <p className="border-b border-[#efe9df] pb-2.5 text-xs font-medium text-[#6f5a2e]">
            Inquiry summary
          </p>
          <div className="mt-3 space-y-2.5 text-sm text-[#44403c]">
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Dates</span>
              <span className="text-right font-medium text-[#1f1b17]">{dates}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Guests &amp; purpose</span>
              <span className="text-right font-medium text-[#1f1b17]">
                {guests} {guests === 1 ? "guest" : "guests"} – {eventType}
              </span>
            </div>
            {quote && (
              <div className="flex justify-between gap-4">
                <span className="text-stone-500">Estimate before taxes</span>
                <span className="text-right font-medium tabular-nums text-[#1f1b17]">{formatMoney(quote.total)}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData(EMPTY_FORM);
            hasStartedRef.current = false;
            setStatus({ submitting: false, succeeded: false, error: null });
          }}
          className={`${textButtonClass} mt-5`}
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  const modeButton = (flexible: boolean, text: string) => (
    <button
      type="button"
      aria-pressed={flexibleDates === flexible}
      onClick={() => setDateMode(flexible)}
      className={`min-h-[44px] flex-1 cursor-pointer whitespace-nowrap rounded-full px-5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] ${
        flexibleDates === flexible ? "bg-[#1f1b17] text-white" : "text-[#44403c] hover:text-[#1f1b17]"
      }`}
    >
      {text}
    </button>
  );

  const stepperClass =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#d6cec2] bg-white text-lg leading-none text-[#1f1b17] transition hover:border-[#1f1b17] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#d6cec2]";

  return (
    <form
      onSubmit={handleSubmit}
      onFocus={trackFormStart}
      className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6"
    >
      {/* Dates */}
      <section ref={calendarRef} aria-labelledby="dates-heading" className={`${cardClass} -mx-3 scroll-mt-24 px-2 py-5 sm:mx-0 sm:p-6 lg:col-start-1`}>
        <div className="flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:justify-between sm:px-0">
          <h2 id="dates-heading" className={headingClass}>
            {flexibleDates ? "When would you like to come?" : "Choose your dates"}
          </h2>
          <div className="flex rounded-full bg-[#f2e8da] p-1">
            {modeButton(false, "Exact dates")}
            {modeButton(true, "I’m flexible")}
          </div>
        </div>

        {flexibleDates ? (
          <div className="mt-5 grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:px-0">
            <div className="space-y-1">
              <label htmlFor="customDuration" className={labelClass}>
                Length of stay
              </label>
              <input
                type="text"
                id="customDuration"
                name="customDuration"
                placeholder="e.g. 1 week, 10 days"
                value={formData.customDuration}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="flexibleMonth" className={labelClass}>
                Target timeframe
              </label>
              <div className="relative">
                <select
                  id="flexibleMonth"
                  name="flexibleMonth"
                  value={formData.flexibleMonth}
                  onChange={handleChange}
                  className={`${inputClass} appearance-none pr-10`}
                >
                  <option value="Anytime">Anytime / Flexible</option>
                  {FLEXIBLE_SEASONS.filter((season) => season.ends >= today).map((season) => (
                    <option key={season.value} value={season.value}>
                      {season.value} ({season.months})
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
          </div>
        ) : (
          <>
            <p aria-live="polite" className="mb-4 mt-2 px-2 text-sm text-[#57534e] sm:px-0">
              {checkIn && checkOut
                ? `${longDate(checkIn)} to ${longDate(checkOut)}, ${countNights(nightsBetween(checkIn, checkOut))}`
                : checkIn
                  ? `Arriving ${shortDate(checkIn)}. Now choose your check-out date.`
                  : "Nightly rates shown. Choose your check-in date."}
            </p>
            {today ? (
              <StayCalendar today={today} booked={booked} checkIn={checkIn} checkOut={checkOut} onSelect={selectDates} />
            ) : (
              <div className="flex min-h-[444px] items-center justify-center text-sm text-stone-500">
                Loading the calendar…
                <noscript> Turn on JavaScript to see rates, or email us your dates.</noscript>
              </div>
            )}
            <div className="mt-3 flex min-h-[44px] items-center justify-between gap-4 px-2 text-sm text-[#57534e] sm:px-0">
              <span>Crossed-out dates are booked.</span>
              {checkIn && (
                <button type="button" onClick={() => selectDates("", "")} className={textButtonClass}>
                  Clear dates
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {/* Estimate */}
      <aside aria-labelledby="estimate-heading" className={`${cardClass} -mx-3 p-5 sm:mx-0 sm:p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1`}>
        <h2 id="estimate-heading" className={headingClass}>
          Your stay
        </h2>

        {!flexibleDates && (
          <dl className="mt-4 grid grid-cols-2 gap-2">
            {[
              ["Check-in", checkIn],
              ["Check-out", checkOut],
            ].map(([term, date]) => (
              <div key={term} className="rounded-xl bg-[#f8f3ea] px-3.5 py-2.5">
                <dt className="text-[13px] text-[#6f5a2e]">{term}</dt>
                <dd className={`text-sm font-medium ${date ? "text-[#1f1b17]" : "text-stone-600"}`}>
                  {date ? formatDate(date, { month: "short", day: "numeric", year: "numeric" }) : "Add date"}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <p id="guests-label" className={labelClass}>
              Overnight guests
            </p>
            <p className="mt-0.5 text-[13px] leading-snug text-[#57534e]">
              {formatMoney(FEES.extraGuestPerNight)} a night each after {FEES.guestsIncluded}
            </p>
          </div>
          <div role="group" aria-labelledby="guests-label" className="flex items-center gap-1">
            <button type="button" aria-label="Remove a guest" disabled={guests <= 1} onClick={() => setGuests(guests - 1)} className={stepperClass}>
              −
            </button>
            <output aria-live="polite" className="w-8 text-center text-base font-medium tabular-nums text-[#1f1b17]">
              {guests}
            </output>
            <button type="button" aria-label="Add a guest" disabled={guests >= MAX_OVERNIGHT_GUESTS} onClick={() => setGuests(guests + 1)} className={stepperClass}>
              +
            </button>
          </div>
        </div>

        <label className="mt-2 flex min-h-[44px] cursor-pointer select-none items-center gap-2.5 text-sm text-[#1f1b17]">
          <input
            type="checkbox"
            name="hasPet"
            checked={hasPet}
            onChange={handleChange}
            className="h-4 w-4 cursor-pointer accent-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17]"
          />
          <span>Bringing a pet</span>
          <span className="ml-auto text-[#57534e]">{formatMoney(FEES.petPerStay)} per stay</span>
        </label>

        <div ref={totalRef} className="mt-3 border-t border-[#e8e1d5] pt-4">
          {quote ? (
            <>
              <ul className="space-y-2 text-sm text-[#44403c]">
                {quote.lines.map((line) => (
                  <li key={line.label} className="flex justify-between gap-4">
                    <span>{line.label}</span>
                    <span className={`tabular-nums ${line.amount < 0 ? "font-medium text-[#6f5a2e]" : ""}`}>
                      {line.amount < 0 ? `−${formatMoney(-line.amount)}` : formatMoney(line.amount)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium text-[#1f1b17]">Estimated total</span>
                <span className="text-3xl lining-nums tabular-nums text-[#1f1b17]" style={{ fontFamily: "var(--font-heading)" }}>
                  {formatMoney(quote.total)}
                </span>
              </p>
              <p className="mt-1 text-[13px] text-[#57534e]">Before taxes. We confirm the final price.</p>
              {canExtendToWeek && (
                <button type="button" onClick={() => selectDates(checkIn, addDays(checkIn, 7))} className={`${textButtonClass} mt-1 text-left`}>
                  Stay 7 nights for 10% off the nightly rate
                </button>
              )}
            </>
          ) : (
            <p className="text-sm text-[#44403c]">
              {today && (
                <>
                  <span className="block text-base font-medium text-[#1f1b17]">From {formatMoney(lowestRate(today))} a night</span>
                </>
              )}
              {flexibleDates
                ? "Send your rough dates and we’ll suggest options with prices."
                : "Choose your dates to see the total, including fees."}
            </p>
          )}
          <p className="mt-3 rounded-xl bg-[#f8f3ea] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#44403c]">
            Weddings and special events are priced differently from the nightly rates. Special pricing is available upon request.
            {isEvent && " Any figure here covers the overnight stay only."}
          </p>
        </div>

        {(quote || flexibleDates) && (
          <button type="button" onClick={goToDetails} className={`${primaryButtonClass} mt-4 w-full`}>
            Continue
          </button>
        )}
      </aside>

      {/* Details */}
      <section ref={detailsRef} aria-labelledby="details-heading" className={`${cardClass} -mx-3 scroll-mt-24 space-y-4 p-5 sm:mx-0 sm:p-6 lg:col-start-1`}>
        <h2 id="details-heading" className={headingClass}>
          Your details
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="name" className={labelClass}>
              Full name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              id="name"
              name="name"
              required
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className={labelClass}>
              Email address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="phone" className={labelClass}>
              Phone <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="(555) 000-0000"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="eventType" className={labelClass}>
              Purpose of stay
            </label>
            <div className="relative">
              <select id="eventType" name="eventType" value={eventType} onChange={handleChange} className={`${inputClass} appearance-none pr-10`}>
                <option value="Vacation">Vacation / Stay</option>
                <option value="Wedding">Wedding</option>
                <option value="Corporate Retreat">Corporate Retreat</option>
                <option value="Family Gathering">Family Gathering</option>
                <option value="Other Event">Other Event</option>
              </select>
              <SelectChevron />
            </div>
          </div>
        </div>

        {isEvent && (
          <div className="space-y-1">
            <label htmlFor="eventGuests" className={labelClass}>
              Total event guests <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              id="eventGuests"
              name="eventGuests"
              placeholder="e.g. 80"
              value={formData.eventGuests}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="requirements" className={labelClass}>
            Anything we should know? <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={3}
            placeholder="Tell us about your group or any special requests"
            value={formData.requirements}
            onChange={handleChange}
            className={`${inputClass} min-h-[88px] resize-y`}
          />
        </div>

        {/* Error Feedback */}
        {status.error && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-900"
          >
            <p className="font-medium">Unable to submit inquiry</p>
            <p className="mt-0.5 text-red-800">{status.error}</p>
          </div>
        )}

        {/* Submit Action */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
          <button type="submit" disabled={status.submitting} className={`${primaryButtonClass} w-full sm:w-auto`}>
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
          <p className="text-center text-[13px] text-[#57534e] sm:text-left">No payment now. We reply to confirm availability.</p>
        </div>
      </section>

      {/* Phone and tablet total bar */}
      {quote && showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d2c4a3] bg-[#fdfbf7] px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
            <p className="min-w-0">
              <span className="block text-lg font-semibold leading-tight tabular-nums text-[#1f1b17]">{formatMoney(quote.total)}</span>
              <span className="block text-[13px] text-[#57534e]">
                {shortDate(checkIn)} – {shortDate(checkOut)}, before taxes
              </span>
            </p>
            <button type="button" onClick={goToDetails} className={`${primaryButtonClass} shrink-0 max-[359px]:px-5`}>
              Continue
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
