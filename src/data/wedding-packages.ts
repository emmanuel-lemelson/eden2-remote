/**
 * Wedding packages and prices for the inquiry form.
 *
 * Copied from docs/Eden-Wedding-Brochure-April-2026.pdf, page 7. When the
 * brochure changes, change them here too.
 */

import { MAX_OVERNIGHT_GUESTS } from "@/data/rates";

export type WeddingChoice = "weekend" | "intimate" | "week" | "ceremony" | "rehearsal";

export interface WeddingPackage {
  label: string;
  /** Nights included. 0 is a single day with no overnight stay. */
  nights: number;
  offPeak: number;
  peak: number;
  /** The brochure says "starting at". */
  startingAt: boolean;
  /** Added to the package price everywhere it is shown. 0 when there is none. */
  eventFee: number;
  /** Days it can begin, Sunday as 0. Any day when left out. */
  startDays?: number[];
  /** Most event guests this price covers. */
  maxGuests: number;
  /** One short line in the package list: how long, and for how many. */
  summary: string;
  /** What the short line leaves out. Shown on the chosen package. */
  description: string;
  /** For each event guest above maxGuests. Without it, a larger party is quoted individually. */
  extraGuestFee?: number;
  /** Who may use the house. Shown only above WEDDING_MAX_OVERNIGHT event guests. */
  houseAccess?: string;
  prompt: string;
  /** Shown above the calendar when the package runs on set days. */
  dateRule?: string;
}

/**
 * Administration and event fee. The brochure exempts the rehearsal dinner, and gives a ceremony its own fee.
 * It is less clear about the intimate wedding and the rehearsal dinner with a night, which carry it here.
 */
const WEDDING_EVENT_FEE = 4950;

/** The brochure says $500 to $1,500. This is the top of that range, so the final price is never higher than the one shown. */
const CEREMONY_EVENT_FEE = 1500;

/** Set by the estate in December 2026. The April 2026 brochure does not list it. */
export const WEDDING_EXTRA_GUEST_FEE = 100;

export const WEDDING_MAX_OVERNIGHT = MAX_OVERNIGHT_GUESTS;

/** The most the estate hosts, outdoors only. */
export const WEDDING_MAX_EVENT_GUESTS = 300;

/** Month and day, inclusive, every year. The brochure says "mid-April to mid-May" and "mid-October to mid-November". */
export const WEDDING_OFF_PEAK = [
  { from: "04-11", to: "05-15" },
  { from: "10-10", to: "11-13" },
];

export const WEDDING_FEE_AND_EXTRAS_NOTE =
  "Event fee included; taxes, tent, cleaning, linens, dining and alcohol are extra.";

/** For the rehearsal dinner alone, which has no event fee. */
export const WEDDING_EXTRAS_NOTE = "Taxes, tent, cleaning, linens, dining and alcohol are extra.";

/** The full list, for the estimate. */
export const WEDDING_ESTIMATE_EXTRAS_NOTE =
  "Taxes, tent rental, cleaning, linens, dining, alcohol and outside services are extra.";

/** WEDDING_OFF_PEAK in words, for the calendar. */
export const WEDDING_OFF_PEAK_DATES = ["mid-April to mid-May", "mid-October to mid-November"];

const RESERVED_WITH_GUESTS =
  "The house is reserved for the wedding party and overnight guests.";

/** The order of the package list. */
export const WEDDING_CHOICES: WeddingChoice[] = ["weekend", "intimate", "week", "ceremony", "rehearsal"];

export const WEDDING_PACKAGES: Record<WeddingChoice | "rehearsalOvernight", WeddingPackage> = {
  weekend: {
    label: "Wedding weekend",
    nights: 2,
    offPeak: 24950,
    peak: 29950,
    startingAt: true,
    eventFee: WEDDING_EVENT_FEE,
    startDays: [5],
    maxGuests: 100,
    summary: "Fri to Sun, up to 300 guests",
    description: "Whole estate, sleeps 20, outdoor receptions.",
    extraGuestFee: WEDDING_EXTRA_GUEST_FEE,
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your weekend.",
    dateRule: "Weddings run Friday to Sunday. Choose any day to select that weekend.",
  },
  intimate: {
    label: "Intimate wedding",
    nights: 2,
    offPeak: 12950,
    peak: 14950,
    startingAt: false,
    eventFee: WEDDING_EVENT_FEE,
    maxGuests: 20,
    summary: "Two nights, up to 20 guests",
    description: "Whole estate, sleeps 20.",
    prompt: "Choose your arrival.",
  },
  week: {
    label: "Estate week",
    nights: 7,
    offPeak: 34950,
    peak: 39950,
    startingAt: true,
    eventFee: WEDDING_EVENT_FEE,
    maxGuests: 100,
    summary: "Seven nights, up to 300 guests",
    description: "Whole estate, sleeps 20, outdoor receptions.",
    extraGuestFee: WEDDING_EXTRA_GUEST_FEE,
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your arrival.",
  },
  ceremony: {
    label: "Ceremony only",
    nights: 0,
    offPeak: 7950,
    peak: 9950,
    startingAt: false,
    eventFee: CEREMONY_EVENT_FEE,
    startDays: [1, 2, 3, 4],
    maxGuests: 100,
    extraGuestFee: WEDDING_EXTRA_GUEST_FEE,
    summary: "Mon to Thu, up to 300 guests",
    description: "No overnight stay.",
    houseAccess: "The house is reserved for the wedding party.",
    prompt: "Choose your day.",
    dateRule: "Ceremonies are held Monday to Thursday.",
  },
  rehearsal: {
    label: "Rehearsal dinner",
    nights: 0,
    offPeak: 7950,
    peak: 9950,
    startingAt: false,
    eventFee: 0,
    maxGuests: 25,
    summary: "One evening, up to 25 guests",
    description: "On the grounds, select rooms open to tour.",
    prompt: "Choose your date.",
  },
  rehearsalOvernight: {
    label: "Rehearsal dinner and one night",
    nights: 1,
    offPeak: 9950,
    peak: 11950,
    startingAt: false,
    eventFee: WEDDING_EVENT_FEE,
    maxGuests: 100,
    summary: "Dinner and one night, sleeps 20",
    description: "Whole estate, with your rehearsal dinner.",
    houseAccess: RESERVED_WITH_GUESTS,
    prompt: "Choose your arrival.",
  },
};
