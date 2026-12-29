/**
 * Default order for the reviews page. Keys are "<platform key in reviews.json>:<reviewer>".
 * Lead reviews come first, then detailed reviews, then brief ones (each newest first),
 * then repeat entries and reviews from people who have worked with the estate.
 */
const LEAD = [
  "Airbnb:Joshua",
  "Airbnb:Kayli",
  "VRBO_Expedia:Scott S.",
  "VRBO_Expedia:Lynn H.",
  "Zola:Jeff A.",
  "VRBO_Expedia:Hazel S.",
  "VRBO_Expedia:Margot M.",
  "Airbnb:Seanna",
  "Airbnb:Scott",
  "VRBO_Expedia:Abhay J.",
  "VRBO_Expedia:Fredrik H.",
  "Airbnb:Chris",
];

const LAST = [
  "Facebook:Kayli Stook",
  "Wedding_Wire:Seanna",
  "Facebook:Julie Kitchen Abeling",
  "The_Knot:Seanna C.",
  "Facebook:Renat Georgiadis",
  "Facebook:Vadim Stirbate",
  "Facebook:Seanna Carty",
  "The_Knot:Jessica S. (Stowe local)",
  "Facebook:Alexandra Ottas",
  "Facebook:Jessica Eva",
  "Facebook:Taylor Clark",
  "Facebook:Erica Ciaraldi",
];

const DETAILED_LENGTH = 200;

/** Lower ranks show first; reviews with the same rank are sorted newest first. */
export function reviewRank(key: string, text: string): number {
  const lead = LEAD.indexOf(key);
  if (lead !== -1) return lead;
  const last = LAST.indexOf(key);
  if (last !== -1) return LEAD.length + 2 + last;
  return text.length >= DETAILED_LENGTH ? LEAD.length : LEAD.length + 1;
}
