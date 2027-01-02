export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INVALID_EMAIL = "Adresse email invalide, par exemple nom@ecole.dz.";
export const EMAIL_TAKEN_ERROR = "Cette adresse est déjà utilisée.";

/** Register form validation (empty email is reported as invalid). */
export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed || !EMAIL_RE.test(trimmed)) return INVALID_EMAIL;
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  return value.length < 8 ? "8 caractères minimum." : undefined;
}

export function validateFullName(role: "student" | "company", value: string): string | undefined {
  if (value.trim().length >= 2) return undefined;
  return role === "company"
    ? "Entrez le nom de votre entreprise (2 caractères minimum)."
    : "Entrez votre nom complet (2 caractères minimum).";
}
