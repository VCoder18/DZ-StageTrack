import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, Globe2 } from "lucide-react";

import { api, ApiError } from "@/api";
import type { Company } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/media/Avatar";
import { ProfileImageUpload, type MediaNotice } from "@/components/media/ProfileImageUpload";
import {
  companyFormFromProfile,
  displayWebsite,
  EMPTY_COMPANY_FORM,
  isFirstCompanyConfiguration,
  mapCompanyServerErrors,
  validateCompanyField,
  validateCompanyForm,
  type CompanyField,
  type CompanyForm,
  type CompanyFormErrors,
} from "@/components/profile/companyForm";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PanelHead, SectionHead } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { fieldsToFix } from "@/lib/format";

interface Banner {
  tone: "success" | "destructive";
  title: string;
  text: string;
}

const HEADER_DESCRIPTION =
  "Présentez votre entreprise : ces informations apparaissent sur chaque offre que vous publiez.";
const EMPTY_DESCRIPTION =
  "Renseignez votre entreprise pour que les étudiants sachent pour qui ils postulent.";
const SAVE_ERROR_TEXT =
  "Vérifiez votre connexion Internet puis réessayez. Votre saisie est conservée.";

const FIELD_IDS: Record<CompanyField, string> = {
  name: "company-name",
  sector: "company-sector",
  city: "company-city",
  website: "company-website",
};

