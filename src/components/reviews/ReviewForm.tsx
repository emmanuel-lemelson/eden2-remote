"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TextChoices } from "@/components/forms/choices";
import {
  headingClass,
  inputClass,
  labelClass,
  panelClass,
  primaryButtonClass,
  rowClass,
  textButtonClass,
  titleClass,
} from "@/components/forms/styles";
import { captureEvent } from "@/lib/analytics";

/** Reviews go to the same Formspree form, and so the same inbox, as inquiries. */
const ENDPOINT = "https://formspree.io/f/mlgvzjrj";

const RATING_WORDS = ["Disappointing", "Fair", "Good", "Wonderful", "Exceptional"];

const DETAILS = [
  { key: "cleanliness", label: "Cleanliness", hint: "How the house was presented" },
  { key: "accuracy", label: "Accuracy", hint: "True to the photos and description" },
  { key: "arrival", label: "Arrival", hint: "Finding us and settling in" },
  { key: "communication", label: "Communication", hint: "Our care before and during your stay" },
  { key: "location", label: "Location", hint: "Stowe and the setting" },
  { key: "value", label: "Value", hint: "What you received for the price" },
] as const;

type DetailKey = (typeof DETAILS)[number]["key"];

const OCCASIONS = ["Vacation", "Family gathering", "Wedding", "Retreat", "Holiday"].map((value) => ({
  value,
  label: value,
}));

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const EMPTY_FORM = {
  rating: 0,
  details: {} as Partial<Record<DetailKey, number>>,
  title: "",
  review: "",
  privateNote: "",
  month: "",
  year: "",
  occasion: "",
  party: "",
  name: "",
  location: "",
  email: "",
  consent: false,
  /** Left empty by people. Bots fill it, and Formspree then drops the message. */
  website: "",
};

const STAR_PATH =
  "M12 2.25l2.35 6.36 6.9.22-5.38 4.26 1.89 6.66-5.76-3.67-5.76 3.67 1.89-6.66-5.38-4.26 6.9-.22L12 2.25z";

/** Five stars that behave as one group of radio buttons. */
function Stars({
  name,
  value,
  onChange,
  labelledBy,
  size,
  required,
}: {
  name: string;
  value: number;
  onChange: (value: number) => void;
  labelledBy: string;
  size: "large" | "small";
  required?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex" onMouseLeave={() => setHovered(0)}>
      {RATING_WORDS.map((word, index) => {
        const star = index + 1;
        return (
          <label
            key={word}
            onMouseEnter={() => setHovered(star)}
            className={`relative flex cursor-pointer items-center justify-center ${size === "large" ? "h-14 w-12 sm:w-14" : "h-11 w-9"}`}
          >
            <input
              type="radio"
              name={name}
              value={star}
              required={required}
              checked={value === star}
              onChange={() => onChange(star)}
              aria-label={`${star} of 5, ${word}`}
              className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full"
            />
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              strokeWidth="1"
              strokeLinejoin="round"
              className={`pointer-events-none transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1f1b17] ${size === "large" ? "h-9 w-9 sm:h-10 sm:w-10" : "h-5 w-5"} ${star <= shown ? "fill-[#c2a060] stroke-[#c2a060]" : "fill-transparent stroke-[#a89c8a]"}`}
            >
              <path d={STAR_PATH} />
            </svg>
          </label>
        );
      })}
    </div>
  );
}

const Optional = () => <span className="font-normal text-[#57534e]">(optional)</span>;

