import type { FieldErrors } from "@/api";
import type { Offer, OfferInput } from "@/api/types";

export interface OfferFormState {
  title: string;
  description: string;
  city: string;
  durationMonths: number;
  skills: string[];
  schoolIds: number[];
}

export type OfferField = "title" | "description" | "city" | "duration" | "skills";
export type OfferFormErrors = Partial<Record<OfferField, string>>;

export const MAX_SKILLS = 20;
export const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 9, 12];

export const EMPTY_OFFER_FORM: OfferFormState = {
  title: "",
  description: "",
  city: "",
  durationMonths: 3,
  skills: [],
  schoolIds: [],
};

export const OFFER_FIELD_IDS: Record<OfferField, string> = {
  title: "offer-title",
  description: "offer-description",
  city: "offer-city",
  duration: "offer-duration",
  skills: "offer-skill-input",
};

const FIELD_ORDER: OfferField[] = ["title", "description", "city", "duration", "skills"];

function uniqueSkills(skills: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const skill of skills) {
    const trimmed = skill.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export function offerFormFromOffer(offer: Offer): OfferFormState {
  const schoolIds = Array.isArray(offer.schools)
    ? offer.schools.map((school) => school.id)
    : (offer.school_ids ?? []);
  return {
    title: offer.title ?? "",
    description: offer.description ?? "",
    city: offer.city ?? "",
    durationMonths: offer.duration_months ?? 3,
    skills: uniqueSkills(offer.required_skills ?? []),
    schoolIds: [...schoolIds],
  };
}

/** Reflects server-normalized skills and trimmed values in the current form. */
export function offerFormFromSaved(current: OfferFormState, saved: Offer): OfferFormState {
  const savedSchools = Array.isArray(saved.schools)
    ? saved.schools.map((school) => school.id)
    : Array.isArray(saved.school_ids)
      ? saved.school_ids
      : null;
  return {
    title: saved.title ?? current.title,
    description: saved.description ?? current.description,
    city: saved.city ?? current.city,
    durationMonths:
      typeof saved.duration_months === "number" ? saved.duration_months : current.durationMonths,
    skills: Array.isArray(saved.required_skills)
      ? uniqueSkills(saved.required_skills)
      : current.skills,
    schoolIds: savedSchools ? [...savedSchools] : current.schoolIds,
  };
}

export function buildOfferInput(form: OfferFormState): OfferInput {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    city: form.city.trim(),
    duration_months: form.durationMonths,
    required_skills: uniqueSkills(form.skills),
    school_ids: [...new Set(form.schoolIds)],
  };
}

/** Appends comma-separated skills, ignores case-insensitive duplicates and caps at 20. */
export function appendSkills(
  current: string[],
  raw: string,
): { skills: string[]; overflow: boolean } {
  const next = [...current];
  const seen = new Set(next.map((skill) => skill.trim().toLowerCase()));
  let overflow = false;
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    if (next.length >= MAX_SKILLS) {
      overflow = true;
      break;
    }
    seen.add(key);
    next.push(value);
  }
  return { skills: next, overflow };
}

export function validateOfferField(field: OfferField, form: OfferFormState): string | undefined {
  switch (field) {
    case "title":
      return form.title.trim().length >= 3 ? undefined : "Entrez un titre de 3 caractères minimum.";
    case "description":
      return form.description.trim().length >= 10
        ? undefined
        : "Décrivez la mission en 10 caractères minimum.";
    case "city":
      return form.city.trim() ? undefined : "Indiquez la ville du stage.";
    case "duration":
      return Number.isInteger(form.durationMonths) &&
        form.durationMonths >= 1 &&
        form.durationMonths <= 24
        ? undefined
        : "Choisissez une durée entre 1 et 24 mois.";
    case "skills":
      return form.skills.length > MAX_SKILLS ? "20 compétences maximum." : undefined;
    default:
      return undefined;
  }
}

export function validateOfferForm(form: OfferFormState): OfferFormErrors {
  const errors: OfferFormErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateOfferField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}

export function focusOfferFieldIds(errors: OfferFormErrors): OfferField[] {
  return FIELD_ORDER.filter((field) => Boolean(errors[field]));
}

export interface MappedOfferServerErrors {
  errors: OfferFormErrors;
  schoolError: boolean;
}

export function mapOfferServerErrors(fieldErrors?: FieldErrors): MappedOfferServerErrors {
  if (!fieldErrors) return { errors: {}, schoolError: false };
  const errors: OfferFormErrors = {};
  if (fieldErrors.title) errors.title = "Entrez un titre de 3 caractères minimum.";
  if (fieldErrors.description) errors.description = "Décrivez la mission en 10 caractères minimum.";
  if (fieldErrors.city) errors.city = "Indiquez la ville du stage.";
  if (fieldErrors.duration_months) errors.duration = "Choisissez une durée entre 1 et 24 mois.";
  if (fieldErrors.required_skills) errors.skills = "20 compétences maximum.";
  return { errors, schoolError: Boolean(fieldErrors.school_ids) };
}
