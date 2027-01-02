import type { Education, Experience, StudentProfile, StudentProfileInput } from "@/api/types";

function educationPayload(education: Education): Education {
  return {
    school: education.school,
    degree: education.degree,
    start_year: education.start_year,
    end_year: education.end_year,
  };
}

function experiencePayload(experience: Experience): Experience {
  return {
    title: experience.title,
    company: experience.company,
    start_date: experience.start_date,
    end_date: experience.end_date,
    description: experience.description,
  };
}

/**
 * The CV editor saves one full profile per action: untouched fields (identity,
 * school, skills, the other list) are sent back unchanged in the same PUT.
 */
export function buildCvProfileInput(
  profile: StudentProfile,
  lists: { educations?: Education[]; experiences?: Experience[] } = {},
): StudentProfileInput {
  return {
    full_name: profile.full_name ?? "",
    headline: profile.headline ?? "",
    summary: profile.summary ?? "",
    school_id: profile.school_id ?? null,
    specialty_id: profile.specialty_id ?? null,
    level: profile.level ?? "",
    city: profile.city ?? "",
    github_username: profile.github_username ?? "",
    skills: profile.skills ?? [],
    educations: (lists.educations ?? profile.educations ?? []).map(educationPayload),
    experiences: (lists.experiences ?? profile.experiences ?? []).map(experiencePayload),
  };
}

export function replaceEducation(
  educations: Education[],
  index: number | null,
  value: Education,
): Education[] {
  if (index === null) return [...educations, value];
  return educations.map((item, itemIndex) => (itemIndex === index ? value : item));
}

export function replaceExperience(
  experiences: Experience[],
  index: number | null,
  value: Experience,
): Experience[] {
  if (index === null) return [...experiences, value];
  return experiences.map((item, itemIndex) => (itemIndex === index ? value : item));
}

export function removeAt<T>(items: T[], index: number): T[] {
  return items.filter((_, itemIndex) => itemIndex !== index);
}

/** Base profile fields required before the CV can be considered complete. */
export function isProfileIncomplete(profile: StudentProfile): boolean {
  return !profile.full_name.trim() || profile.school_id === null || profile.specialty_id === null;
}
