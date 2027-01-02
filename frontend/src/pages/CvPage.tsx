import { useState } from "react";
import { BriefcaseBusiness, CircleAlert, GraduationCap, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";

import { api } from "@/api";
import type { Education, Experience, StudentProfile } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import { CVPreview } from "@/components/cv/CVPreview";
import { CvEntryCard } from "@/components/cv/CvEntryCard";
import { EducationForm } from "@/components/cv/EducationForm";
import { ExperienceForm } from "@/components/cv/ExperienceForm";
import {
  buildCvProfileInput,
  isProfileIncomplete,
  removeAt,
  replaceEducation,
  replaceExperience,
} from "@/components/cv/cvProfile";
import {
  formatEducationDeleteMessage,
  formatEducationPeriod,
  formatExperienceDeleteMessage,
  formatExperiencePeriod,
  saveFailureMessage,
} from "@/components/cv/cvValidation";
import { Avatar } from "@/components/media/Avatar";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, InfoNote, PanelHead } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useAsyncData } from "@/hooks/useAsyncData";

interface Banner {
  title: string;
  text: string;
}

type EducationEditor = { mode: "create" } | { mode: "edit"; index: number } | null;
type ExperienceEditor = { mode: "create" } | { mode: "edit"; index: number } | null;
type DeleteTarget = { type: "education" | "experience"; index: number } | null;

const HEADER_DESCRIPTION =
  "Ajoutez vos formations et vos expériences. Les entreprises les consultent lorsque vous postulez.";

