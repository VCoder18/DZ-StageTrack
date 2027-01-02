import type { Education, Experience } from "@/api/types";

export interface EducationFormValues {
  degree: string;
  school: string;
  startYear: string;
  endYear: string;
}

export type EducationField = keyof EducationFormValues;
export type EducationFormErrors = Partial<Record<EducationField, string>>;

export interface ExperienceFormValues {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export type ExperienceField = keyof ExperienceFormValues;
export type ExperienceFormErrors = Partial<Record<ExperienceField, string>>;

export const EDUCATION_FIELD_ORDER: EducationField[] = ["degree", "school", "startYear", "endYear"];

export const EXPERIENCE_FIELD_ORDER: ExperienceField[] = [
  "title",
  "company",
  "startDate",
  "endDate",
  "description",
];

export const EDUCATION_FIELD_IDS: Record<EducationField, string> = {
  degree: "education-degree",
  school: "education-school",
  startYear: "education-start-year",
  endYear: "education-end-year",
};

export const EXPERIENCE_FIELD_IDS: Record<ExperienceField, string> = {
  title: "experience-title",
  company: "experience-company",
  startDate: "experience-start-date",
  endDate: "experience-end-date",
  description: "experience-description",
};

const YEAR_RE = /^\d{4}$/;
const MONTH_YEAR_RE = /^(0[1-9]|1[0-2])\/(\d{4})$/;

function isValidYear(value: string): boolean {
  const trimmed = value.trim();
  if (!YEAR_RE.test(trimmed)) return false;
  const year = Number(trimmed);
  return year >= 1950 && year <= 2100;
}

export function parseMonthYear(value: string): number | null {
  const match = MONTH_YEAR_RE.exec(value.trim());
  if (!match) return null;
  const month = Number(match[1]);
  const year = Number(match[2]);
  if (year < 1950 || year > 2100) return null;
  return year * 12 + (month - 1);
}

export function educationToFormValues(education?: Education): EducationFormValues {
  return {
    degree: education?.degree ?? "",
    school: education?.school ?? "",
    startYear: education?.start_year ? String(education.start_year) : "",
    endYear: education?.end_year ? String(education.end_year) : "",
  };
}

export function educationFormValuesToInput(values: EducationFormValues): Education {
  return {
    degree: values.degree.trim(),
    school: values.school.trim(),
    start_year: Number(values.startYear.trim()),
    end_year: Number(values.endYear.trim()),
  };
}

export function validateEducationField(
  field: EducationField,
  values: EducationFormValues,
): string | undefined {
  switch (field) {
    case "degree":
      return values.degree.trim() ? undefined : "Entrez l'intitulé de votre diplôme.";
    case "school":
      return values.school.trim() ? undefined : "Entrez le nom de votre établissement.";
    case "startYear":
      return isValidYear(values.startYear)
        ? undefined
        : "Entrez une année à 4 chiffres, par exemple 2022.";
    case "endYear": {
      if (!isValidYear(values.endYear)) {
        return "Entrez une année à 4 chiffres, par exemple 2022.";
      }
      if (isValidYear(values.startYear) && Number(values.endYear) < Number(values.startYear)) {
        return "L'année de fin doit être égale ou postérieure à l'année de début.";
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

export function validateEducationForm(values: EducationFormValues): EducationFormErrors {
  const errors: EducationFormErrors = {};
  for (const field of EDUCATION_FIELD_ORDER) {
    const message = validateEducationField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

export function experienceToFormValues(experience?: Experience): ExperienceFormValues {
  return {
    title: experience?.title ?? "",
    company: experience?.company ?? "",
    startDate: experience?.start_date ?? "",
    endDate: experience?.end_date ?? "",
    description: experience?.description ?? "",
  };
}

export function experienceFormValuesToInput(values: ExperienceFormValues): Experience {
  return {
    title: values.title.trim(),
    company: values.company.trim(),
    start_date: values.startDate.trim(),
    end_date: values.endDate.trim(),
    description: values.description.trim(),
  };
}

export function validateExperienceField(
  field: ExperienceField,
  values: ExperienceFormValues,
): string | undefined {
  switch (field) {
    case "title":
      return values.title.trim() ? undefined : "Entrez l'intitulé de votre poste.";
    case "company":
      return values.company.trim() ? undefined : "Entrez le nom de l'entreprise.";
    case "startDate":
      return parseMonthYear(values.startDate) !== null
        ? undefined
        : "Entrez une date valide au format MM/AAAA.";
    case "endDate": {
      const endDate = values.endDate.trim();
      if (!endDate) return undefined;
      const end = parseMonthYear(endDate);
      if (end === null) return "Entrez une date valide au format MM/AAAA.";
      const start = parseMonthYear(values.startDate);
      if (start !== null && end <= start) {
        return "La date de fin doit être postérieure à la date de début.";
      }
      return undefined;
    }
    case "description":
      return values.description.trim().length >= 20
        ? undefined
        : "Décrivez votre expérience en 20 caractères minimum.";
    default:
      return undefined;
  }
}

export function validateExperienceForm(values: ExperienceFormValues): ExperienceFormErrors {
  const errors: ExperienceFormErrors = {};
  for (const field of EXPERIENCE_FIELD_ORDER) {
    const message = validateExperienceField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

/** Keeps previously shown errors in sync after a change (blur + submit discipline). */
export function revalidateVisibleErrors<F extends string>(
  previous: Partial<Record<F, string>>,
  nextErrors: Partial<Record<F, string>>,
): Partial<Record<F, string>> {
  const updated: Partial<Record<F, string>> = { ...previous };
  for (const field of Object.keys(previous) as F[]) {
    updated[field] = nextErrors[field];
  }
  return updated;
}

export function firstInvalidField<F extends string>(
  errors: Partial<Record<F, string>>,
  order: F[],
): F | undefined {
  return order.find((field) => Boolean(errors[field]));
}

export function formatEducationPeriod(education: Education): string {
  if (education.start_year && education.end_year) {
    return `${education.start_year} – ${education.end_year}`;
  }
  if (education.start_year) return `Depuis ${education.start_year}`;
  if (education.end_year) return `Jusqu'en ${education.end_year}`;
  return "";
}

export function formatExperiencePeriod(experience: Experience): string {
  const start = experience.start_date?.trim() ?? "";
  const end = experience.end_date?.trim() ?? "";
  if (start && end) return `${start} – ${end}`;
  if (start) return `${start} – Aujourd'hui`;
  return end;
}

export function saveFailureMessage(failure: unknown): string {
  const status =
    typeof failure === "object" && failure !== null && "status" in failure
      ? (failure as { status?: number }).status
      : undefined;
  return status === 422
    ? "Vérifiez les champs du formulaire puis réessayez. Votre saisie est conservée."
    : "Vérifiez votre connexion Internet puis réessayez. Votre saisie est conservée.";
}

export function formatExperienceDeleteMessage(experience: Experience): string {
  const company = experience.company.trim();
  const subject = `« ${experience.title.trim()} »${company ? ` chez ${company}` : ""}`;
  return `${subject} sera supprimé de votre CV. Cette action est définitive.`;
}

export function formatEducationDeleteMessage(education: Education): string {
  const school = education.school.trim();
  const subject = `« ${education.degree.trim()} »${school ? ` à ${school}` : ""}`;
  return `${subject} sera supprimé de votre CV. Cette action est définitive.`;
}
