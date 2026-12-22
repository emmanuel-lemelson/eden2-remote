"use client";

import { useRef, useState } from "react";
import { captureEvent } from "@/lib/analytics";

interface InquiryFormProps {
  endpoint?: string;
}

export function InquiryForm({ endpoint = "https://formspree.io/f/mlgvzjrj" }: InquiryFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    flexibleDates: false,
    flexibleLength: "1 Week",
    customDuration: "",
    flexibleMonth: "Anytime",
    guests: "",
    eventType: "Vacation",
    requirements: "",
  });

  const [status, setStatus] = useState<{
    submitting: boolean;
    succeeded: boolean;
    error: string | null;
  }>({
    submitting: false,
    succeeded: false,
    error: null,
  });

  const hasStartedRef = useRef(false);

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
      if (name === "flexibleDates") {
        captureEvent("inquiry_date_mode_toggled", {
          date_mode: checked ? "flexible" : "specific",
          source_page: window.location.pathname,
        });
      }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ submitting: true, succeeded: false, error: null });

    const stayLength = formData.customDuration || "Flexible Stay";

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
          "Date Type": formData.flexibleDates ? "Flexible" : "Specific Dates",
          "Requested Stay": formData.flexibleDates
            ? `${stayLength} in ${formData.flexibleMonth}`
            : `${formData.checkIn || "Not Selected"} to ${formData.checkOut || "Not Selected"}`,
          "Guests": formData.guests || "Not Specified",
          "Stay Purpose": formData.eventType,
          "Notes": formData.requirements || "None",
        }),
      });

      if (response.ok) {
        setStatus({ submitting: false, succeeded: true, error: null });
        captureEvent("inquiry_submitted", {
          event_type: formData.eventType,
          date_mode: formData.flexibleDates ? "flexible" : "specific",
          guests: formData.guests || "unspecified",
          flexible_month: formData.flexibleDates ? formData.flexibleMonth : null,
          stay_length: formData.flexibleDates ? stayLength : null,
          check_in: !formData.flexibleDates ? formData.checkIn || null : null,
          check_out: !formData.flexibleDates ? formData.checkOut || null : null,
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
          event_type: formData.eventType,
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
        event_type: formData.eventType,
        source_page: window.location.pathname,
      });
    }
  };

  const stayLengthText = formData.customDuration || "Flexible Duration";

  if (status.succeeded) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#e5ddd0] bg-[#fdfbf7] p-6 text-center sm:p-10 md:p-12"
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
              <span className="text-right font-medium text-[#1f1b17]">
                {formData.flexibleDates
                  ? `Flexible: ${stayLengthText} in ${formData.flexibleMonth}`
                  : formData.checkIn && formData.checkOut
                    ? `${formData.checkIn} to ${formData.checkOut}`
                    : "To be coordinated"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Guests &amp; purpose</span>
              <span className="text-right font-medium text-[#1f1b17]">
                {formData.guests || "Unspecified"} Guests – {formData.eventType}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              name: "",
              email: "",
              phone: "",
              checkIn: "",
              checkOut: "",
              flexibleDates: false,
              flexibleLength: "1 Week",
              customDuration: "",
              flexibleMonth: "Anytime",
              guests: "",
              eventType: "Vacation",
              requirements: "",
            });
            hasStartedRef.current = false;
            setStatus({ submitting: false, succeeded: false, error: null });
          }}
          className="mt-7 inline-flex items-center text-sm font-medium text-[#1f1b17] underline decoration-[#d2c4a3] underline-offset-4 transition hover:text-[#6f5a2e] cursor-pointer"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  const labelClass =
    "block text-sm font-medium leading-snug text-[#1f1b17]";
  const inputClass =
    "w-full min-h-[44px] sm:min-h-[42px] rounded-xl border border-[#d6cec2] bg-white px-3.5 py-2 text-base md:text-sm text-[#1f1b17] placeholder:text-stone-400 transition-colors duration-150 hover:border-[#b5aa99] focus-visible:border-[#1f1b17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f1b17]/15";

  return (
    <div className="rounded-2xl border border-[#e5ddd0] bg-[#fdfbf7] p-5 sm:p-6 md:p-7">
      <form onSubmit={handleSubmit} onFocus={trackFormStart} className="space-y-4">
        {/* Row 1: Name & Email */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="name" className={labelClass}>
              Full name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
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
        </div>

        {/* Row 2: Phone, Purpose, Guests */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              Purpose of stay <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <div className="relative">
              <select
                id="eventType"
                name="eventType"
                required
                value={formData.eventType}
                onChange={handleChange}
                className={`${inputClass} appearance-none pr-10`}
              >
                <option value="Vacation">Vacation / Stay</option>
                <option value="Wedding">Wedding</option>
                <option value="Corporate Retreat">Corporate Retreat</option>
                <option value="Family Gathering">Family Gathering</option>
                <option value="Other Event">Other Event</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="guests" className={labelClass}>
              Total guests
            </label>
            <input
              type="text"
              id="guests"
              name="guests"
              placeholder="e.g. 12"
              value={formData.guests}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        {/* Row 3: Requested Stay */}
        <div className="border-t border-[#e8e1d5] pt-4">
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2.5 text-sm font-medium text-[#6f5a2e]">
              Requested stay
            </legend>

            {!formData.flexibleDates ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="checkIn" className={labelClass}>
                    Check-in date
                  </label>
                  <input
                    type="date"
                    id="checkIn"
                    name="checkIn"
                    value={formData.checkIn}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkOut" className={labelClass}>
                    Check-out date
                  </label>
                  <input
                    type="date"
                    id="checkOut"
                    name="checkOut"
                    value={formData.checkOut}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      <option value="Winter 2026–2027">Winter 2026–2027 (Dec – Feb)</option>
                      <option value="Spring 2027">Spring 2027 (Mar – May)</option>
                      <option value="Summer 2027">Summer 2027 (June – Aug)</option>
                      <option value="Autumn 2027">Autumn 2027 (Sept – Nov)</option>
                      <option value="Winter 2027–2028">Winter 2027–2028 (Dec – Feb)</option>
                    </select>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-500"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-2.5">
              <label
                htmlFor="flexibleDates"
                className="inline-flex min-h-[28px] cursor-pointer select-none items-center gap-2 text-sm text-[#44403c] transition hover:text-[#1f1b17]"
              >
                <input
                  type="checkbox"
                  id="flexibleDates"
                  name="flexibleDates"
                  checked={formData.flexibleDates}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-[#c6bcb0] accent-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] cursor-pointer"
                />
                <span>My dates are flexible</span>
              </label>
            </div>
          </fieldset>
        </div>

        {/* Row 4: Planning Details / Notes */}
        <div className="space-y-1 border-t border-[#e8e1d5] pt-4">
          <label htmlFor="requirements" className={labelClass}>
            How can we help? <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <textarea
            id="requirements"
            name="requirements"
            required
            rows={3}
            placeholder="Tell us about your group, dates, or any special requests..."
            value={formData.requirements}
            onChange={handleChange}
            className="w-full min-h-[88px] resize-y rounded-xl border border-[#d6cec2] bg-white px-3.5 py-2.5 text-base md:text-sm text-[#1f1b17] placeholder:text-stone-400 transition-colors duration-150 hover:border-[#b5aa99] focus-visible:border-[#1f1b17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f1b17]/15"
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
        <div className="pt-1">
          <button
            type="submit"
            disabled={status.submitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-7 py-2.5 text-sm font-medium !text-white transition duration-200 hover:bg-stone-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto cursor-pointer"
          >
            {status.submitting ? (
              <>
                <svg className="h-4 w-4 animate-spin text-stone-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Sending...</span>
              </>
            ) : (
              <span>Send inquiry</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
