import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">Connexion</p>
      <h1 className="mt-1 text-[35px] font-bold leading-10 tracking-[-0.01em] text-foreground">
        Se connecter
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">
        Accédez à votre espace StageTrack.
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
        Le formulaire de connexion sera branché ici.
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link
          to="/inscription"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
