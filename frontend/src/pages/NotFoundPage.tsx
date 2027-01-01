import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

import { BrandMark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-2 px-4 py-5 sm:px-8 sm:py-6">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link to="/" className="inline-flex rounded-md focus-visible:outline-none">
          <BrandMark />
        </Link>
      </div>
      <main className="mx-auto mt-10 w-full max-w-[480px] sm:mt-16">
        <div className="rounded-2xl border border-slate-6 bg-card p-6 shadow-card sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-royal-3 text-royal-11">
            <Compass aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-label text-royal-11">
            Erreur 404
          </p>
          <h1 className="mt-1.5 text-2xl font-bold leading-tight tracking-[-0.01em] text-foreground sm:text-[28px]">
            Page introuvable
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-11">
            La page que vous cherchez n'existe pas ou a été déplacée. Vérifiez l'adresse ou revenez
            à l'accueil.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="secondary" className="w-full sm:w-auto">
              <Link to="/offers">Offres de stage</Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
