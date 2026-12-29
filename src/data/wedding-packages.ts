/**
 * Wedding packages and prices for the inquiry form.
 *
 * Copied from docs/Eden-Wedding-Brochure-April-2026.pdf, page 7. When the
 * brochure changes, change them here too.
 */

export type WeddingChoice = "weekend" | "intimate" | "week" | "ceremony" | "rehearsal";

export interface WeddingPackage {
  label: string;
  /** Nights included. 0 is a single day with no overnight stay. */
  nights: number;
  offPeak: number;
  peak: number;
  /** The brochure says "starting at". */
  startingAt: boolean;
  eventFee: boolean;
  /** Days it can begin, Sunday as 0. Any day when left out. */
  startDays?: number[];
  /** Most event guests this price covers. */
  maxGuests: number;
  /** Every overnight package includes the whole estate, so say so here. */
  headline: string;
  description: string;
  /** Who may use the house, where the brochure limits it. */
  houseAccess?: string;
  prompt: string;
}

/** Administration and event fee, on every package but the rehearsal dinner alone. */
export const WEDDING_EVENT_FEE = 4950;

/** Non-refundable, and credited toward the booking. */
export const WEDDING_TOUR_FEE = 150;

export const WEDDING_MAX_OVERNIGHT = 20;

/** The most the estate hosts, outdoors only. Above a package's maxGuests, the price is quoted individually. */
export const WEDDING_MAX_EVENT_GUESTS = 300;

/** Month and day, inclusive, every year. The brochure says "mid-April to mid-May" and "mid-October to mid-November". */
export const WEDDING_OFF_PEAK = [
  { from: "04-11", to: "05-15" },
  { from: "10-10", to: "11-13" },
];

export const WEDDING_OFF_PEAK_NOTE = "Off-peak is mid-April to mid-May and mid-October to mid-November.";

const RESERVED_WITH_GUESTS =
  "With more than 20 guests, the house is reserved for the wedding party and overnight guests.";

/** Short names for the form. The full names below go in the estimate and the inquiry. */
export const WEDDING_CHOICES: { value: WeddingChoice; label: string }[] = [
  { value: "weekend", label: "Weekend" },
  { value: "intimate", label: "Intimate" },
  { value: "week", label: "Full week" },
  { value: "ceremony", label: "Ceremony only" },
  { value: "rehearsal", label: "Rehearsal dinner" },
];

export const WEDDING_PACKAGES: Record<WeddingChoice | "rehearsalOvernight", WeddingPackage> = {
  weekend: {
    label: "Wedding weekend",
    nights: 2,
    offPeak: 24950,
    peak: 29950,
    startingAt: true,
    eventFee: true,
    startDays: [5],
    maxGuests: 100,
    headline: "The whole estate, Friday to Sunday",
    description: "Up to 20 guests stay overnight, with outdoor receptions for up to 300. Prices include up to 100 event guests.",
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your Friday.",
  },
  intimate: {
    label: "Intimate wedding",
    nights: 2,
    offPeak: 12950,
    peak: 14950,
    startingAt: false,
    eventFee: true,
    maxGuests: 20,
    headline: "The whole estate for two nights",
    description: "Yours alone, for a wedding of up to 20 people.",
    prompt: "Choose your arrival.",
  },
  week: {
    label: "Estate week",
    nights: 7,
    offPeak: 34950,
    peak: 39950,
    startingAt: true,
    eventFee: true,
    maxGuests: 100,
    headline: "The whole estate for seven nights",
    description: "Up to 20 guests stay overnight, with outdoor receptions for up to 300. Prices include up to 100 event guests.",
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your arrival.",
  },
  ceremony: {
    label: "Ceremony only",
    nights: 0,
    offPeak: 7950,
    peak: 9950,
    startingAt: false,
    eventFee: true,
    startDays: [1, 2, 3, 4],
    maxGuests: 100,
    headline: "Your ceremony at the estate",
    description: "One day, Monday to Thursday, without an overnight stay.",
    houseAccess: "With more than 20 guests, the house is reserved for the wedding party.",
    prompt: "Choose a day, Monday to Thursday.",
  },
  rehearsal: {
    label: "Rehearsal dinner",
    nights: 0,
    offPeak: 7950,
    peak: 9950,
    startingAt: false,
    eventFee: false,
    maxGuests: 25,
    headline: "An evening at the estate",
    description: "Dinner for up to 25 guests, without an overnight stay.",
    houseAccess: "The grounds are yours for the evening, with select rooms open for touring.",
    prompt: "Choose your date.",
  },
  rehearsalOvernight: {
    label: "Rehearsal dinner and one night",
    nights: 1,
    offPeak: 9950,
    peak: 11950,
    startingAt: false,
    eventFee: true,
    maxGuests: 100,
    headline: "The whole estate for one night",
    description: "Your rehearsal dinner, with up to 20 guests staying overnight.",
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your arrival.",
  },
};
