import { Clock3, Layers, ShieldCheck } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";

import { BrandMark } from "@/components/brand/BrandMark";

const FEATURES = [
  {
    icon: ShieldCheck,
    label: "Offres réservées aux écoles partenaires",
  },
  {
    icon: Layers,
    label: "Score de correspondance automatique",
  },
  {
    icon: Clock3,
    label: "Suivi clair de chaque candidature",
  },
];

export function AuthLayout() {
  const { pathname } = useLocation();
  const isLogin = pathname.startsWith("/connexion");
  const switchLabel = isLogin ? "Créer un compte" : "Se connecter";
  const switchTo = isLogin ? "/inscription" : "/connexion";

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-5 lg:hidden">
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none"
            aria-label="Accueil StageTrack"
          >
            <BrandMark />
          </Link>
          <Link
            to={switchTo}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {switchLabel}
          </Link>
        </header>

        <div className="hidden items-center px-10 pt-10 lg:flex">
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none"
            aria-label="Accueil StageTrack"
          >
            <BrandMark />
          </Link>
        </div>

        <main className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>

      <aside className="hidden p-4 lg:block">
        <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-iris-9 to-iris-10 p-10 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.18),transparent_45%),radial-gradient(circle_at_85%_90%,rgba(255,255,255,0.12),transparent_40%)]"
          />
          <div className="relative">
            <BrandMark tone="onDark" />
            <p className="mt-10 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium text-white ring-1 ring-inset ring-white/15">
              Plateforme stages &amp; PFE · Algérie
            </p>
            <h1 className="mt-5 max-w-lg text-[35px] font-bold leading-10 tracking-[-0.01em]">
              Le stage qui vous correspond, suivi de bout en bout.
            </h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-iris-1/90">
              Offres réservées aux écoles partenaires, candidatures structurées, étapes claires.
            </p>
          </div>

          <ul className="relative mt-auto space-y-3 pt-10">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li
                  key={feature.label}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10">
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  {feature.label}
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
