import {
  Building2,
  LayoutDashboard,
  Layers,
  PlusCircle,
  Search,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

export type Role = "student" | "company";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: Record<Role, NavItem[]> = {
  student: [
    { to: "/offres", label: "Offres de stage", icon: Search },
    { to: "/candidatures", label: "Mes candidatures", icon: Layers },
    { to: "/profil", label: "Mon profil / CV", icon: UserRound },
  ],
  company: [
    { to: "/entreprise", label: "Tableau de bord", icon: LayoutDashboard, end: true },
    { to: "/entreprise/offres/nouvelle", label: "Publier une offre", icon: PlusCircle },
    { to: "/entreprise/profil", label: "Profil entreprise", icon: Building2 },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  student: "Espace étudiant",
  company: "Espace entreprise",
};

export function AppShell({ role }: { role: Role }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar role={role} />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:px-8 md:py-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ role }: { role: Role }) {
  return (
    <aside className="sticky top-0 z-30 shrink-0 border-b border-border bg-card md:top-0 md:flex md:h-screen md:w-64 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex flex-col gap-3 px-4 py-3 md:h-full md:gap-0 md:px-5 md:py-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to={role === "student" ? "/offres" : "/entreprise"}
            className="rounded-md focus-visible:outline-none"
            aria-label="Accueil StageTrack"
          >
            <BrandMark />
          </Link>
          <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground md:hidden">
            {ROLE_LABEL[role]}
          </span>
        </div>

        <div className="hidden md:mt-8 md:block">
          <p className="text-xs font-medium uppercase tracking-label text-muted-foreground">
            {ROLE_LABEL[role]}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {role === "student"
              ? "Trouvez un stage ou un PFE et suivez vos candidatures."
              : "Publiez vos offres et suivez les candidats."}
          </p>
        </div>

        <nav
          aria-label="Navigation principale"
          className="no-scrollbar -mx-1 flex flex-row gap-1 overflow-x-auto px-1 md:mx-0 md:mt-8 md:flex-col md:overflow-visible md:px-0"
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
                    "group flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors md:shrink",
                    isActive
                      ? "bg-accent font-medium text-accent-foreground shadow-[inset_2px_0_0_0_rgb(var(--primary))]"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={isActive ? "text-primary" : "text-muted-foreground"}
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto hidden pt-8 md:block">
          <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            DZ-StageTrack · 2026
          </p>
        </div>
      </div>
    </aside>
  );
}
