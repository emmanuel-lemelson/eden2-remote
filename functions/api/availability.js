/**
 * Booked nights from the Airbnb calendar feed, for the estimate calendar.
 *
 * Set AIRBNB_ICAL_URL on the Cloudflare Pages project (Airbnb → Calendar →
 * Availability → Connect calendars → export link). The link is private, so it
 * stays on the server and only date ranges are returned. Until it is set this
 * answers 404 and the site uses the dates saved in src/data/rates.ts.
 */

function toIso(value) {
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function previousDay(iso) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
}

export function parseBookedNights(ics) {
  const ranges = [];
  for (const event of ics.split("BEGIN:VEVENT").slice(1)) {
    const start = event.match(/^DTSTART[^:\r\n]*:(\d{8})/m);
    const end = event.match(/^DTEND[^:\r\n]*:(\d{8})/m);
    if (!start || !end) continue;
    const from = toIso(start[1]);
    // DTEND is the check-out morning, so the last booked night is the day before.
    const to = previousDay(toIso(end[1]));
    if (to >= from) ranges.push({ from, to });
  }
  return ranges;
}

export async function onRequestGet({ env }) {
  if (!env.AIRBNB_ICAL_URL) return new Response("Not configured", { status: 404 });

  const feed = await fetch(env.AIRBNB_ICAL_URL, {
    cf: { cacheTtl: 900, cacheEverything: true },
  });
  const ics = feed.ok ? await feed.text() : "";
  if (!ics.includes("BEGIN:VCALENDAR")) {
    return new Response("Calendar unavailable", { status: 502 });
  }

  return Response.json(
    { booked: parseBookedNights(ics) },
    { headers: { "Cache-Control": "public, max-age=900" } },
  );
}
