# API client

Central HTTP client for the frontend:

- `client.ts` — `request<T>()` with `Authorization: Bearer` from `tokenStore`,
  `ApiError(status, message)` (status `0` = network failure) and FastAPI detail parsing.
- `index.ts` — typed auth endpoints (`api.register`, `api.login`, `api.me`) and the
  `Role` / `User` / `AuthSession` types.

Add new resource calls in `index.ts` using `request<T>()`.
