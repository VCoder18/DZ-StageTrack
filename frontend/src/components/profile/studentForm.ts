import type { FieldErrors } from "@/api";
import type { StudentProfile, StudentProfileInput } from "@/api/types";

export const LEVEL_OPTIONS = [
  "1re année Licence",
  "2e année Licence",
  "3e année Licence",
  "1re année Master",
  "2e année Master",
  "Diplômé",
] as const;

export interface StudentForm {
  full_name: string;
  school_id: number | null;
  specialty_id: number | null;
  level: string;
  city: string;
  headline: string;
  summary: string;
}

export type StudentField = keyof StudentForm;
export type StudentFormErrors = Partial<Record<StudentField, string>>;

export type PreservedProfileFields = Pick<
  StudentProfileInput,
  "github_username" | "skills" | "educations" | "experiences"
>;

const FIELD_ORDER: StudentField[] = [
  "full_name",
  "school_id",
  "specialty_id",
  "level",
  "city",
  "headline",
  "summary",
];

export const FIELD_IDS: Record<StudentField, string> = {
  full_name: "student-full-name",
  school_id: "student-school",
  specialty_id: "student-specialty",
  level: "student-level",
  city: "student-city",
  headline: "student-headline",
  summary: "student-summary",
};

export function studentFormFromProfile(profile: StudentProfile): StudentForm {
  return {
    full_name: profile.full_name ?? "",
    school_id: profile.school_id ?? null,
    specialty_id: profile.specialty_id ?? null,
    level: profile.level ?? "",
    city: profile.city ?? "",
    headline: profile.headline ?? "",
    summary: profile.summary ?? "",
  };
}

/** Fields not edited by this screen are sent back unchanged by the PUT. */
export function preservedProfileFields(profile: StudentProfile): PreservedProfileFields {
  return {
    github_username: profile.github_username ?? "",
    skills: profile.skills ?? [],
    educations: (profile.educations ?? []).map((education) => ({
      school: education.school,
      degree: education.degree,
      start_year: education.start_year,
      end_year: education.end_year,
    })),
    experiences: (profile.experiences ?? []).map((experience) => ({
      title: experience.title,
      company: experience.company,
      start_date: experience.start_date,
      end_date: experience.end_date,
      description: experience.description,
    })),
  };
}

export function buildStudentProfileInput(
  form: StudentForm,
  preserved: PreservedProfileFields,
): StudentProfileInput {
  return {
    full_name: form.full_name.trim(),
    headline: form.headline.trim(),
    summary: form.summary.trim(),
    school_id: form.school_id,
    specialty_id: form.specialty_id,
    level: form.level,
    city: form.city.trim(),
    ...preserved,
  };
}

export function validateStudentField(field: StudentField, form: StudentForm): string | undefined {
  switch (field) {
    case "full_name":
      return form.full_name.trim() ? undefined : "Entrez votre nom complet.";
    case "school_id":
      return form.school_id === null
        ? "Sélectionnez votre école pour pouvoir postuler."
        : undefined;
    case "specialty_id":
      return form.specialty_id === null ? "Sélectionnez votre spécialité." : undefined;
    case "headline":
      return form.headline.trim().length > 100
        ? "Une phrase courte, 100 caractères maximum."
        : undefined;
    case "summary": {
      const summary = form.summary.trim();
      return summary.length > 0 && summary.length < 20
        ? "Décrivez votre présentation en 20 caractères minimum."
        : undefined;
    }
    default:
      return undefined;
  }
}

export function validateStudentForm(form: StudentForm): StudentFormErrors {
  const errors: StudentFormErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateStudentField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}

export function focusFieldIds(errors: StudentFormErrors): StudentField[] {
  return FIELD_ORDER.filter((field) => Boolean(errors[field]));
}

export function mapStudentServerErrors(fieldErrors?: FieldErrors): StudentFormErrors {
  if (!fieldErrors) return {};
  const mapped: StudentFormErrors = {};
  if (fieldErrors.full_name) mapped.full_name = "Entrez votre nom complet.";
  if (fieldErrors.school_id) {
    mapped.school_id = "Sélectionnez votre école pour pouvoir postuler.";
  }
  if (fieldErrors.specialty_id) mapped.specialty_id = "Sélectionnez votre spécialité.";
  if (fieldErrors.level) mapped.level = "Sélectionnez votre niveau.";
  if (fieldErrors.city) mapped.city = "Entrez une ville valide (80 caractères maximum).";
  if (fieldErrors.headline) mapped.headline = "Une phrase courte, 100 caractères maximum.";
  if (fieldErrors.summary) mapped.summary = "Décrivez votre présentation en 20 caractères minimum.";
  return mapped;
}

export function isFirstStudentConfiguration(
  profile: StudentProfile | null,
  avatarUrl: string | null,
): boolean {
  if (!profile) return true;
  return (
    profile.school_id === null &&
    profile.specialty_id === null &&
    !profile.level.trim() &&
    !profile.city.trim() &&
    !profile.headline.trim() &&
    !profile.summary.trim() &&
    !avatarUrl &&
    !profile.avatar_path &&
    !profile.avatar_url
  );
}
