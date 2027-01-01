import type { OfferListItem, OfferStatus } from "@/api/types";

const OFFER_STATUSES: OfferStatus[] = ["DRAFT", "PUBLISHED", "CLOSED", "EXPIRED"];

/** Derives the lifecycle state from both the prototype flags and the new status field. */
export function offerStatus(offer: OfferListItem): OfferStatus {
  const raw = (offer.status ?? "").toUpperCase() as OfferStatus | "";
  if (OFFER_STATUSES.includes(raw as OfferStatus)) return raw as OfferStatus;
  if (offer.is_expired) return "EXPIRED";
  if (offer.is_active === false) return "CLOSED";
  return "PUBLISHED";
}

export function isOfferPublished(offer: OfferListItem): boolean {
  return offerStatus(offer) === "PUBLISHED";
}

export function offerStatusDate(offer: OfferListItem): string | null {
  return offer.closed_at ?? offer.closes_at ?? offer.updated_at ?? null;
}

/** Targeted school ids, or null when the list payload does not expose targeting. */
export function offerTargetSchoolIds(offer: OfferListItem): number[] | null {
  if (Array.isArray(offer.schools)) return offer.schools.map((school) => school.id);
  if (Array.isArray(offer.school_ids)) return offer.school_ids;
  return null;
}

export interface OfferFilters {
  query: string;
  city: string;
  schoolId: number | null;
}

export const EMPTY_OFFER_FILTERS: OfferFilters = { query: "", city: "", schoolId: null };

export function hasActiveOfferFilters(filters: OfferFilters): boolean {
  return Boolean(filters.query.trim() || filters.city.trim() || filters.schoolId);
}

/**
 * Catalogue filters: title search, city, and targeted school. Selecting a school
 * keeps offers restricted to that school (an offer open to all schools is not
 * shown, matching the filtered design state).
 */
export function filterOffers(offers: OfferListItem[], filters: OfferFilters): OfferListItem[] {
  const query = filters.query.trim().toLowerCase();
  const city = filters.city.trim().toLowerCase();
  return offers.filter((offer) => {
    if (query && !offer.title.toLowerCase().includes(query)) return false;
    if (city && offer.city.trim().toLowerCase() !== city) return false;
    if (filters.schoolId !== null) {
      const targetIds = offerTargetSchoolIds(offer);
      if (targetIds === null) return offer.school_eligible !== false;
      if (targetIds.length === 0) return false;
      if (!targetIds.includes(filters.schoolId)) return false;
    }
    return true;
  });
}

export function offerCities(offers: OfferListItem[]): string[] {
  const cities = new Set<string>();
  for (const offer of offers) {
    const city = offer.city.trim();
    if (city) cities.add(city);
  }
  return [...cities].sort((a, b) => a.localeCompare(b, "fr"));
}
