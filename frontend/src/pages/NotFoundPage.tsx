import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-6 py-12">
      <div className="w-full max-w-md text-center">
        <p className="text-xs font-medium uppercase tracking-label text-muted-foreground">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.01em] text-foreground">
          Page introuvable
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          La page demandée n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
