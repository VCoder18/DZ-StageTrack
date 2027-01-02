import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

import { ApiError, type Role } from "@/api";
import { homeFor, useAuth } from "@/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthShell } from "@/components/auth/AuthShell";
import { RoleCard } from "@/components/auth/RoleCard";
import {
  EMAIL_TAKEN_ERROR,
  validateEmail,
  validateFullName,
  validatePassword,
} from "@/components/auth/validation";
import { PasswordField, TextField } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface RegisterErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

interface RegisterAlert {
  title: string;
  text: string;
}

export default function RegisterPage() {
  const { register, user, ready } = useAuth();
  const navigate = useNavigate();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [alert, setAlert] = useState<RegisterAlert | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const focusAfterSubmit = useRef(false);

  // Focus the email field once the inputs are enabled again after a 409, so
  // the user can correct the address or follow the sign-in link.
  useEffect(() => {
    if (submitting || !focusAfterSubmit.current) return;
    focusAfterSubmit.current = false;
    emailRef.current?.focus();
  }, [submitting]);

  function changeRole(value: Role) {
    setRole(value);
    if (errors.fullName) {
      setErrors((prev) => ({ ...prev, fullName: validateFullName(value, fullName) }));
    }
  }

  function changeFullName(value: string) {
    setFullName(value);
    if (errors.fullName) {
      setErrors((prev) => ({ ...prev, fullName: validateFullName(role, value) }));
    }
  }

  function changeEmail(value: string) {
    setEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  }

  function changePassword(value: string) {
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const next: RegisterErrors = {
      fullName: validateFullName(role, fullName),
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(next);
    setAlert(null);
    if (next.fullName || next.email || next.password) {
      if (next.fullName) nameRef.current?.focus();
      else if (next.email) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        email: email.trim(),
        password,
        full_name: fullName.trim(),
        role,
      });
      navigate(homeFor(created.role), { replace: true });
    } catch (failure) {
      if (failure instanceof ApiError) {
        if (failure.status === 409) {
          setErrors({ email: EMAIL_TAKEN_ERROR });
          focusAfterSubmit.current = true;
        } else if (failure.status === 0) {
          setAlert({
            title: "Inscription impossible",
            text: "Vérifiez votre connexion Internet puis réessayez.",
          });
        } else if (failure.status === 422) {
          setAlert({
            title: "Inscription impossible",
            text: "Vérifiez les champs du formulaire puis réessayez.",
          });
        } else {
          setAlert({ title: "Inscription impossible", text: failure.message });
        }
      } else {
        setAlert({
          title: "Inscription impossible",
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

  const isCompany = role === "company";

  return (
    <AuthShell variant="inscription">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-bold leading-[1.29] tracking-[-0.01em] text-foreground xl:text-[35px] xl:leading-[1.14]">
          Créer un compte
        </h1>
        <p className="text-[15px] leading-[1.5] text-muted-foreground xl:text-base">
          Choisissez votre profil et renseignez vos informations.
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
        className={cn("flex flex-col", alert ? "mt-4" : "mt-0")}
      >
        <div className="mt-5 xl:mt-6">
          <p id="register-role-label" className="text-sm font-medium leading-5 text-foreground">
            Je suis
          </p>
          <RadioGroupPrimitive.Root
            value={role}
            onValueChange={(value) => changeRole(value as Role)}
            disabled={submitting}
            aria-labelledby="register-role-label"
            aria-describedby="register-role-hint"
            className={cn(
              "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4",
              submitting && "opacity-60",
            )}
          >
            <RoleCard
              value="student"
              title="Étudiant"
              description="Je cherche un stage ou un PFE."
              selected={role === "student"}
              disabled={submitting}
            />
            <RoleCard
              value="company"
              title="Entreprise"
              description="Je publie des offres de stage."
              selected={role === "company"}
              disabled={submitting}
            />
          </RadioGroupPrimitive.Root>
          <p
            id="register-role-hint"
            className="mt-3 text-[13px] leading-[1.4] text-muted-foreground"
          >
            Ce choix est définitif : il détermine votre espace.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <TextField
            id="register-name"
            label={isCompany ? "Nom de l'entreprise" : "Nom complet"}
            autoComplete={isCompany ? "organization" : "name"}
            placeholder={isCompany ? "Atlas Télécom" : "Amina Cherif"}
            maxLength={120}
            value={fullName}
            onChange={(event) => changeFullName(event.target.value)}
            onBlur={() =>
              setErrors((prev) => ({ ...prev, fullName: validateFullName(role, fullName) }))
            }
            error={errors.fullName}
            disabled={submitting}
            inputRef={nameRef}
          />
          <TextField
            id="register-email"
            label="Adresse email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="vous@exemple.dz"
            value={email}
            onChange={(event) => changeEmail(event.target.value)}
            onBlur={() => setErrors((prev) => ({ ...prev, email: validateEmail(email) }))}
            error={errors.email}
            errorSuffix={
              errors.email === EMAIL_TAKEN_ERROR ? (
                <>
                  <Link
                    to="/login"
                    className="font-semibold text-destructive-text underline underline-offset-2 hover:text-destructive-text-strong"
                  >
                    Connectez-vous
                  </Link>{" "}
                  plutôt.
                </>
              ) : undefined
            }
            disabled={submitting}
            inputRef={emailRef}
          />
          <PasswordField
            id="register-password"
            label="Mot de passe"
            hint="8 caractères minimum."
            autoComplete="new-password"
            placeholder="••••••••"
            maxLength={128}
            value={password}
            onChange={(event) => changePassword(event.target.value)}
            onBlur={() => setErrors((prev) => ({ ...prev, password: validatePassword(password) }))}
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
                Création du compte en cours…
              </>
            ) : (
              "Créer mon compte"
            )}
          </Button>
          <p className="flex flex-wrap items-center justify-center gap-1 text-sm leading-[1.43] text-muted-foreground">
            Déjà un compte ?{" "}
            <Link
              to="/login"
              aria-disabled={submitting || undefined}
              className={cn(
                "rounded-sm font-semibold text-royal-11 transition-colors hover:text-royal-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                submitting && "pointer-events-none opacity-50",
              )}
            >
              Se connecter
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
