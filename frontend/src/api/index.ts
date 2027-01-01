import { ApiError, request, uploadForm } from "./client";
import type {
  Application,
  ApplicationInput,
  AuthSession,
  Company,
  CompanyInput,
  MediaUploadResponse,
  Offer,
  OfferListItem,
  OfferInput,
  RegisterInput,
  School,
  Specialty,
  StudentProfile,
  StudentProfileInput,
  User,
} from "./types";

export { ApiError, isNetworkError, errorMessage, tokenStore } from "./client";
export type { FieldErrors } from "./client";
export type * from "./types";

/** The Jira contract exposes /api/schools; the prototype used /api/meta/schools. */
async function withReferentialFallback<T>(primary: string, legacy: string): Promise<T> {
  try {
    return await request<T>(primary);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return request<T>(legacy);
    throw error;
  }
}

/** Edit uses PUT in the prototype; a 405 falls back to PATCH for newer routers. */
async function requestEditOffer(offerId: number, input: OfferInput): Promise<Offer> {
  const payload = JSON.stringify(input);
  try {
    return await request<Offer>(`/api/offers/${offerId}`, { method: "PUT", body: payload });
  } catch (error) {
    if (error instanceof ApiError && error.status === 405) {
      return request<Offer>(`/api/offers/${offerId}`, { method: "PATCH", body: payload });
    }
    throw error;
  }
}

/** Manual close PUBLISHED -> CLOSED: DELETE in the prototype, PATCH status otherwise. */
async function requestCloseOffer(offerId: number): Promise<void> {
  try {
    await request<void>(`/api/offers/${offerId}`, { method: "DELETE" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 405) {
      await request<Offer>(`/api/offers/${offerId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CLOSED" }),
      });
      return;
    }
    throw error;
  }
}

export const api = {
  register: (input: RegisterInput) =>
    request<AuthSession>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  login: (email: string, password: string) =>
    request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<User>("/api/auth/me"),

  schools: () => withReferentialFallback<School[]>("/api/schools", "/api/meta/schools"),
  specialties: (schoolId?: number | null) => {
    const query = schoolId ? `?school_id=${schoolId}` : "";
    return withReferentialFallback<Specialty[]>(
      `/api/specialties${query}`,
      `/api/meta/specialties${query}`,
    );
  },

  studentProfile: () => request<StudentProfile>("/api/students/me"),
  saveStudentProfile: (input: StudentProfileInput) =>
    request<StudentProfile>("/api/students/me", {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  uploadAvatar: (file: File) =>
    request<MediaUploadResponse>("/api/students/me/avatar", uploadForm(file)),
  deleteAvatar: () => request<void>("/api/students/me/avatar", { method: "DELETE" }),

  companyProfile: () => request<Company>("/api/companies/me"),
  saveCompanyProfile: (input: CompanyInput) =>
    request<Company>("/api/companies/me", {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  uploadLogo: (file: File) =>
    request<MediaUploadResponse>("/api/companies/me/logo", uploadForm(file)),
  deleteLogo: () => request<void>("/api/companies/me/logo", { method: "DELETE" }),

  offers: (filters: { q?: string; city?: string; schoolId?: number | null } = {}) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.city) params.set("city", filters.city);
    if (filters.schoolId) params.set("school_id", String(filters.schoolId));
    const query = params.toString();
    return request<OfferListItem[]>(`/api/offers${query ? `?${query}` : ""}`);
  },
  offer: (offerId: number) => request<Offer>(`/api/offers/${offerId}`),
  createOffer: (input: OfferInput) =>
    request<Offer>("/api/offers", { method: "POST", body: JSON.stringify(input) }),
  updateOffer: requestEditOffer,
  closeOffer: requestCloseOffer,
  applyToOffer: (offerId: number, input: ApplicationInput) =>
    request<Application>(`/api/offers/${offerId}/applications`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
};
