import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { ApiError } from "@/api";
import { homeFor, useAuth } from "@/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField, TextField } from "@/components/auth/fields";
import { EMAIL_RE, INVALID_EMAIL } from "@/components/auth/validation";
import { cn } from "@/lib/utils";

const DEMO = [
  { role: "Étudiant", email: "amine@stagetrack.dz", password: "Student123!" },
  { role: "Entreprise", email: "company@stagetrack.dz", password: "Company123!" },
] as const;

interface LoginErrors {
  email?: string;
  password?: string;
}

interface LoginAlert {
  title: string;
  text: string;
}

function validate(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  const trimmed = email.trim();
  if (!trimmed) errors.email = "Entrez votre adresse email.";
  else if (!EMAIL_RE.test(trimmed)) errors.email = INVALID_EMAIL;
  if (!password) errors.password = "Entrez votre mot de passe.";
  return errors;
}

export default function LoginPage() {
  const { login, user, ready } = useAuth();
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [alert, setAlert] = useState<LoginAlert | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const focusAfterSubmit = useRef(false);

  // Move focus to the email field once the inputs are enabled again after a
  // failed sign-in, so the retry starts from the first field.
  useEffect(() => {
    if (submitting || !focusAfterSubmit.current) return;
    focusAfterSubmit.current = false;
    emailRef.current?.focus();
  }, [submitting]);

  function changeEmail(value: string) {
    setEmail(value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: validate(value, password).email }));
  }

  function changePassword(value: string) {
    setPassword(value);
    if (errors.password)
      setErrors((prev) => ({ ...prev, password: value ? undefined : prev.password }));
  }

  function blurEmail() {
    const next = validate(email, password);
    setErrors((prev) => ({ ...prev, email: next.email }));
  }

  function blurPassword() {
    setErrors((prev) => ({
      ...prev,
      password: password ? undefined : "Entrez votre mot de passe.",
    }));
  }

  function fillDemo(account: (typeof DEMO)[number]) {
    if (submitting) return;
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setAlert(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const next = validate(email, password);
    setErrors(next);
    setAlert(null);
    if (next.email || next.password) {
      if (next.email) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      navigate(homeFor(signedIn.role), { replace: true });
    } catch (failure) {
      if (failure instanceof ApiError) {
        if (failure.status === 401) {
          setErrors({});
          setAlert({
            title: "Email ou mot de passe incorrect",
            text: "Vérifiez vos identifiants puis réessayez.",
          });
          focusAfterSubmit.current = true;
        } else if (failure.status === 0) {
          setAlert({
            title: "Connexion impossible",
            text: "Vérifiez votre connexion Internet puis réessayez.",
          });
        } else {
          setAlert({ title: "Connexion impossible", text: failure.message });
        }
      } else {
        setAlert({
          title: "Connexion impossible",
          text: "Une erreur est survenue. Réessayez dans un instant.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (ready && user) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  return (
    <AuthShell variant="connexion">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-bold leading-[1.29] tracking-[-0.01em] text-foreground xl:text-[35px] xl:leading-[1.14]">
          Se connecter
        </h1>
        <p className="text-[15px] leading-[1.5] text-muted-foreground xl:text-base">
          Accédez à votre espace StageTrack.
        </p>
      </div>

      {alert ? (
        <Alert
          tone="destructive"
          title={alert.title}
          onDismiss={() => setAlert(null)}
          className="mt-4 xl:mt-6"
        >
          {alert.text}
        </Alert>
      ) : null}

      <form
        noValidate
        aria-busy={submitting || undefined}
        onSubmit={submit}
        className={cn("flex flex-col", alert ? "mt-4" : "mt-6 xl:mt-8")}
      >
        <div className="flex flex-col gap-4">
          <TextField
            id="login-email"
            label="Adresse email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="vous@exemple.dz"
            value={email}
            onChange={(event) => changeEmail(event.target.value)}
            onBlur={blurEmail}
            error={errors.email}
            disabled={submitting}
            inputRef={emailRef}
          />
          <PasswordField
            id="login-password"
            label="Mot de passe"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => changePassword(event.target.value)}
            onBlur={blurPassword}
            error={errors.password}
            disabled={submitting}
            shown={shown}
            onToggleShown={() => setShown((value) => !value)}
            inputRef={passwordRef}
          />
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <Button type="submit" loading={submitting} className="w-full">
            {submitting ? (
              <>
                <Spinner size={16} />
                Connexion en cours…
              </>
            ) : (
              "Se connecter"
            )}
          </Button>
          <p className="flex flex-wrap items-center justify-center gap-1 text-sm leading-[1.43] text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link
              to="/register"
              aria-disabled={submitting || undefined}
              className={cn(
                "rounded-sm font-semibold text-royal-11 transition-colors hover:text-royal-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                submitting && "pointer-events-none opacity-50",
              )}
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </form>

      <section
        aria-label="Comptes de démonstration"
        className={cn(
          "mt-6 flex flex-col gap-3 xl:mt-8",
          submitting && "pointer-events-none opacity-50",
        )}
      >
        <p className="text-[13px] font-medium leading-[1.4] text-muted-foreground">
          Comptes de démonstration
        </p>
        {DEMO.map((account) => {
          const filled = email === account.email && password === account.password;
          return (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account)}
              disabled={submitting}
              aria-label={`Remplir le formulaire avec le compte ${account.role} ${account.email}`}
              className={cn(
                "flex w-full items-center gap-3 rounded-[10px] border bg-card px-4 py-3 text-left transition-colors",
                "hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                "disabled:pointer-events-none",
                filled ? "border-royal-6 bg-royal-1" : "border-input",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-medium leading-[1.33] text-muted-foreground">
                  {account.role}
                </span>
                <span className="truncate text-sm leading-[1.43] text-foreground">
                  {account.email}
                </span>
              </span>
              <span className="shrink-0 text-[13px] font-semibold leading-[1.4] text-royal-11">
                {filled ? "Rempli" : "Remplir"}
              </span>
            </button>
          );
        })}
      </section>
    </AuthShell>
  );
}