export default function CvPage() {
  const {
    data: profile,
    loading,
    error,
    reload,
    setData,
  } = useAsyncData(() => api.studentProfile(), []);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [educationEditor, setEducationEditor] = useState<EducationEditor>(null);
  const [experienceEditor, setExperienceEditor] = useState<ExperienceEditor>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const header = (
    <PageHeader
      title="Mon CV"
      description={HEADER_DESCRIPTION}
      badge={<Badge tone="jade">Visible par les entreprises</Badge>}
    />
  );

  async function saveProfileLists(
    current: StudentProfile,
    lists: { educations?: Education[]; experiences?: Experience[] },
  ) {
    const saved = await api.saveStudentProfile(buildCvProfileInput(current, lists));
    setData(saved);
    setBanner({ title: "CV enregistré", text: "Vos formations et expériences sont à jour." });
    return saved;
  }

  async function handleEducationSubmit(values: Education) {
    if (!profile) return;
    const index = educationEditor?.mode === "edit" ? educationEditor.index : null;
    await saveProfileLists(profile, {
      educations: replaceEducation(profile.educations ?? [], index, values),
    });
    setEducationEditor(null);
  }

  async function handleExperienceSubmit(values: Experience) {
    if (!profile) return;
    const index = experienceEditor?.mode === "edit" ? experienceEditor.index : null;
    await saveProfileLists(profile, {
      experiences: replaceExperience(profile.experiences ?? [], index, values),
    });
    setExperienceEditor(null);
  }

  function openDelete(target: DeleteTarget) {
    setDeleteError(null);
    setDeleteTarget(target);
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!profile || !deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      if (deleteTarget.type === "education") {
        await saveProfileLists(profile, {
          educations: removeAt(profile.educations ?? [], deleteTarget.index),
        });
        if (educationEditor?.mode === "edit" && educationEditor.index === deleteTarget.index) {
          setEducationEditor(null);
        }
      } else {
        await saveProfileLists(profile, {
          experiences: removeAt(profile.experiences ?? [], deleteTarget.index),
        });
        if (experienceEditor?.mode === "edit" && experienceEditor.index === deleteTarget.index) {
          setExperienceEditor(null);
        }
      }
      setDeleteTarget(null);
    } catch (failure) {
      setDeleteError(saveFailureMessage(failure));
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !profile) {
    return (
      <div>
        {header}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-4">
            <p className="flex items-center gap-3 text-[15px] font-medium text-slate-11">
              <Spinner size={24} />
              Chargement de votre CV…
            </p>
            <CvSectionSkeleton />
            <CvSectionSkeleton />
          </div>
          <aside className="flex flex-col gap-4">
            <Card className="flex flex-col gap-3">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-56 max-w-full" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </Card>
          </aside>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div>
        {header}
        <div className="flex max-w-[744px] flex-col items-start gap-3">
          <Alert tone="destructive" title="Impossible de charger votre CV">
            Vérifiez votre connexion Internet puis réessayez.
          </Alert>
          <Button type="button" onClick={reload}>
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const educations = profile.educations ?? [];
  const experiences = profile.experiences ?? [];
  const incomplete = isProfileIncomplete(profile);

  const deleteTargetItem =
    deleteTarget?.type === "education"
      ? educations[deleteTarget.index]
      : deleteTarget?.type === "experience"
        ? experiences[deleteTarget.index]
        : null;
  const deleteTitle =
    deleteTarget?.type === "education"
      ? "Supprimer cette formation ?"
      : "Supprimer cette expérience ?";
  const deleteMessage =
    deleteTarget?.type === "education" && deleteTargetItem
      ? formatEducationDeleteMessage(deleteTargetItem as Education)
      : deleteTarget?.type === "experience" && deleteTargetItem
        ? formatExperienceDeleteMessage(deleteTargetItem as Experience)
        : "";

  if (previewOpen) {
    return (
      <div>
        <div className="no-print mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-label text-royal-11">
              Aperçu avant impression
            </p>
            <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.01em] text-foreground sm:text-[35px]">
              Votre CV
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button type="button" variant="secondary" onClick={() => setPreviewOpen(false)}>
              Retour à l'édition
            </Button>
            <Button type="button" onClick={() => window.print()} disabled={incomplete}>
              Imprimer / PDF
            </Button>
          </div>
        </div>
        {incomplete ? (
          <Card className="flex max-w-[744px] flex-col items-start gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-royal-3 text-royal-11">
              <CircleAlert aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="text-lg font-semibold leading-snug text-foreground">
                Votre CV est incomplet
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-11">
                Complétez votre nom, votre école et votre spécialité dans votre profil pour générer
                un CV complet.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link to="/profile">Compléter mon profil</Link>
            </Button>
          </Card>
        ) : (
          <CVPreview profile={profile} />
        )}
      </div>
    );
  }

  return (
    <div>
      {header}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {banner ? (
            <Alert tone="success" title={banner.title} onDismiss={() => setBanner(null)}>
              {banner.text}
            </Alert>
          ) : null}

          {incomplete ? (
            <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
                  <CircleAlert aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold leading-5 text-foreground">
                    Votre profil est incomplet
                  </h2>
                  <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                    Renseignez votre nom, votre école et votre spécialité pour que votre CV soit
                    complet.
                  </p>
                </div>
              </div>
              <Button asChild variant="secondary" size="sm" className="shrink-0">
                <Link to="/profile">Compléter mon profil</Link>
              </Button>
            </Card>
          ) : null}

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold leading-snug text-foreground">Formations</h2>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                  Diplômes et cursus académiques.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setEducationEditor({ mode: "create" })}
                disabled={educationEditor?.mode === "create"}
                className="w-full sm:w-auto"
              >
                Ajouter une formation
              </Button>
            </div>

            {educationEditor?.mode === "create" ? (
              <EducationForm
                key="create-education"
                mode="create"
                onCancel={() => setEducationEditor(null)}
                onSubmit={handleEducationSubmit}
              />
            ) : null}

            {educations.length === 0 && educationEditor?.mode !== "create" ? (
              <CvEmptyState
                icon={GraduationCap}
                title="Aucune formation ajoutée"
                text="Ajoutez votre diplôme ou cursus le plus récent pour commencer."
              />
            ) : (
              <div className="flex flex-col gap-4">
                {educations.map((education, index) => {
                  const editing =
                    educationEditor?.mode === "edit" && educationEditor.index === index;
                  if (editing) {
                    return (
                      <EducationForm
                        key={`edit-education-${index}`}
                        mode="edit"
                        initial={education}
                        onCancel={() => setEducationEditor(null)}
                        onSubmit={handleEducationSubmit}
                      />
                    );
                  }
                  return (
                    <CvEntryCard
                      key={education.id ?? `education-${index}`}
                      type="education"
                      title={education.degree}
                      organization={education.school}
                      period={formatEducationPeriod(education)}
                      onEdit={() => setEducationEditor({ mode: "edit", index })}
                      onDelete={() => openDelete({ type: "education", index })}
                    />
                  );
                })}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold leading-snug text-foreground">Expériences</h2>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                  Stages, emplois et expériences associatives.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setExperienceEditor({ mode: "create" })}
                disabled={experienceEditor?.mode === "create"}
                className="w-full sm:w-auto"
              >
                Ajouter une expérience
              </Button>
            </div>

            {experienceEditor?.mode === "create" ? (
              <ExperienceForm
                key="create-experience"
                mode="create"
                onCancel={() => setExperienceEditor(null)}
                onSubmit={handleExperienceSubmit}
              />
            ) : null}

            {experiences.length === 0 && experienceEditor?.mode !== "create" ? (
              <CvEmptyState
                icon={BriefcaseBusiness}
                title="Aucune expérience ajoutée"
                text="Ajoutez un stage, un emploi ou une expérience associative."
              />
            ) : (
              <div className="flex flex-col gap-4">
                {experiences.map((experience, index) => {
                  const editing =
                    experienceEditor?.mode === "edit" && experienceEditor.index === index;
                  if (editing) {
                    return (
                      <ExperienceForm
                        key={`edit-experience-${index}`}
                        mode="edit"
                        initial={experience}
                        onCancel={() => setExperienceEditor(null)}
                        onSubmit={handleExperienceSubmit}
                      />
                    );
                  }
                  return (
                    <CvEntryCard
                      key={experience.id ?? `experience-${index}`}
                      type="experience"
                      title={experience.title}
                      organization={experience.company}
                      period={formatExperiencePeriod(experience)}
                      description={experience.description}
                      onEdit={() => setExperienceEditor({ mode: "edit", index })}
                      onDelete={() => openDelete({ type: "experience", index })}
                    />
                  );
                })}
              </div>
            )}
          </section>

          <InfoNote>
            Ces informations apparaissent sur votre profil et sur les candidatures que vous envoyez.
          </InfoNote>
        </div>

        <CvRail profile={profile} onPrint={() => setPreviewOpen(true)} />
      </div>

      <Dialog
        open={deleteTarget !== null}
        onClose={closeDeleteDialog}
        title={deleteTitle}
        busy={deleting}
      >
        {deleteTargetItem ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-red-3 text-red-11">
                <TriangleAlert aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h2 className="text-lg font-semibold leading-snug text-foreground">{deleteTitle}</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-11">{deleteMessage}</p>
            {deleteError ? (
              <Alert tone="destructive" title="Suppression impossible">
                {deleteError}
              </Alert>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeDeleteDialog}
                disabled={deleting}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="md"
                loading={deleting}
                onClick={() => void confirmDelete()}
              >
                {deleting ? (
                  <>
                    <Spinner size={16} />
                    Suppression…
                  </>
                ) : (
                  "Supprimer"
                )}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}

function CvEmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof GraduationCap;
  title: string;
  text: string;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-slate-7 bg-card p-6">
      <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <div>
        <h3 className="text-base font-semibold leading-snug text-foreground">{title}</h3>
        <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">{text}</p>
      </div>
    </div>
  );
}

function CvRail({ profile, onPrint }: { profile: StudentProfile; onPrint: () => void }) {
  const educations = profile.educations ?? [];
  const experiences = profile.experiences ?? [];
  const schoolLine = [profile.school_name, profile.specialty_name].filter(Boolean).join(" · ");

  return (
    <aside className="flex min-w-0 flex-col gap-4">
      <Card>
        <h2 className="text-base font-semibold leading-6 text-foreground">Aperçu du CV</h2>
        <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">
          Ce que verra l'entreprise sur votre candidature.
        </p>

        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-slate-2 p-4">
          <div className="flex items-start gap-3">
            <Avatar role="student" name={profile.full_name} src={profile.avatar_url} size={40} />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-snug text-foreground">
                {profile.full_name || "Votre nom"}
              </p>
              <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                {schoolLine || "école · spécialité"}
              </p>
              {profile.headline ? (
                <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">{profile.headline}</p>
              ) : null}
            </div>
          </div>
          <div className="h-px w-full bg-slate-5" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-label text-slate-10">
              Formations
            </p>
            {educations.length > 0 ? (
              <ul className="mt-1.5 flex flex-col gap-2">
                {educations.slice(0, 2).map((education, index) => (
                  <li key={education.id ?? index} className="text-[13px] leading-[1.4]">
                    <p className="font-medium text-foreground">{education.degree}</p>
                    <p className="text-slate-11">
                      {[education.school, formatEducationPeriod(education)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                ))}
                {educations.length > 2 ? (
                  <li className="text-xs text-slate-10">
                    + {educations.length - 2} autre{educations.length - 2 > 1 ? "s" : ""}
                  </li>
                ) : null}
              </ul>
            ) : (
              <p className="mt-1.5 text-[13px] leading-[1.45] text-slate-11">
                Aucune formation renseignée.
              </p>
            )}
          </div>
          <div className="h-px w-full bg-slate-5" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-label text-slate-10">
              Expériences
            </p>
            {experiences.length > 0 ? (
              <ul className="mt-1.5 flex flex-col gap-2">
                {experiences.slice(0, 2).map((experience, index) => (
                  <li key={experience.id ?? index} className="text-[13px] leading-[1.4]">
                    <p className="font-medium text-foreground">{experience.title}</p>
                    <p className="text-slate-11">
                      {[experience.company, formatExperiencePeriod(experience)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                ))}
                {experiences.length > 2 ? (
                  <li className="text-xs text-slate-10">
                    + {experiences.length - 2} autre{experiences.length - 2 > 1 ? "s" : ""}
                  </li>
                ) : null}
              </ul>
            ) : (
              <p className="mt-1.5 text-[13px] leading-[1.45] text-slate-11">
                Aucune expérience renseignée.
              </p>
            )}
          </div>
        </div>

        <Button type="button" onClick={onPrint} className="mt-4 w-full">
          Imprimer / PDF
        </Button>
        <p className="mt-2 text-center text-xs leading-4 text-slate-10">
          Visible uniquement par les entreprises lorsque vous postulez.
        </p>
      </Card>

      <Card>
        <PanelHead title="Conseils" />
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-4 text-[13px] leading-[1.5] text-slate-11">
          <li>Commencez par la formation la plus récente.</li>
          <li>Décrivez vos missions avec des verbes d'action et des résultats concrets.</li>
        </ul>
      </Card>
    </aside>
  );
}

function CvSectionSkeleton() {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-52 max-w-full" />
        </div>
        <Skeleton className="h-11 w-40 rounded-[9px]" />
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-slate-5 p-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3.5 w-56 max-w-full" />
          <Skeleton className="mt-1 h-16 w-full rounded-xl" />
        </div>
      </div>
    </Card>
  );
}
