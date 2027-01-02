import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

import { api, ApiError } from "@/api";
import type { School, Specialty, StudentProfile } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/media/Avatar";
import { ProfileImageUpload, type MediaNotice } from "@/components/media/ProfileImageUpload";
import {
  buildStudentProfileInput,
  FIELD_IDS,
  focusFieldIds,
  isFirstStudentConfiguration,
  LEVEL_OPTIONS,
  mapStudentServerErrors,
  preservedProfileFields,
  studentFormFromProfile,
  validateStudentField,
  validateStudentForm,
  type PreservedProfileFields,
  type StudentField,
  type StudentForm,
  type StudentFormErrors,
} from "@/components/profile/studentForm";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PanelHead, SectionHead } from "@/components/ui/card";
import { SelectField, TextareaField, TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { excerpt } from "@/lib/format";

interface Banner {
  tone: "success" | "destructive";
  title: string;
  text: string;
}

const LOADED_DESCRIPTION =
  "Renseignez votre parcours et votre présentation : les entreprises les consultent lorsque vous postulez.";
const EMPTY_DESCRIPTION =
  "Complétez votre profil pour que les entreprises sachent qui vous êtes et d'où vous venez.";
const SAVE_ERROR_TEXT =
  "Vérifiez votre connexion Internet puis réessayez. Votre saisie est conservée.";
const EMPTY_FORM: StudentForm = {
  full_name: "",
  school_id: null,
  specialty_id: null,
  level: "",
  city: "",
  headline: "",
  summary: "",
};
const EMPTY_PRESERVED: PreservedProfileFields = {
  github_username: "",
  skills: [],
  educations: [],
  experiences: [],
};

export default function ProfilePage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [profile, schools] = await Promise.all([api.studentProfile(), api.schools()]);
    return { profile, schools };
  }, []);
  const [initialized, setInitialized] = useState(false);
  const [form, setForm] = useState<StudentForm>(EMPTY_FORM);
  const [preserved, setPreserved] = useState<PreservedProfileFields>(EMPTY_PRESERVED);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [specialtiesLoading, setSpecialtiesLoading] = useState(false);
  const [specialtiesError, setSpecialtiesError] = useState<string | null>(null);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function applyProfile(profile: StudentProfile, keepAvatar: boolean) {
    setForm(studentFormFromProfile(profile));
    setPreserved(preservedProfileFields(profile));
    if (profile.avatar_url !== undefined) setAvatarUrl(profile.avatar_url);
    else if (!keepAvatar) setAvatarUrl(null);
  }

  useEffect(() => {
    if (!data || initialized) return;
    applyProfile(data.profile, false);
    setSchools(data.schools);
    setInitialized(true);
    // Only sync the first load; later edits stay local until save.
  }, [data, initialized]);

  useEffect(() => {
    if (!initialized) return;
    if (form.school_id === null) {
      setSpecialties([]);
      setSpecialtiesError(null);
      setSpecialtiesLoading(false);
      return;
    }
    let cancelled = false;
    setSpecialtiesLoading(true);
    setSpecialtiesError(null);
    api
      .specialties(form.school_id)
      .then((list) => {
        if (!cancelled) setSpecialties(list);
      })
      .catch(() => {
        if (!cancelled) {
          setSpecialties([]);
          setSpecialtiesError("Impossible de charger les spécialités de cette école.");
        }
      })
      .finally(() => {
        if (!cancelled) setSpecialtiesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form.school_id, initialized]);

  function focusFirstField(fields: StudentField[]) {
    if (!fields[0]) return;
    formRef.current?.querySelector<HTMLElement>(`#${FIELD_IDS[fields[0]]}`)?.focus();
  }

  function updateField<K extends StudentField>(field: K, value: StudentForm[K]) {
    const next = { ...form, [field]: value };
    setForm(next);
    setBanner(null);
    setSaveFailed(false);
    if (errors[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateStudentField(field, next),
      }));
    }
  }

  function blurField(field: StudentField) {
    setErrors((previous) => ({
      ...previous,
      [field]: validateStudentField(field, form),
    }));
  }

  function changeSchool(value: string) {
    const schoolId = value ? Number(value) : null;
    const next = { ...form, school_id: schoolId, specialty_id: null };
    setForm(next);
    setBanner(null);
    setSaveFailed(false);
    setErrors((previous) => ({
      ...previous,
      school_id: validateStudentField("school_id", next),
      specialty_id: undefined,
    }));
  }

  async function handleUploadAvatar(file: File) {
    const response = await api.uploadAvatar(file);
    if (response.avatar_url) setAvatarUrl(response.avatar_url);
  }

  async function handleRemoveAvatar() {
    await api.deleteAvatar();
    setAvatarUrl(null);
  }

  function handleNotice(notice: MediaNotice | null) {
    setBanner(notice ? { tone: "success", title: notice.title, text: notice.text } : null);
  }

  function showValidation(nextErrors: StudentFormErrors) {
    const fields = focusFieldIds(nextErrors);
    setErrors(nextErrors);
    setBanner({
      tone: "destructive",
      title: "Vérifiez les champs signalés",
      text: "Corrigez les champs signalés avant d'enregistrer votre profil.",
    });
    focusFirstField(fields);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validateStudentForm(form);
    setBanner(null);
    if (focusFieldIds(nextErrors).length > 0) {
      showValidation(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const saved = await api.saveStudentProfile(buildStudentProfileInput(form, preserved));
      applyProfile(saved, true);
      setErrors({});
      setSaveFailed(false);
      setBanner({
        tone: "success",
        title: "Profil enregistré",
        text: "Vos informations sont à jour et visibles par les entreprises.",
      });
    } catch (failure) {
      const serverErrors =
        failure instanceof ApiError ? mapStudentServerErrors(failure.fieldErrors) : {};
      const fields = focusFieldIds(serverErrors);
      if (fields.length > 0) {
        showValidation(serverErrors);
      } else if (failure instanceof ApiError && failure.status === 422) {
        setSaveFailed(true);
        setBanner({
          tone: "destructive",
          title: "Enregistrement impossible",
          text: "Corrigez les champs du formulaire puis réessayez. Votre saisie est conservée.",
        });
      } else {
        setSaveFailed(true);
        setBanner({
          tone: "destructive",
          title: "Enregistrement impossible",
          text: SAVE_ERROR_TEXT,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) return <ProfileSkeleton />;

  if (error && !data) {
    return (
      <div>
        <PageHeader title="Profil étudiant" description={LOADED_DESCRIPTION} />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <StatePanel
            icon={CircleAlert}
            tone="danger"
            title="Impossible de charger votre profil"
            action={
              <Button type="button" onClick={reload}>
                Réessayer
              </Button>
            }
          >
            Vérifiez votre connexion Internet puis réessayez.
          </StatePanel>
          <RailSkeleton />
        </div>
      </div>
    );
  }

  const profile = data?.profile ?? null;
  const firstConfiguration = isFirstStudentConfiguration(profile, avatarUrl);
  const schoolName = schools.find((school) => school.id === form.school_id)?.name ?? "";
  const specialtyName =
    specialties.find((specialty) => specialty.id === form.specialty_id)?.name ??
    (profile && profile.specialty_id === form.specialty_id ? profile.specialty_name : "");
  const levelOptions = LEVEL_OPTIONS.includes(form.level as (typeof LEVEL_OPTIONS)[number])
    ? [...LEVEL_OPTIONS]
    : form.level
      ? [form.level, ...LEVEL_OPTIONS]
      : [...LEVEL_OPTIONS];

  const submitLabel = saveFailed
    ? "Réessayer"
    : firstConfiguration
      ? "Créer mon profil"
      : "Enregistrer les modifications";

  return (
    <div>
      <PageHeader
        title="Profil étudiant"
        description={firstConfiguration ? EMPTY_DESCRIPTION : LOADED_DESCRIPTION}
        badge={
          <Badge tone={firstConfiguration ? "royal" : "jade"}>
            {firstConfiguration ? "Première configuration" : "Visible par les entreprises"}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form
          ref={formRef}
          noValidate
          aria-busy={saving || undefined}
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-col gap-4"
        >
          {banner ? (
            <Alert tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
              {banner.text}
            </Alert>
          ) : null}

          <Card className="flex flex-col gap-6">
            <section className="flex flex-col gap-4">
              <SectionHead
                title="Identité"
                description="Votre nom tel qu'il apparaît sur vos candidatures."
              />
              <ProfileImageUpload
                role="student"
                name={form.full_name}
                imageUrl={avatarUrl}
                disabled={saving}
                onUpload={handleUploadAvatar}
                onRemove={handleRemoveAvatar}
                onNotice={handleNotice}
              />
              <TextField
                id={FIELD_IDS.full_name}
                label="Nom complet"
                placeholder="Ex. Amine Cherif"
                autoComplete="name"
                maxLength={120}
                value={form.full_name}
                onChange={(event) => updateField("full_name", event.target.value)}
                onBlur={() => blurField("full_name")}
                error={errors.full_name}
                disabled={saving}
              />
            </section>

            <section className="flex flex-col gap-4 border-t border-slate-5 pt-6">
              <SectionHead
                title="Parcours"
                description="Votre école détermine les offres auxquelles vous pouvez postuler."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id={FIELD_IDS.school_id}
                  label="École"
                  value={form.school_id === null ? "" : String(form.school_id)}
                  onChange={(event) => changeSchool(event.target.value)}
                  onBlur={() => blurField("school_id")}
                  error={errors.school_id}
                  hint="Sans école renseignée, vous ne pouvez pas encore postuler."
                  disabled={saving}
                >
                  <option value="">Sélectionnez votre école</option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  id={FIELD_IDS.specialty_id}
                  label="Spécialité"
                  value={form.specialty_id === null ? "" : String(form.specialty_id)}
                  onChange={(event) =>
                    updateField(
                      "specialty_id",
                      event.target.value ? Number(event.target.value) : null,
                    )
                  }
                  onBlur={() => blurField("specialty_id")}
                  error={errors.specialty_id}
                  hint={
                    specialtiesError ??
                    (specialtiesLoading
                      ? "Chargement des spécialités…"
                      : "Les spécialités dépendent de l'école choisie.")
                  }
                  disabled={saving || form.school_id === null || specialtiesLoading}
                >
                  <option value="">Sélectionnez votre spécialité</option>
                  {specialties.map((specialty) => (
                    <option key={specialty.id} value={specialty.id}>
                      {specialty.name}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id={FIELD_IDS.level}
                  label="Niveau"
                  value={form.level}
                  onChange={(event) => updateField("level", event.target.value)}
                  onBlur={() => blurField("level")}
                  error={errors.level}
                  hint="Votre niveau actuel en 2026."
                  disabled={saving}
                >
                  <option value="">Sélectionnez votre niveau</option>
                  {levelOptions.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  id={FIELD_IDS.city}
                  label="Ville"
                  placeholder="Ex. Alger"
                  autoComplete="address-level2"
                  maxLength={80}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  onBlur={() => blurField("city")}
                  error={errors.city}
                  disabled={saving}
                />
              </div>
            </section>

            <section className="flex flex-col gap-4 border-t border-slate-5 pt-6">
              <SectionHead
                title="Présentation"
                description="Une accroche courte et un résumé pour vous présenter aux entreprises."
              />
              <TextField
                id={FIELD_IDS.headline}
                label="Accroche"
                placeholder="Ex. Étudiant en 3e année Informatique, passionné par le développement web"
                maxLength={100}
                value={form.headline}
                onChange={(event) => updateField("headline", event.target.value)}
                onBlur={() => blurField("headline")}
                error={errors.headline}
                hint="Une phrase courte, 100 caractères maximum."
                disabled={saving}
              />
              <TextareaField
                id={FIELD_IDS.summary}
                label="Résumé"
                placeholder="Décrivez votre parcours, vos projets et vos objectifs…"
                className="min-h-[132px]"
                maxLength={4000}
                value={form.summary}
                onChange={(event) => updateField("summary", event.target.value)}
                onBlur={() => blurField("summary")}
                error={errors.summary}
                hint="20 caractères minimum."
                disabled={saving}
              />
            </section>

            <div className="flex justify-end border-t border-slate-5 pt-4">
              <Button type="submit" loading={saving} className="w-full sm:w-auto">
                {saving ? (
                  <>
                    <Spinner size={16} />
                    Enregistrement…
                  </>
                ) : (
                  submitLabel
                )}
              </Button>
            </div>
          </Card>
        </form>

        <ProfilePreviewRail
          form={form}
          avatarUrl={avatarUrl}
          schoolName={schoolName}
          specialtyName={specialtyName}
        />
      </div>
    </div>
  );
}

function ProfilePreviewRail({
  form,
  avatarUrl,
  schoolName,
  specialtyName,
}: {
  form: StudentForm;
  avatarUrl: string | null;
  schoolName: string;
  specialtyName: string;
}) {
  const name = form.full_name.trim();
  const pathLine = `${schoolName || "école"} · ${specialtyName || "spécialité"}`;
  const levelCity = `${form.level || "niveau"} · ${form.city.trim() || "ville"}`;
  const headline = form.headline.trim();
  const summary = form.summary.trim();
  const hasSchool = form.school_id !== null;

  return (
    <aside className="flex min-w-0 flex-col gap-4">
      <Card>
        <h2 className="text-base font-semibold leading-6 text-foreground">
          Aperçu de votre profil
        </h2>
        <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">
          Ce que verront les entreprises sur vos candidatures.
        </p>

        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-slate-2 p-4">
          <div className="flex items-start gap-3">
            <Avatar role="student" name={name} src={avatarUrl} size={40} />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-snug text-foreground">
                {name || "Votre nom"}
              </p>
              <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">{pathLine}</p>
              <p className="text-[13px] leading-[1.45] text-slate-11">{levelCity}</p>
            </div>
          </div>
          <div className="h-px w-full bg-slate-5" />
          <p className="text-[13px] leading-[1.5] text-slate-11">
            {headline || "Votre accroche apparaîtra ici."}
          </p>
          <p className="text-[13px] leading-[1.5] text-slate-11">
            {summary ? excerpt(summary, 140) : "Votre résumé apparaîtra ici."}
          </p>
          <div className="flex items-start gap-2 border-t border-slate-5 pt-3 text-[13px] leading-[1.45]">
            {hasSchool ? (
              <>
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-jade-9"
                  strokeWidth={1.8}
                />
                <span className="text-slate-11">Éligible aux offres réservées à votre école</span>
              </>
            ) : (
              <>
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-10"
                  strokeWidth={1.8}
                />
                <span className="text-slate-11">Sans école, la candidature est bloquée.</span>
              </>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <PanelHead title="Conseil" />
        <p className="mt-2 text-[13px] leading-[1.5] text-slate-11">
          Choisissez la même école que dans vos formations : elle sert au ciblage des offres et à
          votre éligibilité.
        </p>
      </Card>

      <Card>
        <p className="text-[13px] leading-[1.5] text-slate-11">
          Sans école renseignée, vous pouvez consulter les offres mais pas encore postuler.
        </p>
      </Card>
    </aside>
  );
}

function RailSkeleton() {
  return (
    <aside className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </Card>
      <Card className="flex flex-col gap-2">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </Card>
    </aside>
  );
}

function ProfileSkeleton() {
  return (
    <div>
      <PageHeader title="Profil étudiant" description={LOADED_DESCRIPTION} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="flex items-center gap-3 text-[15px] font-medium text-slate-11">
            <Spinner size={24} />
            Chargement de votre profil…
          </p>
          <Card className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-72 max-w-full" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-24 w-24 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-9 w-36" />
                  <Skeleton className="h-4 w-60 max-w-full" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
              </div>
            </div>
            <div className="flex flex-col gap-4 border-t border-slate-5 pt-6">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-80 max-w-full" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-12 w-full rounded-[9px]" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
              </div>
            </div>
            <div className="flex flex-col gap-4 border-t border-slate-5 pt-6">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-12 w-full rounded-[9px]" />
              <Skeleton className="h-32 w-full rounded-[9px]" />
            </div>
          </Card>
        </div>
        <RailSkeleton />
      </div>
    </div>
  );
}
