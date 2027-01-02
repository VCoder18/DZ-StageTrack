const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const TOKEN_KEY = "stagetrack_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export type FieldErrors = Record<string, string>;

const NETWORK_ERROR =
  "Serveur injoignable. L'hébergement gratuit peut mettre ~30 s à se réveiller, réessayez.";

export class ApiError extends Error {
  status: number;
  fieldErrors?: FieldErrors;

  constructor(status: number, message: string, fieldErrors?: FieldErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ValidationItem {
  loc?: unknown[];
  msg?: string;
}

function fieldNameFromLocation(location: unknown): string | undefined {
  if (!Array.isArray(location)) return undefined;
  const parts = location.filter((part) => typeof part === "string") as string[];
  const field = parts[parts.length - 1];
  if (!field || field === "body" || field === "query" || field === "path") return undefined;
  return field;
}

function parseValidationDetail(detail: ValidationItem[]): {
  fieldErrors: FieldErrors;
  message: string;
} {
  const fieldErrors: FieldErrors = {};
  const messages: string[] = [];
  for (const item of detail) {
    const msg = item.msg ?? "Champ invalide";
    messages.push(msg);
    const field = fieldNameFromLocation(item.loc);
    if (field && !fieldErrors[field]) fieldErrors[field] = msg;
  }
  return { fieldErrors, message: messages.join(", ") || "Champ invalide" };
}

function readError(body: unknown, status: number): { message: string; fieldErrors?: FieldErrors } {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return { message: detail };
  if (Array.isArray(detail)) {
    const { fieldErrors, message } = parseValidationDetail(detail as ValidationItem[]);
    return { message, fieldErrors };
  }
  if (status === 401) return { message: "Session expirée, reconnectez-vous" };
  if (status === 403) return { message: "Vous n'avez pas les droits pour cette action" };
  if (status === 404) return { message: "Ressource introuvable" };
  if (status === 413) return { message: "Le fichier envoyé est trop volumineux" };
  return { message: "Une erreur est survenue" };
}

/**
 * Central HTTP client: attaches the JWT Bearer token, lets the browser set the
 * multipart boundary for FormData bodies, and maps failures to ApiError.
 */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  const headers: Record<string, string> = {};
  if (!isFormData) headers["Content-Type"] = "application/json";
  if (init.headers) Object.assign(headers, init.headers as Record<string, string>);
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, NETWORK_ERROR);
  }

  if (response.status === 204 || response.status === 205) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const { message, fieldErrors } = readError(body, response.status);
    throw new ApiError(response.status, message, fieldErrors);
  }
  return body as T;
}

/** True when a request failed before any HTTP response (offline, DNS, CORS, timeout). */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 0;
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/** Multipart body for the avatar and logo upload endpoints (field `file`). */
export function uploadForm(file: File): RequestInit {
  const body = new FormData();
  body.append("file", file);
  return { method: "PUT", body };
}
