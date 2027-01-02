import { useRef, useState, type FormEvent } from "react";
import { GraduationCap } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  EDUCATION_FIELD_IDS,
  EDUCATION_FIELD_ORDER,
  educationFormValuesToInput,
  educationToFormValues,
  firstInvalidField,
  revalidateVisibleErrors,
  saveFailureMessage,
  validateEducationForm,
  type EducationField,
  type EducationFormErrors,
  type EducationFormValues,
} from "@/components/cv/cvValidation";
import type { Education } from "@/api/types";

interface EducationFormProps {
  mode: "create" | "edit";
  initial?: Education;
  onCancel: () => void;
  onSubmit: (values: Education) => Promise<void>;
}

/** Inline formation card (create / edit) with blur + submit validation. */
export function EducationForm({ mode, initial, onCancel, onSubmit }: EducationFormProps) {
  const [values, setValues] = useState<EducationFormValues>(() => educationToFormValues(initial));
  const [errors, setErrors] = useState<EducationFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function updateValue(field: EducationField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    setSaveError(null);
    if (Object.keys(errors).length > 0) {
      setErrors((previous) => revalidateVisibleErrors(previous, validateEducationForm(next)));
    }
  }

  function blurField(field: EducationField) {
    const nextErrors = validateEducationForm(values);
    setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
  }

  function focusField(field: EducationField) {
    formRef.current?.querySelector<HTMLElement>(`#${EDUCATION_FIELD_IDS[field]}`)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validateEducationForm(values);
    setErrors(nextErrors);
    const first = firstInvalidField(nextErrors, EDUCATION_FIELD_ORDER);
    if (first) {
      focusField(first);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await onSubmit(educationFormValuesToInput(values));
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
          <GraduationCap aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </span>
        <div>
          <h3 className="text-base font-semibold leading-snug text-foreground">
            {mode === "create" ? "Nouvelle formation" : "Modifier la formation"}
          </h3>
          <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
            {mode === "create"
              ? "Renseignez le diplôme et l'établissement."
              : "Mettez à jour le diplôme et l'établissement."}
          </p>
        </div>
      </div>

      {saveError ? (
        <Alert tone="destructive" title="Enregistrement impossible">
          {saveError}
        </Alert>
      ) : null}

      <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          id={EDUCATION_FIELD_IDS.degree}
          label="Diplôme"
          placeholder="Ex. Licence Informatique"
          maxLength={120}
          value={values.degree}
          onChange={(event) => updateValue("degree", event.target.value)}
          onBlur={() => blurField("degree")}
          error={errors.degree}
          disabled={saving}
        />
        <TextField
          id={EDUCATION_FIELD_IDS.school}
          label="Établissement"
          placeholder="Ex. Université USTHB"
          maxLength={160}
          value={values.school}
          onChange={(event) => updateValue("school", event.target.value)}
          onBlur={() => blurField("school")}
          error={errors.school}
          disabled={saving}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id={EDUCATION_FIELD_IDS.startYear}
            label="Année de début"
            placeholder="2022"
            inputMode="numeric"
            maxLength={4}
            value={values.startYear}
            onChange={(event) => updateValue("startYear", event.target.value)}
            onBlur={() => blurField("startYear")}
            error={errors.startYear}
            disabled={saving}
          />
          <TextField
            id={EDUCATION_FIELD_IDS.endYear}
            label="Année de fin"
            placeholder="2025"
            inputMode="numeric"
            maxLength={4}
            value={values.endYear}
            onChange={(event) => updateValue("endYear", event.target.value)}
            onBlur={() => blurField("endYear")}
            error={errors.endYear}
            disabled={saving}
          />
        </div>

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
              "Ajouter la formation"
            ) : (
              "Enregistrer les modifications"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
