import * as React from "react";
import { Link } from "react-router-dom";
import { CircleAlert, Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Exact server-driven 409 copy; rendered with an inline link to /login. */
export const EMAIL_TAKEN_ERROR = "Cette adresse est déjà utilisée. Connectez-vous plutôt.";

interface FieldErrorProps {
  id: string;
  children: React.ReactNode;
}

/** Inline field error: Lucide circle-alert + red-11 message, announced as an alert. */
export function FieldError({ id, children }: FieldErrorProps) {
  const isTaken = children === EMAIL_TAKEN_ERROR;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 text-[13px] leading-[1.4] text-destructive-text"
    >
      <CircleAlert
        aria-hidden="true"
        className="mt-[3px] h-[14px] w-[14px] shrink-0 text-[#e5484d]"
        strokeWidth={1.8}
      />
      <span>
        {isTaken ? (
          <>
            Cette adresse est déjà utilisée.{" "}
            <Link
              to="/login"
              className="font-semibold text-destructive-text underline underline-offset-2 hover:text-destructive-text-strong"
            >
              Connectez-vous
            </Link>{" "}
            plutôt.
          </>
        ) : (
          children
        )}
      </span>
    </p>
  );
}

interface FieldFrameProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function FieldFrame({ id, label, error, hint, children }: FieldFrameProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <Label htmlFor={id} className="text-sm leading-5">
        {label}
      </Label>
      {children}
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] leading-[1.4] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export interface TextFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "id" | "className"
> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}

/** shadcn Input + Label + hint/error line (TextField). */
export function TextField({
  id,
  label,
  error,
  hint,
  className,
  inputRef,
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <Input
        ref={inputRef}
        id={id}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...inputProps}
      />
    </FieldFrame>
  );
}

export interface PasswordFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "id" | "type" | "className"
> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  shown: boolean;
  onToggleShown: () => void;
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}

/** Password field with the Lucide eye/eye-off reveal toggle (aria-pressed). */
export function PasswordField({
  id,
  label,
  error,
  hint,
  shown,
  onToggleShown,
  className,
  disabled,
  inputRef,
  ...inputProps
}: PasswordFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          type={shown ? "text" : "password"}
          className={cn("pr-12", className)}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          {...inputProps}
        />
        <button
          type="button"
          onClick={onToggleShown}
          disabled={disabled}
          aria-pressed={shown}
          aria-label={shown ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-controls={id}
          className={cn(
            "absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:pointer-events-none disabled:opacity-50",
            error ? "text-[#e5484d] hover:text-[#ce2c31]" : "text-[#8b8d98] hover:text-foreground",
          )}
        >
          {shown ? (
            <EyeOff aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.7} />
          ) : (
            <Eye aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.7} />
          )}
        </button>
      </div>
    </FieldFrame>
  );
}
