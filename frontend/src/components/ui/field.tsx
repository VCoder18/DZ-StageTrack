import type { ReactNode } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FieldErrorProps {
  id: string;
  children: ReactNode;
}

/** Inline field error: Lucide circle-alert + red-11 message, announced as an alert. */
export function FieldError({ id, children }: FieldErrorProps) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 text-[13px] leading-[1.4] text-destructive-text"
    >
      <CircleAlert
        aria-hidden="true"
        className="mt-[3px] h-[14px] w-[14px] shrink-0 text-red-9"
        strokeWidth={1.8}
      />
      <span>{children}</span>
    </p>
  );
}

interface FieldFrameProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  errorSuffix?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FieldFrame({
  id,
  label,
  error,
  hint,
  errorSuffix,
  className,
  children,
}: FieldFrameProps) {
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <Label htmlFor={id} className="text-sm leading-5">
        {label}
      </Label>
      {children}
      {error ? (
        <FieldError id={`${id}-error`}>
          {error}
          {errorSuffix ? <> {errorSuffix}</> : null}
        </FieldError>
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

interface FieldSharedProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  errorSuffix?: ReactNode;
  className?: string;
}

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className">, FieldSharedProps {
  inputRef?: React.Ref<HTMLInputElement>;
}

/** shadcn Input + Label + hint/error line (TextField). */
export function TextField({
  id,
  label,
  error,
  hint,
  errorSuffix,
  className,
  inputRef,
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} errorSuffix={errorSuffix}>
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

export interface TextareaFieldProps
  extends
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className">,
    FieldSharedProps {
  textareaRef?: React.Ref<HTMLTextAreaElement>;
}

export function TextareaField({
  id,
  label,
  error,
  hint,
  errorSuffix,
  className,
  textareaRef,
  ...textareaProps
}: TextareaFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} errorSuffix={errorSuffix}>
      <Textarea
        ref={textareaRef}
        id={id}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...textareaProps}
      />
    </FieldFrame>
  );
}

export interface SelectFieldProps
  extends
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "className">,
    FieldSharedProps {
  selectRef?: React.Ref<HTMLSelectElement>;
}

export function SelectField({
  id,
  label,
  error,
  hint,
  errorSuffix,
  className,
  selectRef,
  children,
  ...selectProps
}: SelectFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} errorSuffix={errorSuffix}>
      <Select
        ref={selectRef}
        id={id}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...selectProps}
      >
        {children}
      </Select>
    </FieldFrame>
  );
}

export interface PasswordFieldProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type" | "className">,
    FieldSharedProps {
  shown: boolean;
  onToggleShown: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
}

/** Password field with the Lucide eye/eye-off reveal toggle (aria-pressed). */
export function PasswordField({
  id,
  label,
  error,
  hint,
  errorSuffix,
  shown,
  onToggleShown,
  className,
  disabled,
  inputRef,
  ...inputProps
}: PasswordFieldProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} errorSuffix={errorSuffix}>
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
            error ? "text-red-9 hover:text-red-11" : "text-slate-9 hover:text-foreground",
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
