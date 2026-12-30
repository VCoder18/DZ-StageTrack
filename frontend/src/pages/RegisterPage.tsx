import { Link } from "react-router-dom";

export default function RegisterPage() {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">Inscription</p>
      <h1 className="mt-1 text-[35px] font-bold leading-10 tracking-[-0.01em] text-foreground">
        Créer un compte
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">
        Choisissez votre profil et renseignez vos informations.
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
        Le formulaire d&apos;inscription sera branché ici.
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <Link
          to="/connexion"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
