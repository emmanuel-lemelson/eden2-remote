/**
 * Nightly rates, fees and booked nights for the estimate calendar.
 *
 * Copied from the Airbnb host calendar on December 27, 2026. Rates do not sync:
 * when a price changes on Airbnb, change it here too and redeploy.
 *
 * All dates are inclusive nights in YYYY-MM-DD form.
 */

export interface RatePeriod {
  from: string;
  to: string;
  rate: number;
}

export interface NightRange {
  from: string;
  to: string;
}

export const RATE_PERIODS: RatePeriod[] = [
  { from: "2026-12-27", to: "2026-12-31", rate: 6830 },
  { from: "2027-01-01", to: "2027-01-01", rate: 5682 },
  { from: "2027-01-02", to: "2027-02-13", rate: 3950 },
  { from: "2027-02-14", to: "2027-02-28", rate: 4950 },
  { from: "2027-03-01", to: "2027-04-10", rate: 3950 },
  { from: "2027-04-11", to: "2027-05-15", rate: 2950 },
  { from: "2027-05-16", to: "2027-06-30", rate: 3950 },
  { from: "2027-07-01", to: "2027-08-31", rate: 4950 },
  { from: "2027-09-01", to: "2027-10-09", rate: 3950 },
  { from: "2027-10-10", to: "2027-11-13", rate: 2950 },
  { from: "2027-11-14", to: "2027-12-11", rate: 3950 },
  { from: "2027-12-12", to: "2027-12-18", rate: 4950 },
  { from: "2027-12-19", to: "2027-12-22", rate: 5950 },
  { from: "2027-12-23", to: "2028-01-02", rate: 6950 },
  { from: "2028-01-03", to: "2028-02-29", rate: 4950 },
  { from: "2028-03-01", to: "2028-03-15", rate: 5682 },
  { from: "2028-03-16", to: "2028-11-30", rate: 4534 },
];

/**
 * Booked or blocked nights at the time of the copy. Replaced at runtime by the
 * Airbnb calendar feed when AIRBNB_ICAL_URL is set (functions/api/availability.js).
 */
export const BOOKED_NIGHTS: NightRange[] = [
  { from: "2026-12-27", to: "2027-01-02" },
  { from: "2027-01-15", to: "2027-01-18" },
  { from: "2027-01-23", to: "2027-01-29" },
  { from: "2027-02-23", to: "2027-03-04" },
  { from: "2027-03-18", to: "2027-03-20" },
  { from: "2027-07-24", to: "2027-07-30" },
  { from: "2027-10-07", to: "2027-10-09" },
];

export const FEES = {
  cleaningPerStay: 1833,
  petPerStay: 250,
  extraGuestPerNight: 150,
  guestsIncluded: 8,
};

/** Longest qualifying discount applies; they do not stack. Nightly rates only. */
export const STAY_DISCOUNTS = [
  { minNights: 28, percent: 25, label: "Monthly discount" },
  { minNights: 7, percent: 10, label: "Weekly discount" },
];

export const MAX_OVERNIGHT_GUESTS = 22;

/** No minimum has been confirmed yet. */
export const MIN_NIGHTS = 1;