export function ReviewForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [years, setYears] = useState<number[]>([]);
  const [status, setStatus] = useState<{ sending: boolean; sent: boolean; error: boolean }>({
    sending: false,
    sent: false,
    error: false,
  });
  const successRef = useRef<HTMLDivElement>(null);

  // Read the date in the browser: the page itself is built ahead of time.
  useEffect(() => {
    const now = new Date().getFullYear();
    setYears([now, now - 1, now - 2]);
  }, []);

  useEffect(() => {
    if (status.sent) successRef.current?.scrollIntoView({ block: "start" });
  }, [status.sent]);

  const set = <K extends keyof typeof EMPTY_FORM>(key: K, value: (typeof EMPTY_FORM)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    const checked = event.target instanceof HTMLInputElement && event.target.type === "checkbox" ? event.target.checked : undefined;
    setForm((prev) => ({ ...prev, [name]: checked ?? value }));
  };

  // A stay that has not happened yet cannot be reviewed.
  const today = new Date();
  const months = Number(form.year) === today.getFullYear() ? MONTHS.slice(0, today.getMonth() + 1) : MONTHS;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus({ sending: true, sent: false, error: false });

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Guest review to approve: ${form.rating} of 5 from ${form.name}`,
          _gotcha: form.website,
          "Overall Rating": `${form.rating} of 5 (${RATING_WORDS[form.rating - 1]})`,
          "Headline": form.title || "None",
          "Review": form.review,
          "Stayed": `${form.month} ${form.year}`,
          "Occasion": form.occasion || "Not Specified",
          "Who Came": form.party || "Not Specified",
          "Name To Show": form.name,
          "Home Town": form.location || "Not Specified",
          // Formspree sets Reply-To from a field with exactly this name.
          email: form.email,
          "Private Note": form.privateNote || "None",
          ...Object.fromEntries(
            DETAILS.map(({ key, label }) => [`${label} (private)`, form.details[key] ? `${form.details[key]} of 5` : "Not Rated"]),
          ),
          "Consent To Publish": form.consent ? "Yes" : "No",
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStatus({ sending: false, sent: true, error: false });
      captureEvent("review_submitted", { rating: form.rating, source_page: window.location.pathname });
    } catch {
      setStatus({ sending: false, sent: false, error: true });
    }
  };

  if (status.sent) {
    return (
      <div ref={successRef} role="status" aria-live="polite" className="contact-reveal scroll-mt-28 py-10 text-center md:py-16">
        <h1 className={titleClass}>
          Thank you, <span data-ph-mask className="break-words">{form.name}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-balance text-[17px] leading-relaxed text-[#44403c]">
          Your words are with our estate team. We read every review before it appears, and we hope to welcome you back to Eden.
        </p>
        <Link href="/gallery/" className={`${primaryButtonClass} mt-9 w-full sm:w-auto sm:min-w-[220px]`}>
          Revisit the estate
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="contact-hero-text mb-8 text-center md:mb-10">
        <h1 className={titleClass}>Your Stay at Eden</h1>
        <p className="mx-auto mt-3.5 max-w-[48ch] text-balance text-base leading-relaxed text-[#44403c] md:text-[17px]">
          We would be grateful to hear how it was. A few minutes is all it takes.
        </p>
      </div>

      <section className={`${panelClass} flex flex-col items-center py-7 text-center md:py-9`}>
        <h2 id="rating-heading" className={headingClass}>
          Your stay overall
        </h2>
        <div className="mt-3">
          <Stars name="rating" labelledBy="rating-heading" size="large" required value={form.rating} onChange={(value) => set("rating", value)} />
        </div>
        <p aria-live="polite" className="mt-1 min-h-[1.5rem] text-[15px] text-[#57534e]">
          {form.rating ? RATING_WORDS[form.rating - 1] : "Select a rating"}
        </p>
      </section>

      <section aria-labelledby="words-heading" className={rowClass}>
        <h2 id="words-heading" className={headingClass}>
          In your words
        </h2>
        <div className="space-y-5">
          <div>
            <label htmlFor="review" className={labelClass}>
              Your review
            </label>
            <textarea
              id="review"
              name="review"
              required
              rows={5}
              maxLength={5000}
              placeholder="What you will remember, and what a future guest should know"
              value={form.review}
              onChange={handleChange}
              className={`${inputClass} min-h-[140px] resize-y supports-[field-sizing:content]:resize-none [field-sizing:content]`}
            />
          </div>
          <div>
            <label htmlFor="title" className={labelClass}>
              Headline <Optional />
            </label>
            <input type="text" id="title" name="title" maxLength={80} placeholder="Your stay in a few words" value={form.title} onChange={handleChange} className={inputClass} />
          </div>
        </div>
      </section>

      <section aria-labelledby="details-heading" className={rowClass}>
        <div>
          <h2 id="details-heading" className={headingClass}>
            The details
          </h2>
          <p className="mt-1 text-sm text-[#57534e]">Optional. Only our team sees these.</p>
        </div>
        <div className="divide-y divide-[#eee6d9]">
          {DETAILS.map(({ key, label, hint }) => (
            <div key={key} className="flex flex-wrap items-center justify-between gap-x-4 py-1.5">
              <div>
                <p id={`${key}-label`} className="text-base font-medium leading-snug text-[#1f1b17]">
                  {label}
                </p>
                <p className="text-sm leading-snug text-[#57534e]">{hint}</p>
              </div>
              <Stars
                name={key}
                labelledBy={`${key}-label`}
                size="small"
                value={form.details[key] ?? 0}
                onChange={(value) => set("details", { ...form.details, [key]: value })}
              />
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="visit-heading" className={rowClass}>
        <h2 id="visit-heading" className={headingClass}>
          Your visit
        </h2>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-x-8">
            <div>
              <label htmlFor="month" className={labelClass}>
                Month
              </label>
              <select id="month" name="month" required value={form.month} onChange={handleChange} className={inputClass}>
                <option value="">Select</option>
                {months.map((month) => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="year" className={labelClass}>
                Year
              </label>
              <select id="year" name="year" required value={form.year} onChange={handleChange} className={inputClass}>
                <option value="">Select</option>
                {years.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <p id="occasion-label" className={labelClass}>
              Occasion <Optional />
            </p>
            <TextChoices name="occasion" labelledBy="occasion-label" options={OCCASIONS} value={form.occasion} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="party" className={labelClass}>
              Who came with you? <Optional />
            </label>
            <input type="text" id="party" name="party" maxLength={80} placeholder="Family of eight and two dogs" value={form.party} onChange={handleChange} className={inputClass} />
          </div>
        </div>
      </section>

      <section aria-labelledby="you-heading" className={rowClass}>
        <h2 id="you-heading" className={headingClass}>
          About you
        </h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>
              Name as it should appear
            </label>
            <input type="text" id="name" name="name" required maxLength={60} autoComplete="name" value={form.name} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label htmlFor="location" className={labelClass}>
              Home town <Optional />
            </label>
            <input type="text" id="location" name="location" maxLength={80} placeholder="Boston, Massachusetts" value={form.location} onChange={handleChange} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="email" className={labelClass}>
              Email address <span className="font-normal text-[#57534e]">(never published)</span>
            </label>
            <input type="email" id="email" name="email" required autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={form.email} onChange={handleChange} className={inputClass} />
          </div>
        </div>
      </section>

      <section aria-labelledby="note-heading" className={rowClass}>
        <h2 id="note-heading" className={headingClass}>
          A private note
        </h2>
        <div>
          <label htmlFor="privateNote" className={labelClass}>
            Anything we could do better? <Optional />
          </label>
          <textarea
            id="privateNote"
            name="privateNote"
            rows={2}
            maxLength={2000}
            placeholder="For our team only"
            value={form.privateNote}
            onChange={handleChange}
            className={`${inputClass} ph-no-capture min-h-[84px] resize-y supports-[field-sizing:content]:resize-none [field-sizing:content]`}
          />
        </div>
      </section>

      {/* Honeypot, hidden from people and screen readers */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={handleChange} className="hidden" />

      <div className="pt-5">
        <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-[#1f1b17]">
          <input type="checkbox" name="consent" required checked={form.consent} onChange={handleChange} className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#1f1b17]" />
          <span>
            This is my own experience, and Eden may publish my rating, review, name and visit details. My email, private note and detail ratings stay private.
          </span>
        </label>
      </div>

      {status.error && (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-900">
          <p className="font-medium">Your review was not sent</p>
          <p className="mt-0.5 text-red-800">Please try again. What you wrote is still here.</p>
          <p className="mt-1 text-red-800">
            You can also email us at{" "}
            <a href="mailto:admin@lemelsoncapital.com" className={textButtonClass}>
              admin@lemelsoncapital.com
            </a>
          </p>
        </div>
      )}

      <div className="flex flex-col items-center gap-2.5 pt-7">
        <button type="submit" disabled={status.sending} className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[220px]`}>
          {status.sending ? "Sending..." : "Share your review"}
        </button>
        <p className="max-w-[54ch] text-balance text-center text-sm leading-relaxed text-[#57534e]">
          We read each review before it appears. We publish honest reviews whatever the rating, and decline only spam, abuse or private information.
        </p>
      </div>
    </form>
  );
}
