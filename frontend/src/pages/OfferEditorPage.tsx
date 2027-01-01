import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Eye,
  GraduationCap,
  Info,
  Lightbulb,
  MapPin,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { api, ApiError } from "@/api";
import type { Offer } from "@/api/types";
import { useAuth } from "@/auth";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/media/Avatar";
import {
  appendSkills,
  buildOfferInput,
  DURATION_OPTIONS,
  EMPTY_OFFER_FORM,
  focusOfferFieldIds,
  mapOfferServerErrors,
  MAX_SKILLS,
  OFFER_FIELD_IDS,
  offerFormFromOffer,
  offerFormFromSaved,
  validateOfferField,
  validateOfferForm,
  type OfferField,
  type OfferFormErrors,
  type OfferFormState,
} from "@/components/offers/offerForm";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, InfoNote, PanelHead, SectionHead, SkillTag } from "@/components/ui/card";
import { SelectField, TextareaField, TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { countLabel, fieldsToFix, offerRef } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Banner {
  tone: "success" | "destructive";
  title: string;
  text: string;
}

const SAVE_ERROR_TEXT =
  "Vérifiez votre connexion Internet puis réessayez. Votre saisie est conservée.";
const SCHOOL_ERROR_TEXT =
  "Une des écoles sélectionnées n'existe pas. Rechargez la liste puis réessayez.";

export default function OfferEditorPage() {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const editing = Boolean(offerId);
  const offerIdNumber = editing ? Number(offerId) : null;
  const validOfferId = offerIdNumber !== null && Number.isFinite(offerIdNumber);

  const {
    data: offer,
    loading: offerLoading,
    error: offerError,
    reload: reloadOffer,
  } = useAsyncData<Offer | null>(
    () =>
      validOfferId && offerIdNumber !== null ? api.offer(offerIdNumber) : Promise.resolve(null),
    [validOfferId, offerIdNumber],
  );
  const {
    data: schools,
    loading: schoolsLoading,
    error: schoolsError,
    reload: reloadSchools,
  } = useAsyncData(() => api.schools(), []);
  const { data: company } = useAsyncData(() => api.companyProfile().catch(() => null), []);

  const [initialized, setInitialized] = useState(!editing);
  const [form, setForm] = useState<OfferFormState>(EMPTY_OFFER_FORM);
  const [skillDraft, setSkillDraft] = useState("");
  const [errors, setErrors] = useState<OfferFormErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [published, setPublished] = useState(false);
  const [editSaved, setEditSaved] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!editing || !offer || initialized) return;
    setForm(offerFormFromOffer(offer));
    setInitialized(true);
  }, [editing, offer, initialized]);

  function focusFirstField(fields: OfferField[]) {
    if (!fields[0]) return;
    formRef.current?.querySelector<HTMLElement>(`#${OFFER_FIELD_IDS[fields[0]]}`)?.focus();
  }

  function updateField<K extends keyof OfferFormState>(
    field: K,
    value: OfferFormState[K],
    errorField?: OfferField,
  ) {
    const next = { ...form, [field]: value };
    setForm(next);
    setBanner(null);
    setSaveFailed(false);
    if (errorField && errors[errorField]) {
      setErrors((previous) => ({
        ...previous,
        [errorField]: validateOfferField(errorField, next),
      }));
    }
  }

  function blurField(field: OfferField) {
    setErrors((previous) => ({
      ...previous,
      [field]: validateOfferField(field, form),
    }));
  }

  function addSkillTokens(raw: string): OfferFormState {
    const { skills, overflow } = appendSkills(form.skills, raw);
    const next = { ...form, skills };
    setForm(next);
    setBanner(null);
    setSaveFailed(false);
    setErrors((previous) => ({
      ...previous,
      skills: overflow ? "20 compétences maximum." : validateOfferField("skills", next),
    }));
    return next;
  }

  function handleSkillInput(value: string) {
    if (!value.includes(",")) {
      setSkillDraft(value);
      return;
    }
    const parts = value.split(",");
    const complete = parts.slice(0, -1).join(",");
    const remainder = parts[parts.length - 1];
    if (complete.trim()) addSkillTokens(complete);
    setSkillDraft(remainder);
  }

  function commitSkillDraft() {
    if (!skillDraft.trim()) return;
    addSkillTokens(skillDraft);
    setSkillDraft("");
  }

  function handleSkillKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commitSkillDraft();
    }
  }

  function removeSkill(skill: string) {
    const next = { ...form, skills: form.skills.filter((item) => item !== skill) };
    setForm(next);
    setBanner(null);
    setSaveFailed(false);
    setErrors((previous) => ({ ...previous, skills: validateOfferField("skills", next) }));
  }

  function toggleSchool(schoolId: number) {
    const schoolIds = form.schoolIds.includes(schoolId)
      ? form.schoolIds.filter((id) => id !== schoolId)
      : [...form.schoolIds, schoolId];
    updateField("schoolIds", schoolIds);
  }

  function showValidation(nextErrors: OfferFormErrors, extraSchoolError = false) {
    const fields = focusOfferFieldIds(nextErrors);
    setErrors(nextErrors);
    const count = fields.length + (extraSchoolError ? 1 : 0);
    setBanner({
      tone: "destructive",
      title: "Vérifiez les champs signalés",
      text: extraSchoolError
        ? SCHOOL_ERROR_TEXT
        : fieldsToFix(
            count,
            editing ? "avant d'enregistrer votre offre" : "avant de publier votre offre",
          ),
    });
    focusFirstField(fields);
  }

  function handleFailure(failure: unknown) {
    const mapped =
      failure instanceof ApiError
        ? mapOfferServerErrors(failure.fieldErrors)
        : { errors: {}, schoolError: false };
    const fields = focusOfferFieldIds(mapped.errors);
    if (fields.length > 0 || mapped.schoolError) {
      if (mapped.schoolError) reloadSchools();
      showValidation(mapped.errors, mapped.schoolError);
      return;
    }
    setSaveFailed(true);
    const title = editing ? "Enregistrement impossible" : "Publication impossible";
    if (failure instanceof ApiError && failure.status === 422) {
      setBanner({
        tone: "destructive",
        title,
        text: "Vérifiez les champs du formulaire puis réessayez. Votre saisie est conservée.",
      });
    } else {
      setBanner({ tone: "destructive", title, text: SAVE_ERROR_TEXT });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || published || editSaved) return;
    const draft = skillDraft.trim();
    let nextForm = form;
    let nextErrors: OfferFormErrors = {};
    if (draft) {
      const { skills, overflow } = appendSkills(form.skills, draft);
      nextForm = { ...form, skills };
      setForm(nextForm);
      setSkillDraft("");
      if (overflow) nextErrors = { skills: "20 compétences maximum." };
    }
    const validated = validateOfferForm(nextForm);
    nextErrors = { ...nextErrors, ...validated };
    const fields = focusOfferFieldIds(nextErrors);
    setBanner(null);
    if (fields.length > 0) {
      showValidation(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildOfferInput(nextForm);
      if (editing && offerIdNumber !== null) {
        const saved = await api.updateOffer(offerIdNumber, payload);
        setForm(offerFormFromSaved(nextForm, saved));
        setErrors({});
        setSaveFailed(false);
        setEditSaved(true);
        setBanner({
          tone: "success",
          title: "Modifications enregistrées",
          text: "Vos modifications sont enregistrées. L'offre reste publiée et visible par les étudiants.",
        });
      } else {
        const created = await api.createOffer(payload);
        setForm(offerFormFromSaved(nextForm, created));
        setErrors({});
        setSaveFailed(false);
        setPublished(true);
        setBanner({
          tone: "success",
          title: "Offre publiée",
          text: "Votre offre est publiée et visible par les étudiants. Retrouvez-la dans votre tableau de bord.",
        });
      }
    } catch (failure) {
      handleFailure(failure);
    } finally {
      setSubmitting(false);
    }
  }

  function resetForAnotherOffer() {
    setForm(EMPTY_OFFER_FORM);
    setSkillDraft("");
    setErrors({});
    setBanner(null);
    setSaveFailed(false);
    setPublished(false);
    setEditSaved(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const eyebrow = editing ? `${offerRef(offerIdNumber ?? 0)} · Édition` : "Nouvelle offre";
  const title = editing ? "Modifier l'offre" : "Publier une offre";
  const description = editing
    ? "Mettez à jour le stage, les compétences ou les écoles ciblées. L'offre reste publiée et visible par les étudiants."
    : "Décrivez le stage et les compétences attendues. L'offre est publiée dès que le formulaire est valide.";

  if (editing && offerLoading && !offer)
    return <OfferEditorSkeleton eyebrow={eyebrow} title={title} />;

  if (editing && offerError && !offer) {
    return (
      <div>
        <PageHeader eyebrow={eyebrow} title={title} description={description} />
        <StatePanel
          icon={CircleAlert}
          tone="danger"
          title="Impossible de charger l'offre"
          action={
            <Button type="button" onClick={reloadOffer}>
              Réessayer
            </Button>
          }
        >
          Vérifiez votre connexion Internet puis réessayez.
        </StatePanel>
      </div>
    );
  }

  const schoolList = schools ?? [];
  const companyName = company?.name?.trim() || user?.full_name || "Votre entreprise";
  const companyMeta = [company?.sector, company?.city].filter(Boolean).join(" · ");
  const durationOptions = DURATION_OPTIONS.includes(form.durationMonths)
    ? DURATION_OPTIONS
    : [...DURATION_OPTIONS, form.durationMonths].sort((a, b) => a - b);
  const isLocked = submitting;

  const headerActions = editing ? (
    editSaved ? (
      <Button
        type="button"
        size="md"
        onClick={() => navigate("/company")}
        className="w-full sm:w-auto"
      >
        Retour au tableau de bord
      </Button>
    ) : (
      <>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => navigate("/company")}
          disabled={submitting}
        >
          Annuler
        </Button>
        <Button type="submit" form="offer-form" size="md" loading={submitting}>
          {submitting ? (
            <>
              <Spinner size={16} />
              Enregistrement…
            </>
          ) : saveFailed ? (
            "Réessayer"
          ) : (
            "Enregistrer"
          )}
        </Button>
      </>
    )
  ) : published ? (
    <>
      <Button type="button" variant="secondary" size="md" onClick={() => navigate("/company")}>
        Retour au tableau de bord
      </Button>
      <Button type="button" size="md" onClick={resetForAnotherOffer}>
        Publier une autre offre
      </Button>
    </>
  ) : (
    <>
      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={() => navigate("/company")}
        disabled={submitting}
      >
        Annuler
      </Button>
      <Button type="submit" form="offer-form" size="md" loading={submitting}>
        {submitting ? (
          <>
            <Spinner size={16} />
            Publication…
          </>
        ) : saveFailed ? (
          "Réessayer"
        ) : (
          "Publier"
        )}
      </Button>
    </>
  );

  const mobileActions = editing ? (
    editSaved ? (
      <div className="flex flex-col gap-2 lg:hidden">
        <Button type="button" onClick={() => navigate("/company")} className="w-full">
          Retour au tableau de bord
        </Button>
      </div>
    ) : (
      <div className="flex flex-col gap-2 lg:hidden">
        <Button type="submit" form="offer-form" loading={submitting} className="w-full">
          {submitting ? (
            <>
              <Spinner size={16} />
              Enregistrement…
            </>
          ) : saveFailed ? (
            "Réessayer"
          ) : (
            "Enregistrer"
          )}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate("/company")}
          disabled={submitting}
          className="w-full"
        >
          Annuler
        </Button>
      </div>
    )
  ) : published ? (
    <div className="flex flex-col gap-2 lg:hidden">
      <Button type="button" onClick={resetForAnotherOffer} className="w-full">
        Publier une autre offre
      </Button>
      <Button
        type="button"
        variant="secondary"
        onClick={() => navigate("/company")}
        className="w-full"
      >
        Retour au tableau de bord
      </Button>
    </div>
  ) : (
    <div className="flex flex-col gap-2 lg:hidden">
      <Button type="submit" form="offer-form" loading={submitting} className="w-full">
        {submitting ? (
          <>
            <Spinner size={16} />
            Publication…
          </>
        ) : saveFailed ? (
          "Réessayer"
        ) : (
          "Publier"
        )}
      </Button>
      <Button
        type="button"
        variant="secondary"
        onClick={() => navigate("/company")}
        disabled={submitting}
        className="w-full"
      >
        Annuler
      </Button>
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:gap-2">
            {headerActions}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          {banner ? (
            <Alert tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
              {banner.text}
            </Alert>
          ) : null}

          <form
            id="offer-form"
            ref={formRef}
            noValidate
            aria-busy={submitting || undefined}
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
          >
            <Card className="flex flex-col gap-5">
              <SectionHead
                index="01"
                title="Le stage"
                description="Ce que l'étudiant lit en premier : intitulé, missions, ville et durée."
              />
              <TextField
                id={OFFER_FIELD_IDS.title}
                label="Titre de l'offre"
                placeholder="Ex. Stage Ingénieur Frontend React"
                maxLength={160}
                value={form.title}
                onChange={(event) => updateField("title", event.target.value, "title")}
                onBlur={() => blurField("title")}
                error={errors.title}
                hint="Ce que l'étudiant lit en premier."
                disabled={isLocked}
              />
              <TextareaField
                id={OFFER_FIELD_IDS.description}
                label="Description de la mission"
                placeholder="Missions, équipe, encadrement, ce que l'étudiant va apprendre…"
                className="min-h-[160px]"
                maxLength={8000}
                value={form.description}
                onChange={(event) => updateField("description", event.target.value, "description")}
                onBlur={() => blurField("description")}
                error={errors.description}
                hint="10 caractères minimum. Missions, équipe, encadrement, ce que l'étudiant va apprendre."
                disabled={isLocked}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id={OFFER_FIELD_IDS.city}
                  label="Ville"
                  placeholder="Ex. Alger"
                  maxLength={80}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value, "city")}
                  onBlur={() => blurField("city")}
                  error={errors.city}
                  disabled={isLocked}
                />
                <SelectField
                  id={OFFER_FIELD_IDS.duration}
                  label="Durée"
                  value={String(form.durationMonths)}
                  onChange={(event) =>
                    updateField("durationMonths", Number(event.target.value), "duration")
                  }
                  onBlur={() => blurField("duration")}
                  error={errors.duration}
                  disabled={isLocked}
                >
                  {durationOptions.map((months) => (
                    <option key={months} value={months}>
                      {months} mois
                    </option>
                  ))}
                </SelectField>
              </div>
            </Card>

            <Card className="flex flex-col gap-4">
              <SectionHead
                index="02"
                title="Compétences demandées"
                description="Chaque compétence compte à égalité dans le score de correspondance affiché aux étudiants."
              />

              <div className="flex items-start gap-2">
                <TextField
                  id={OFFER_FIELD_IDS.skills}
                  label="Compétence"
                  placeholder="React, Python, SQL…"
                  maxLength={80}
                  value={skillDraft}
                  onChange={(event) => handleSkillInput(event.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  error={errors.skills}
                  disabled={isLocked}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={commitSkillDraft}
                  disabled={isLocked}
                  className="mt-7 h-12 shrink-0"
                >
                  Ajouter
                </Button>
              </div>

              {form.skills.length === 0 ? (
                <p className="flex items-start gap-2 text-[13px] leading-[1.45] text-slate-11">
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-10"
                    strokeWidth={1.8}
                  />
                  Aucune compétence : le score ne pourra pas être calculé.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {form.skills.map((skill) => (
                    <SkillTag
                      key={skill}
                      onRemove={isLocked ? undefined : () => removeSkill(skill)}
                      removeLabel={`Retirer ${skill}`}
                    >
                      {skill}
                    </SkillTag>
                  ))}
                </div>
              )}

              <p className="text-[13px] leading-[1.45] text-slate-11">
                Entrée ou virgule ajoute la compétence · {MAX_SKILLS} compétences maximum. Les
                compétences sont normalisées : « JS » et « JavaScript » comptent pour la même
                compétence.
              </p>
            </Card>

            {mobileActions}
          </form>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap
                  aria-hidden="true"
                  className="h-4 w-4 text-royal-9"
                  strokeWidth={1.8}
                />
                <h2 className="text-base font-semibold leading-6 text-foreground">
                  Écoles ciblées
                </h2>
              </div>
              <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">
                Ne rien cocher rend l'offre visible par toutes les écoles.
              </p>
            </div>

            {schoolsLoading ? (
              <div className="flex flex-col gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : schoolsError ? (
              <div className="flex flex-col items-start gap-2 text-[13px] leading-[1.45] text-slate-11">
                <p>Impossible de charger la liste des écoles.</p>
                <Button type="button" variant="secondary" size="sm" onClick={reloadSchools}>
                  Réessayer
                </Button>
              </div>
            ) : schoolList.length === 0 ? (
              <p className="text-[13px] leading-[1.45] text-slate-11">
                Aucune école disponible pour le moment.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {schoolList.map((school) => {
                  const checked = form.schoolIds.includes(school.id);
                  return (
                    <button
                      key={school.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleSchool(school.id)}
                      disabled={isLocked}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                        checked
                          ? "border-royal-8 bg-royal-2"
                          : "border-slate-6 bg-card hover:bg-slate-2",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid h-4 w-4 shrink-0 place-items-center rounded border",
                          checked
                            ? "border-royal-9 bg-royal-9 text-white"
                            : "border-slate-8 bg-card",
                        )}
                      >
                        {checked ? <Check className="h-3 w-3" strokeWidth={2.4} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium leading-5 text-slate-12">
                          {school.name}
                        </span>
                        <span className="block text-xs leading-4 text-slate-11">{school.city}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-5 pt-3 text-xs">
              <span className="text-slate-11">Ciblage</span>
              <span
                className={cn(
                  "font-semibold",
                  form.schoolIds.length > 0 ? "text-royal-11" : "text-slate-12",
                )}
              >
                {form.schoolIds.length === 0
                  ? "Toutes les écoles"
                  : countLabel(form.schoolIds.length, "école ciblée", "écoles ciblées")}
              </span>
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <PanelHead
              icon={Eye}
              title="Aperçu de l'offre"
              description="Ce que verront les étudiants dans la liste et sur le détail."
            />
            <div className="rounded-xl border border-slate-5 bg-slate-2 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-label text-royal-11">
                Offre de stage
              </p>
              <p className="mt-1.5 text-[15px] font-semibold leading-snug text-foreground">
                {form.title.trim() || "Titre de l'offre"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-label text-slate-11">
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {form.city.trim() || "Ville"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {form.durationMonths} mois
                </span>
              </div>
              <div className="my-3 h-px w-full bg-slate-5" />
              <div className="flex items-center gap-2 text-xs text-slate-11">
                <Avatar role="company" name={companyName} src={company?.logo_url} size={24} />
                <span className="min-w-0 truncate">
                  <span className="font-semibold text-foreground">{companyName}</span>
                  {companyMeta ? ` · ${companyMeta}` : ""}
                </span>
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-label text-slate-10">
                Compétences demandées
              </p>
              {form.skills.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {form.skills.map((skill) => (
                    <SkillTag key={skill} size="sm">
                      {skill}
                    </SkillTag>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-[13px] leading-[1.45] text-slate-11">
                  Aucune compétence renseignée.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <PanelHead icon={Lightbulb} title="Règles de publication" />
            <ul className="mt-3 flex flex-col gap-2.5">
              {[
                "Toutes les compétences comptent à égalité dans le score de correspondance.",
                "Les compétences sont normalisées : « JS » et « JavaScript » comptent pour la même compétence.",
                "Une offre modifiée reste visible avec ses candidatures ; la clôture retire l'offre du catalogue sans effacer l'historique.",
              ].map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2 text-[13px] leading-[1.45] text-slate-11"
                >
                  <CircleCheck
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-jade-9"
                    strokeWidth={1.8}
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </Card>

          <InfoNote>
            Seul un formulaire valide publie l'offre : un brouillon n'est jamais visible par les
            étudiants.
          </InfoNote>
        </aside>
      </div>
    </div>
  );
}

function OfferEditorSkeleton({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description="Mettez à jour le stage, les compétences ou les écoles ciblées. L'offre reste publiée et visible par les étudiants."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="flex items-center gap-3 text-[15px] font-medium text-slate-11">
            <Spinner size={24} />
            Chargement de l'offre…
          </p>
          <Card className="flex flex-col gap-5">
            <Skeleton className="h-5 w-36" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-12 w-full rounded-[9px]" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-40 w-full rounded-[9px]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 w-full rounded-[9px]" />
              <Skeleton className="h-12 w-full rounded-[9px]" />
            </div>
          </Card>
          <Card className="flex flex-col gap-4">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-12 w-full rounded-[9px]" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-60 max-w-full" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </Card>
          <Card className="flex flex-col gap-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </Card>
        </aside>
      </div>
    </div>
  );
}
