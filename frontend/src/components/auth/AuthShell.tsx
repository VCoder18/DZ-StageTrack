import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { AuthShowcase, CompactHero, type AuthVariant } from "./AuthShowcase";
import { Brand } from "./Brand";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  variant: AuthVariant;
  children: ReactNode;
}

const SWITCH = {
  connexion: { to: "/register", label: "Créer un compte" },
  inscription: { to: "/login", label: "Se connecter" },
} as const;

/**
 * Split auth layout: 660 px form column on the left, Royal Blue showcase panel
 * on the right at >= 1280 px. Below that, a compact top bar and hero card sit
 * above the form (mobile-first, 390 px reference frame).
 */
export function AuthShell({ variant, children }: AuthShellProps) {
  const other = SWITCH[variant];
  return (
    <div className="auth-scope min-h-screen w-full bg-white font-sans">
      {/* Mobile / tablet top bar */}
      <header className="border-b border-[#e0e1e6] bg-white px-4 py-3 xl:hidden">
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3">
          <Brand />
          <Link
            to={other.to}
            className="rounded-md text-sm font-semibold leading-5 text-royal-11 transition-colors hover:text-royal-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {other.label}
          </Link>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-57px)] xl:min-h-screen">
        <div className="mx-auto flex w-full max-w-[480px] flex-col items-start px-5 pb-6 pt-4 xl:mx-0 xl:w-[660px] xl:max-w-none xl:shrink-0 xl:px-12 xl:pb-10 xl:pt-10">
          <div className="hidden xl:flex">
            <Brand />
          </div>

          <div className="mt-4 w-full xl:hidden">
            <CompactHero variant={variant} />
          </div>

          <main
            className={cn(
              "mt-6 w-full xl:mx-auto xl:mt-12",
              variant === "connexion" ? "xl:max-w-[384px]" : "xl:max-w-[440px]",
            )}
          >
            {children}
          </main>
        </div>

        <AuthShowcase variant={variant} />
      </div>
    </div>
  );
}
