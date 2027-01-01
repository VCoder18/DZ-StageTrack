import type { FieldErrors } from "@/api";
import type { Company } from "@/api/types";

export interface CompanyForm {
  name: string;
  sector: string;
  city: string;
  website: string;
}

export type CompanyField = keyof CompanyForm;
export type CompanyFormErrors = Partial<Record<CompanyField, string>>;

export const EMPTY_COMPANY_FORM: CompanyForm = {
  name: "",
  sector: "",
  city: "",
  website: "",
};

const FIELD_ORDER: CompanyField[] = ["name", "sector", "city", "website"];

export function companyFormFromProfile(company: Company): CompanyForm {
  return {
    name: company.name ?? "",
    sector: company.sector ?? "",
    city: company.city ?? "",
    website: company.website ?? "",
  };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname.length > 0 &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

export function validateCompanyField(field: CompanyField, form: CompanyForm): string | undefined {
  if (field === "name" && !form.name.trim()) {
    return "Le nom de l'entreprise est obligatoire.";
  }
  if (field === "website") {
    const website = form.website.trim();
    if (website && !isValidHttpUrl(website)) return "Entrez une URL valide (https://…).";
  }
  return undefined;
}

export function validateCompanyForm(form: CompanyForm): CompanyFormErrors {
  const errors: CompanyFormErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateCompanyField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}

/** Maps FastAPI field error keys to the French inline copy of the design. */
export function mapCompanyServerErrors(fieldErrors?: FieldErrors): CompanyFormErrors {
  if (!fieldErrors) return {};
  const mapped: CompanyFormErrors = {};
  if (fieldErrors.name) mapped.name = "Le nom de l'entreprise est obligatoire.";
  if (fieldErrors.sector) mapped.sector = "Entrez un secteur valide (80 caractères maximum).";
  if (fieldErrors.city) mapped.city = "Entrez une ville valide (80 caractères maximum).";
  if (fieldErrors.website) mapped.website = "Entrez une URL valide (https://…).";
  return mapped;
}

/** Compact website label for the offer preview: "atlas-telecom.dz". */
export function displayWebsite(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./i, "");
    const path = url.pathname === "/" ? "" : url.pathname;
    return `${host}${path}`;
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/$/, "");
  }
}

export function isFirstCompanyConfiguration(
  company: Company | null,
  logoUrl: string | null,
): boolean {
  if (!company) return true;
  return (
    !company.sector.trim() &&
    !company.city.trim() &&
    !company.website.trim() &&
    !logoUrl &&
    !company.logo_path &&
    !company.logo_url
  );
}
