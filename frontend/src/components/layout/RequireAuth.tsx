import { Navigate, Outlet } from "react-router-dom";

import { homeFor, useAuth } from "@/auth";
import type { Role } from "@/api";
import { Spinner } from "@/components/ui/spinner";

/** Gate for authenticated areas: redirects to /login or to the user's own space. */
export function RequireAuth({ role }: { role?: Role }) {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-background text-sm text-muted-foreground">
        <Spinner size={24} />
        Chargement…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />;

  return <Outlet />;
}
