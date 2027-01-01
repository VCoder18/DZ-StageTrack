import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  Clock,
  Globe2,
  GraduationCap,
  Lock,
  MapPin,
  TriangleAlert,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { api, ApiError } from "@/api";
import type { Offer, StudentProfile } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/media/Avatar";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, InfoNote, PanelHead, SectionHead, SkillTag } from "@/components/ui/card";
import { TextareaField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatDateLong, offerRef } from "@/lib/format";

interface Banner {
  tone: "success" | "destructive";
  title: string;
  text: string;
}

interface DetailData {
  offer: Offer | null;
  profile: StudentProfile | null;
}

function BackLink() {
  return (
    <Link
      to="/offers"
      className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium leading-5 text-slate-11 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
      Toutes les offres
    </Link>
  );
}

export default function OfferDetailPage() {
  const { offerId } = useParams();
  const numericId = Number(offerId);
  const validId = Number.isFinite(numericId) && numericId > 0;

  const { data, loading, error, reload, setData } = useAsyncData<DetailData>(() => {
    if (!validId) return Promise.resolve({ offer: null, profile: null });
    return Promise.all([
      api.offer(numericId),
      api.studentProfile().catch((): StudentProfile | null => null),
    ]).then(([offer, profile]) => ({ offer, profile }));
  }, [validId, numericId]);

  const [message, setMessage] = useState("");
  const [applying, setApplying] = useState(false);
  const [banner, setBanner] = useState<Banner | null>(null);

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const offer = data?.offer;
    if (!offer || applying) return;
    setApplying(true);
    setBanner(null);
    try {
      await api.applyToOffer(offer.id, { cover_message: message.trim() });
      setData((previous) =>
        previous && previous.offer
          ? { ...previous, offer: { ...previous.offer, already_applied: true } }
          : previous,
      );
      setMessage("");
      setBanner({
        tone: "success",
        title: "Candidature envoyée",
        text: "Votre candidature a été envoyée. Suivez son avancement dans « Mes candidatures ».",
      });
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 403) {
        setBanner({
          tone: "destructive",
          title: "Candidature refusée",
          text: "Cette offre est réservée aux écoles partenaires.",
        });
      } else if (failure instanceof ApiError && failure.status === 409) {
        setBanner({
          tone: "destructive",
          title: "Candidature impossible",
          text: "Vous avez déjà postulé à cette offre.",
        });
      } else if (failure instanceof ApiError && failure.status === 401) {
        setBanner({
          tone: "destructive",
          title: "Session expirée",
          text: "Reconnectez-vous pour postuler.",
        });
      } else if (failure instanceof ApiError && failure.status === 422) {
        setBanner({
          tone: "destructive",
          title: "Candidature impossible",
          text: "Vérifiez votre message de motivation (2000 caractères maximum).",
        });
      } else {
        setBanner({
          tone: "destructive",
          title: "Candidature impossible",
          text: "Vérifiez votre connexion Internet puis réessayez.",
        });
      }
    } finally {
      setApplying(false);
    }
  }

  if (loading && !data) return <OfferDetailSkeleton />;

  if (!validId || (data && !data.offer)) return <OfferNotFound />;

  if (error && !data) {
    return (
      <div>
        <BackLink />
        <div className="mx-auto w-full max-w-[744px]">
          {error.status === 404 ? (
            <OfferNotFoundCard />
          ) : (
            <StatePanel
              icon={CircleAlert}
              tone="danger"
              title="Impossible de charger l'offre"
              action={
                <Button type="button" onClick={reload}>
                  Réessayer
                </Button>
              }
            >
              Vérifiez votre connexion Internet puis réessayez.
            </StatePanel>
          )}
        </div>
      </div>
    );
  }

  const offer = data?.offer;
  if (!offer) return <OfferNotFound />;

  const profile = data?.profile ?? null;
  const company = offer.company;
  const skills = offer.required_skills ?? [];
  const schools = offer.schools ?? [];
  const targeted = schools.length > 0;
  const applied = Boolean(offer.already_applied);
  const blocked = offer.school_eligible === false;
  const studentSchool = profile?.school_name?.trim() ?? "";

  const headerParts = [
    offer.city,
    `${offer.duration_months} mois`,
    offer.created_at ? `publiée le ${formatDateLong(offer.created_at)}` : "",
  ].filter(Boolean);

  return (
    <div>
      <BackLink />
      <PageHeader
        eyebrow={`${offerRef(offer.id)} · ${company?.name ?? ""}`}
        title={offer.title}
        description={headerParts.join(" · ")}
        badge={
          applied || blocked ? (
            <div className="flex flex-wrap items-center gap-2">
              {applied ? (
                <Badge tone="jade" icon={CircleCheck}>
                  Candidature envoyée
                </Badge>
              ) : null}
              {blocked ? (
                <Badge tone="amber" icon={Lock}>
                  Réservée à d'autres écoles
                </Badge>
              ) : null}
            </div>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {banner ? (
            <Alert tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
              {banner.text}
            </Alert>
          ) : null}

          <Card className="flex flex-col gap-4">
            <SectionHead index="01" title="Mission" />
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-11">
              {offer.description || "L'entreprise n'a pas encore détaillé la mission."}
            </p>
          </Card>

          <Card className="flex flex-col gap-4">
            <SectionHead
              index="02"
              title="Compétences demandées"
              description="Chaque compétence compte à égalité dans le score de correspondance."
            />
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <SkillTag key={skill} size="sm">
                    {skill}
                  </SkillTag>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-11">Aucune compétence précisée.</p>
            )}
          </Card>

          <Card className="flex flex-col gap-4">
            <SectionHead
              index="03"
              title="Écoles partenaires"
              description={
                targeted
                  ? "Seuls les étudiants de ces établissements peuvent postuler."
                  : "Aucune école n'est ciblée : tous les étudiants peuvent postuler."
              }
            />
            {targeted ? (
              <div className="flex flex-wrap gap-2">
                {schools.map((school) => (
                  <span
                    key={school.id}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-6 bg-slate-2 px-3 py-1 text-xs leading-4"
                  >
                    <span className="font-medium text-slate-12">{school.name}</span>
                    {school.city ? <span className="text-slate-10">· {school.city}</span> : null}
                  </span>
                ))}
              </div>
            ) : (
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-6 bg-slate-2 px-3 py-1 text-xs font-medium leading-4 text-slate-12">
                  <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Toutes les écoles
                </span>
              </div>
            )}
            {targeted && !blocked ? (
              <p className="flex items-start gap-2 text-[13px] leading-[1.45] text-jade-11">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-jade-9"
                  strokeWidth={1.8}
                />
                <span>
                  {studentSchool
                    ? `Votre école (${studentSchool}) est ciblée : vous pouvez postuler.`
                    : "Votre école est ciblée : vous pouvez postuler."}
                </span>
              </p>
            ) : null}
            {targeted && blocked ? (
              <p className="flex items-start gap-2 text-[13px] leading-[1.45] text-amber-11">
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-9"
                  strokeWidth={1.8}
                />
                <span>
                  {studentSchool
                    ? `Votre école (${studentSchool}) ne fait pas partie des écoles ciblées : la candidature est bloquée.`
                    : "Votre école ne fait pas partie des écoles ciblées : la candidature est bloquée."}
                </span>
              </p>
            ) : null}
          </Card>

          <Card className="flex flex-col gap-4">
            <SectionHead index="04" title="Postuler" />
            {applied ? (
              <div className="flex items-start gap-2 rounded-xl border border-slate-6 bg-slate-2 px-4 py-3 text-sm leading-relaxed text-slate-11">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-jade-9"
                  strokeWidth={1.8}
                />
                <p>
                  Vous avez déjà postulé à cette offre. Suivez son avancement dans « Mes
                  candidatures ».
                </p>
              </div>
            ) : blocked ? (
              <div className="rounded-xl border border-dashed border-slate-7 bg-slate-2/60 px-4 py-6 text-center">
                <p className="text-base font-semibold leading-snug text-foreground">
                  Candidature indisponible
                </p>
                <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-11">
                  Cette offre est réservée aux écoles partenaires. Vous pouvez consulter le détail,
                  mais pas postuler.
                </p>
              </div>
            ) : (
              <form noValidate onSubmit={handleApply} className="flex flex-col gap-4">
                <TextareaField
                  id="offer-cover-message"
                  label="Message de motivation (optionnel)"
                  placeholder="J'ai développé deux applications React à l'université et je souhaite travailler sur votre design system."
                  className="min-h-[120px]"
                  maxLength={2000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  disabled={applying}
                  hint="Deux ou trois lignes : pourquoi ce stage, et ce que vous savez déjà faire."
                />
                <div>
                  <Button type="submit" loading={applying} className="w-full sm:w-auto">
                    {applying ? (
                      <>
                        <Spinner size={16} />
                        Envoi en cours…
                      </>
                    ) : (
                      "Envoyer ma candidature"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </Card>

          <InfoNote>Une offre non publiée n'est jamais visible par les étudiants.</InfoNote>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card>
            <PanelHead title="Entreprise" />
            <div className="mt-3 flex items-start gap-3">
              <Avatar role="company" name={company?.name} src={company?.logo_url} size={40} />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold leading-snug text-foreground">
                  {company?.name}
                </p>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
                  {[company?.sector, company?.city].filter(Boolean).join(" · ") ||
                    "Secteur non renseigné"}
                </p>
                {company?.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-start gap-1.5 break-all text-[13px] font-medium leading-[1.45] text-royal-11 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Globe2
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.8}
                    />
                    {company.website}
                  </a>
                ) : null}
              </div>
            </div>
          </Card>

          <Card>
            <PanelHead title="En bref" />
            <dl className="mt-3 flex flex-col gap-2.5 text-[13px] leading-[1.45]">
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-slate-11">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Ville
                </dt>
                <dd className="text-right font-medium text-foreground">{offer.city || "—"}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-slate-11">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Durée
                </dt>
                <dd className="text-right font-medium text-foreground">
                  {offer.duration_months} mois
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-slate-11">
                  <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Écoles
                </dt>
                <dd className="text-right font-medium text-foreground">
                  {targeted ? schools.map((school) => school.name).join(", ") : "Toutes les écoles"}
                </dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function OfferNotFoundCard() {
  return (
    <Card className="flex flex-col items-start gap-3">
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-red-3 text-red-11">
        <CircleAlert aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
      </span>
      <div>
        <h1 className="text-lg font-semibold leading-snug text-foreground">Offre introuvable</h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-11">
          Cette offre n'existe pas ou n'est plus active. Elle a peut-être été clôturée ou retirée du
          catalogue.
        </p>
      </div>
      <InfoNote className="w-full">
        Une offre non publiée n'est jamais visible par les étudiants.
      </InfoNote>
      <Button asChild>
        <Link to="/offers">Retour aux offres</Link>
      </Button>
    </Card>
  );
}

function OfferNotFound() {
  return (
    <div>
      <BackLink />
      <div className="mx-auto w-full max-w-[744px]">
        <OfferNotFoundCard />
      </div>
    </div>
  );
}

function OfferDetailSkeleton() {
  return (
    <div>
      <BackLink />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-6 bg-card p-6 text-[15px] font-medium text-slate-11">
            <Spinner size={24} />
            Chargement de l'offre…
          </div>
          <Card className="flex flex-col gap-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-24 w-full rounded-xl" />
          </Card>
          <Card className="flex flex-col gap-4">
            <Skeleton className="h-6 w-52" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-lg" />
              <Skeleton className="h-6 w-24 rounded-lg" />
              <Skeleton className="h-6 w-20 rounded-lg" />
            </div>
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <Skeleton className="h-5 w-28" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-[22%]" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
            <Skeleton className="h-20 w-full rounded-xl" />
          </Card>
        </aside>
      </div>
    </div>
  );
}
