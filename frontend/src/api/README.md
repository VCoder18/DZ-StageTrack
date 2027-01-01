# API client

Central HTTP layer for the frontend:

- `client.ts`: `request<T>()` attaches `Authorization: Bearer` from `tokenStore`,
  supports JSON and multipart bodies (no forced JSON header for `FormData`), maps
  FastAPI failures to `ApiError(status, message, fieldErrors)` (status `0` = network
  failure) and exposes `isNetworkError` / `errorMessage`.
- `types.ts`: shared request and response contracts (auth, profiles, media uploads,
  schools/specialties, offers).
- `index.ts`: typed endpoints grouped on `api`:
  - auth: `register`, `login`, `me`
  - referential: `schools`, `specialties` (Jira route with prototype fallback)
  - student: `studentProfile`, `saveStudentProfile`, `uploadAvatar`, `deleteAvatar`
  - company: `companyProfile`, `saveCompanyProfile`, `uploadLogo`, `deleteLogo`
  - offers: `offers`, `offer`, `createOffer`, `updateOffer`, `closeOffer`, `applyToOffer`

Add new calls in `index.ts` through `request<T>()`; keep UI copy and error mapping in
the pages or feature components.