export default function CompanyProfilePage() {
  const { data: company, loading, error, reload } = useAsyncData(() => api.companyProfile(), []);
  const [initialized, setInitialized] = useState(false);
  const [form, setForm] = useState<CompanyForm>(EMPTY_COMPANY_FORM);
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<CompanyFormErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function applyCompany(saved: Company, keepLogo: boolean) {
    setForm(companyFormFromProfile(saved));
    setDescription(saved.description ?? "");
    if (saved.logo_url !== undefined) setLogoUrl(saved.logo_url);
    else if (!keepLogo) setLogoUrl(null);
  }

  useEffect(() => {
    if (!company || initialized) return;
    applyCompany(company, false);
    setInitialized(true);
    // Only sync the first load; later edits stay in local state until save.
  }, [company, initialized]);

  function focusField(field: CompanyField) {
    formRef.current?.querySelector<HTMLElement>(`#${FIELD_IDS[field]}`)?.focus();
  }

  function updateField(field: CompanyField, value: string) {
    const next = { ...form, [field]: value };
    setForm(next);
    setBanner(null);
    if (errors[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateCompanyField(field, next),
      }));
    }
  }

  function blurField(field: CompanyField) {
    setErrors((previous) => ({
      ...previous,
      [field]: validateCompanyField(field, form),
    }));
  }

  async function handleUploadLogo(file: File) {
    const response = await api.uploadLogo(file);
    if (response.logo_url) setLogoUrl(response.logo_url);
  }

  async function handleRemoveLogo() {
    await api.deleteLogo();
    setLogoUrl(null);
  }

  function handleNotice(notice: MediaNotice | null) {
    setBanner(notice ? { tone: "success", title: notice.title, text: notice.text } : null);
  }

  function showValidation(errorsFound: CompanyFormErrors) {
    const fields = (Object.keys(errorsFound) as CompanyField[]).filter(
      (field) => errorsFound[field],
    );
    setErrors(errorsFound);
    setBanner({
      tone: "destructive",
      title: "Vérifiez les champs signalés",
      text: fieldsToFix(fields.length, "avant d'enregistrer votre fiche"),
    });
    if (fields[0]) focusField(fields[0]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validateCompanyForm(form);
    setBanner(null);
    if (Object.values(nextErrors).some(Boolean)) {
      showValidation(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const saved = await api.saveCompanyProfile({
        name: form.name.trim(),
        sector: form.sector.trim(),
        city: form.city.trim(),
        website: form.website.trim(),
        ...(description ? { description } : {}),
      });
      applyCompany(saved, true);
      setErrors({});
      setBanner({
        tone: "success",
        title: "Fiche entreprise enregistrée",
        text: "Vos informations sont à jour et visibles sur vos offres.",
      });
    } catch (failure) {
      const serverErrors =
        failure instanceof ApiError ? mapCompanyServerErrors(failure.fieldErrors) : {};
      const fields = (Object.keys(serverErrors) as CompanyField[]).filter(
        (field) => serverErrors[field],
      );
      if (fields.length > 0) {
        showValidation(serverErrors);
      } else if (failure instanceof ApiError && failure.status === 422) {
        setBanner({
          tone: "destructive",
          title: "Enregistrement impossible",
          text: "Vérifiez les champs du formulaire puis réessayez. Votre saisie est conservée.",
        });
      } else {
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

  if (loading && !company) return <CompanyProfileSkeleton />;

  if (error && !company) {
    return (
      <div>
        <PageHeader title="Profil entreprise" description={HEADER_DESCRIPTION} />
        <StatePanel
          icon={CircleAlert}
          tone="danger"
          title="Impossible de charger votre fiche entreprise"
          action={
            <Button type="button" onClick={reload}>
              Réessayer
            </Button>
          }
        >
          Vérifiez votre connexion Internet puis réessayez.
        </StatePanel>
      </div>
    );
  }

  const firstConfiguration = isFirstCompanyConfiguration(company, logoUrl);

  return (
    <div>
      <PageHeader
        title="Profil entreprise"
        description={firstConfiguration ? EMPTY_DESCRIPTION : HEADER_DESCRIPTION}
        badge={
          <Badge tone={firstConfiguration ? "royal" : "jade"}>
            {firstConfiguration ? "Première configuration" : "Visible sur vos offres"}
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

          <Card className="flex flex-col gap-5">
            <SectionHead
              title="Identité de l'entreprise"
              description="Ces informations apparaissent sur vos offres et sur votre fiche entreprise."
            />

            <ProfileImageUpload
              role="company"
              name={form.name}
              imageUrl={logoUrl}
              disabled={saving}
              onUpload={handleUploadLogo}
              onRemove={handleRemoveLogo}
              onNotice={handleNotice}
            />

            <TextField
              id={FIELD_IDS.name}
              label="Nom de l'entreprise"
              placeholder="Ex. Atlas Telecom"
              autoComplete="organization"
              maxLength={160}
              required
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              onBlur={() => blurField("name")}
              error={errors.name}
              disabled={saving}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={FIELD_IDS.sector}
                label="Secteur"
                placeholder="Ex. Télécoms"
                maxLength={80}
                value={form.sector}
                onChange={(event) => updateField("sector", event.target.value)}
                onBlur={() => blurField("sector")}
                error={errors.sector}
                disabled={saving}
              />
              <TextField
                id={FIELD_IDS.city}
                label="Ville"
                placeholder="Ex. Alger"
                maxLength={80}
                autoComplete="address-level2"
                value={form.city}
                onChange={(event) => updateField("city", event.target.value)}
                onBlur={() => blurField("city")}
                error={errors.city}
                disabled={saving}
              />
            </div>

            <TextField
              id={FIELD_IDS.website}
              label="Site web"
              type="url"
              inputMode="url"
              placeholder="https://exemple.dz"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={200}
              value={form.website}
              onChange={(event) => updateField("website", event.target.value)}
              onBlur={() => blurField("website")}
              error={errors.website}
              disabled={saving}
            />

            <div className="flex justify-end border-t border-slate-5 pt-4">
              <Button type="submit" loading={saving} className="w-full sm:w-auto">
                {saving ? (
                  <>
                    <Spinner size={16} />
                    Enregistrement…
                  </>
                ) : firstConfiguration ? (
                  "Créer ma fiche"
                ) : (
                  "Enregistrer les modifications"
                )}
              </Button>
            </div>
          </Card>
        </form>

        <CompanyPreviewRail form={form} logoUrl={logoUrl} />
      </div>
    </div>
  );
}

function CompanyPreviewRail({ form, logoUrl }: { form: CompanyForm; logoUrl: string | null }) {
  const name = form.name.trim();
  const meta = [form.sector.trim(), form.city.trim()].filter(Boolean).join(" · ");
  const website = displayWebsite(form.website);

  return (
    <aside className="flex min-w-0 flex-col gap-4">
      <Card>
        <h2 className="text-base font-semibold leading-6 text-foreground">Aperçu sur une offre</h2>
        <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">
          Ce que verront les étudiants sur chaque offre.
        </p>

        <div className="mt-4 rounded-xl border border-slate-5 bg-slate-2 p-4">
          <p className="text-xs font-semibold uppercase tracking-label text-royal-11">
            Offre de stage
          </p>
          <p className="mt-2 text-[15px] font-semibold leading-snug text-foreground">
            Stage Développeur Backend
          </p>
          <div className="mt-3 flex items-start gap-3">
            {logoUrl || name ? (
              <Avatar role="company" name={name} src={logoUrl} size={40} />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[22%] bg-slate-3 text-sm font-semibold text-slate-10">
                ?
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug text-foreground">
                {name || "Nom de l'entreprise"}
              </p>
              <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                {meta || "secteur · ville"}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] leading-[1.45] text-slate-11">
                <Globe2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-slate-10"
                  strokeWidth={1.8}
                />
                <span className="truncate">{website || "Site web"}</span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <PanelHead title="Conseil" />
        <p className="mt-2 text-[13px] leading-[1.5] text-slate-11">
          Un logo carré (PNG, fond clair), un secteur et une ville suffisent : les étudiants savent
          pour qui ils postulent.
        </p>
      </Card>

      <Card>
        <p className="text-[13px] leading-[1.5] text-slate-11">
          Ces informations apparaissent sur votre profil entreprise et sur chaque offre que vous
          publiez.
        </p>
      </Card>
    </aside>
  );
}

function CompanyProfileSkeleton() {
  return (
    <div>
      <PageHeader title="Profil entreprise" description={HEADER_DESCRIPTION} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="flex items-center gap-3 text-[15px] font-medium text-slate-11">
            <Spinner size={24} />
            Chargement de votre fiche entreprise…
          </p>
          <Card className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-4 w-80 max-w-full" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-24 w-24 rounded-2xl" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-9 w-36" />
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-12 w-full rounded-[9px]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-12 w-full rounded-[9px]" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-12 w-full rounded-[9px]" />
            </div>
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-56 max-w-full" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </Card>
          <Card className="flex flex-col gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </Card>
        </aside>
      </div>
    </div>
  );
}
