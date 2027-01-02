import { useRef, useState, type FormEvent } from "react";
import { BriefcaseBusiness } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextareaField, TextField } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  EXPERIENCE_FIELD_IDS,
  EXPERIENCE_FIELD_ORDER,
  experienceFormValuesToInput,
  experienceToFormValues,
  firstInvalidField,
  revalidateVisibleErrors,
  saveFailureMessage,
  validateExperienceForm,
  type ExperienceField,
  type ExperienceFormErrors,
  type ExperienceFormValues,
} from "@/components/cv/cvValidation";
import type { Experience } from "@/api/types";

interface ExperienceFormProps {
  mode: "create" | "edit";
  initial?: Experience;
  onCancel: () => void;
  onSubmit: (values: Experience) => Promise<void>;
}

/** Inline experience card (create / edit) with blur + submit validation. */
export function ExperienceForm({ mode, initial, onCancel, onSubmit }: ExperienceFormProps) {
  const [values, setValues] = useState<ExperienceFormValues>(() => experienceToFormValues(initial));
  const [errors, setErrors] = useState<ExperienceFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function updateValue(field: ExperienceField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    setSaveError(null);
    if (Object.keys(errors).length > 0) {
      setErrors((previous) => revalidateVisibleErrors(previous, validateExperienceForm(next)));
    }
  }

  function blurField(field: ExperienceField) {
    const nextErrors = validateExperienceForm(values);
    setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
  }

  function focusField(field: ExperienceField) {
    formRef.current?.querySelector<HTMLElement>(`#${EXPERIENCE_FIELD_IDS[field]}`)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validateExperienceForm(values);
    setErrors(nextErrors);
    const first = firstInvalidField(nextErrors, EXPERIENCE_FIELD_ORDER);
    if (first) {
      focusField(first);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await onSubmit(experienceFormValuesToInput(values));
    } catch (failure) {
      setSaveError(saveFailureMessage(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
          <BriefcaseBusiness aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </span>
        <div>
          <h3 className="text-base font-semibold leading-snug text-foreground">
            {mode === "create" ? "Nouvelle expérience" : "Modifier l'expérience"}
          </h3>
          <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
            {mode === "create"
              ? "Ajoutez un stage, un emploi ou une expérience associative."
              : "Mettez à jour les informations de cette expérience."}
          </p>
        </div>
      </div>

      {saveError ? (
        <Alert tone="destructive" title="Enregistrement impossible">
          {saveError}
        </Alert>
      ) : null}

      <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id={EXPERIENCE_FIELD_IDS.title}
            label="Poste"
            placeholder="Ex. Stage Développeur Backend"
            maxLength={120}
            value={values.title}
            onChange={(event) => updateValue("title", event.target.value)}
            onBlur={() => blurField("title")}
            error={errors.title}
            disabled={saving}
          />
          <TextField
            id={EXPERIENCE_FIELD_IDS.company}
            label="Entreprise"
            placeholder="Ex. Yassir Tech"
            maxLength={120}
            value={values.company}
            onChange={(event) => updateValue("company", event.target.value)}
            onBlur={() => blurField("company")}
            error={errors.company}
            disabled={saving}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id={EXPERIENCE_FIELD_IDS.startDate}
            label="Date de début"
            placeholder="MM/AAAA"
            inputMode="numeric"
            maxLength={7}
            value={values.startDate}
            onChange={(event) => updateValue("startDate", event.target.value)}
            onBlur={() => blurField("startDate")}
            error={errors.startDate}
            disabled={saving}
          />
          <TextField
            id={EXPERIENCE_FIELD_IDS.endDate}
            label="Date de fin"
            placeholder="MM/AAAA"
            inputMode="numeric"
            maxLength={7}
            value={values.endDate}
            onChange={(event) => updateValue("endDate", event.target.value)}
            onBlur={() => blurField("endDate")}
            error={errors.endDate}
            disabled={saving}
          />
        </div>
        <TextareaField
          id={EXPERIENCE_FIELD_IDS.description}
          label="Description"
          placeholder="Décrivez vos missions et vos résultats…"
          className="min-h-[120px]"
          maxLength={2000}
          value={values.description}
          onChange={(event) => updateValue("description", event.target.value)}
          onBlur={() => blurField("description")}
          error={errors.description}
          hint="Décrivez vos missions et vos résultats en quelques phrases."
          disabled={saving}
        />

        <div className="flex flex-col-reverse gap-2 border-t border-slate-5 pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={saving}
            className="w-full sm:w-auto"
          >
            Annuler
          </Button>
          <Button type="submit" loading={saving} className="w-full sm:w-auto">
            {saving ? (
              <>
                <Spinner size={16} />
                Enregistrement…
              </>
            ) : saveError ? (
              "Réessayer"
            ) : mode === "create" ? (
              "Ajouter l'expérience"
            ) : (
              "Enregistrer les modifications"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
