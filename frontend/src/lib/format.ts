const FR_LOCALE = "fr-FR";

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 31 décembre 2026 */
export function formatDateLong(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "";
  return date.toLocaleDateString(FR_LOCALE, { day: "numeric", month: "long", year: "numeric" });
}

/** 31 déc. 2026 */
export function formatDateShort(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "";
  return date.toLocaleDateString(FR_LOCALE, { day: "2-digit", month: "short", year: "numeric" });
}

export function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Two-letter monogram used by student avatars and company logo fallbacks. */
export function initials(name: string | null | undefined, max = 2): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return stripDiacritics(words[0]).slice(0, max).toUpperCase();
  return stripDiacritics(words[0][0] + words[1][0]).toUpperCase();
}

export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count > 1 ? plural : singular}`;
}

/** Truncate at a word boundary when possible, appending an ellipsis. */
export function excerpt(text: string, max: number): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= max) return normalized;
  const cut = normalized.slice(0, max);
  const wordBoundary = cut.lastIndexOf(" ");
  return `${(wordBoundary > max * 0.6 ? cut.slice(0, wordBoundary) : cut).trimEnd()}…`;
}

/** "31 déc. 2026" formatted for the uppercase ref line (OFF-001 · 31 DÉC. 2026). */
export function offerRefDate(value: string | null | undefined): string {
  return stripDiacritics(formatDateShort(value)).toUpperCase();
}

export function offerRef(id: number): string {
  return `OFF-${String(id).padStart(3, "0")}`;
}
