import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { api, tokenStore, type RegisterInput, type Role, type User } from "@/api";

/** Landing route for each role after sign-in / sign-up. */
export function homeFor(role: Role): string {
  return role === "student" ? "/offers" : "/company";
}

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) {
      setReady(true);
      return;
    }
    let cancelled = false;
    api
      .me()
      .then((current) => {
        if (!cancelled && tokenStore.get() === token) setUser(current);
      })
      .catch(() => {
        // Only drop the token that failed, never a newer session started meanwhile.
        if (tokenStore.get() === token) tokenStore.clear();
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: async (email, password) => {
        const session = await api.login(email, password);
        tokenStore.set(session.access_token);
        setUser(session.user);
        return session.user;
      },
      register: async (input) => {
        const session = await api.register(input);
        tokenStore.set(session.access_token);
        setUser(session.user);
        return session.user;
      },
      logout: () => {
        tokenStore.clear();
        setUser(null);
      },
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
