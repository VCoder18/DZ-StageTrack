import {
  Building2,
  LayoutDashboard,
  Layers,
  LogOut,
  PlusCircle,
  Search,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import type { Role } from "@/api";
import { useAuth } from "@/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { Avatar } from "@/components/media/Avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: Record<Role, NavItem[]> = {
  student: [
    { to: "/offers", label: "Offres de stage", icon: Search },
    { to: "/applications", label: "Mes candidatures", icon: Layers },
    { to: "/profile", label: "Mon profil / CV", icon: UserRound },
  ],
  company: [
    { to: "/company", label: "Tableau de bord", icon: LayoutDashboard, end: true },
    { to: "/company/offers/new", label: "Publier une offre", icon: PlusCircle },
    { to: "/company/profile", label: "Profil entreprise", icon: Building2 },
  ],
};

const SPACE_LABEL: Record<Role, string> = {
  student: "Espace étudiant",
  company: "Espace entreprise",
};

const SPACE_HINT: Record<Role, string> = {
  student: "Trouvez un stage ou un PFE et suivez vos candidatures.",
  company: "Gérez vos offres et votre fiche entreprise.",
};

const ROLE_LABEL: Record<Role, string> = {
  student: "Étudiant",
  company: "Entreprise",
};

function breadcrumbFor(pathname: string, role: Role): string {
  if (role === "student") {
    if (pathname.startsWith("/profile/cv")) return "Mon CV";
    if (pathname.startsWith("/profile")) return "Profil étudiant";
    if (pathname.startsWith("/applications")) return "Mes candidatures";
    return "Offres de stage";
  }
  if (pathname.startsWith("/company/profile")) return "Profil entreprise";
  if (pathname.endsWith("/edit")) return "Modifier l'offre";
  if (pathname.startsWith("/company/offers")) return "Publier une offre";
  return "Tableau de bord";
}

export function AppShell({ role }: { role: Role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function signOut() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-2 text-foreground">
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar role={role} name={user?.full_name ?? ""} onSignOut={signOut} />

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileBar role={role} name={user?.full_name ?? ""} onSignOut={signOut} />
          <Topbar role={role} current={breadcrumbFor(location.pathname, role)} />
          <main className="app-shell-main min-w-0 flex-1">
            <div className="app-shell-content mx-auto w-full max-w-[1192px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ role, name, onSignOut }: { role: Role; name: string; onSignOut: () => void }) {
  return (
    <aside className="app-shell-sidebar no-print shrink-0 border-b border-slate-6 bg-card md:sticky md:top-0 md:flex md:h-screen md:w-[248px] md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex flex-col gap-4 px-4 py-4 md:h-full md:gap-0 md:px-6 md:py-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to={role === "student" ? "/offers" : "/company"}
            className="rounded-md focus-visible:outline-none"
            aria-label="Accueil StageTrack"
          >
            <BrandMark />
          </Link>
          <span className="inline-flex shrink-0 items-center rounded-full bg-slate-3 px-2.5 py-1 text-[11px] font-medium text-slate-11 md:hidden">
            {SPACE_LABEL[role]}
          </span>
        </div>

        <div className="hidden md:mt-8 md:block">
          <p className="text-xs font-semibold uppercase tracking-label text-slate-10">
            {SPACE_LABEL[role]}
          </p>
          <p className="mt-1.5 text-[13px] leading-[1.45] text-slate-11">{SPACE_HINT[role]}</p>
        </div>

        <nav
          aria-label="Navigation principale"
          className="no-scrollbar -mx-1 flex flex-row gap-1 overflow-x-auto px-1 md:mx-0 md:mt-6 md:flex-col md:overflow-visible md:px-0"
        >
          {NAV_ITEMS[role].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "group flex shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm transition-colors md:shrink",
                    isActive
                      ? "bg-royal-3 font-medium text-royal-11"
                      : "text-slate-11 hover:bg-slate-3 hover:text-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={isActive ? "text-royal-9" : "text-slate-10"}
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto hidden border-t border-slate-6 pt-4 md:block">
          <div className="flex items-center gap-2.5">
            <Avatar role={role} name={name} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-4 text-foreground">
                {name || ROLE_LABEL[role]}
              </p>
              <p className="mt-0.5 text-xs leading-4 text-slate-11">{ROLE_LABEL[role]}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onSignOut}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="h-8 w-8 shrink-0 text-slate-11 hover:text-foreground"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
            </Button>
          </div>
          <p className="mt-3 text-[11px] leading-4 text-slate-10">DZ-StageTrack · 2026</p>
        </div>
      </div>
    </aside>
  );
}

function MobileBar({ role, name, onSignOut }: { role: Role; name: string; onSignOut: () => void }) {
  return (
    <header className="app-shell-mobile no-print flex items-center justify-between gap-3 border-b border-slate-6 bg-card px-4 py-3 md:hidden">
      <Link
        to={role === "student" ? "/offers" : "/company"}
        className="rounded-md focus-visible:outline-none"
        aria-label="Accueil StageTrack"
      >
        <BrandMark />
      </Link>
      <div className="flex items-center gap-1.5">
        <Avatar role={role} name={name} size={32} />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onSignOut}
          aria-label="Se déconnecter"
          title="Se déconnecter"
          className="h-9 w-9 text-slate-11 hover:text-foreground"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
        </Button>
      </div>
    </header>
  );
}

function Topbar({ role, current }: { role: Role; current: string }) {
  return (
    <div className="app-shell-topbar no-print hidden h-14 shrink-0 items-center border-b border-slate-6 bg-card px-8 md:flex">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-[13px] leading-5">
        <span className="text-slate-11">{SPACE_LABEL[role]}</span>
        <span aria-hidden="true" className="text-slate-9">
          ›
        </span>
        <span className="font-medium text-foreground">{current}</span>
      </nav>
    </div>
  );
}
