import { request } from "./client";

export { ApiError, tokenStore } from "./client";

export type Role = "student" | "company";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
}

export interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
  role: Role;
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  user: User;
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
};
