import { useState } from "react";
import {
  BriefcaseBusiness,
  CircleAlert,
  CircleCheck,
  Clock,
  Lock,
  MapPin,
  TriangleAlert,
} from "lucide-react";
import { Link } from "react-router-dom";

import { api, ApiError } from "@/api";
import type { OfferListItem } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import {
  closeOfferConfirmationText,
  closeOfferSuccessText,
  closedOfferPatch,
  ownerOfferRefLine,
  ownerOfferStatusView,
} from "@/components/offers/ownerOffer";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, SkillTag } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { countLabel } from "@/lib/format";
import { offerStatus } from "@/lib/offers";
import { cn } from "@/lib/utils";

interface Banner {
  title: string;
  text: string;
}

const CLOSE_ERROR_TEXT = "Vérifiez votre connexion Internet puis réessayez.";

export default function CompanyDashboardPage() {
  const { data: offers, loading, error, reload, setData } = useAsyncData(() => api.offers(), []);
  const [closingOffer, setClosingOffer] = useState<OfferListItem | null>(null);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);

  function openCloseDialog(offer: OfferListItem) {
    setCloseError(null);
    setClosingOffer(offer);
  }

  function closeDialog() {
    if (closing) return;
    setClosingOffer(null);
    setCloseError(null);
  }

  async function confirmClose() {
    if (!closingOffer || closing) return;
    const target = closingOffer;
    setClosing(true);
    setCloseError(null);
    try {
      await api.closeOffer(target.id);
      setData((previous) =>
        previous
          ? previous.map((offer) =>
              offer.id === target.id ? { ...offer, ...closedOfferPatch("CLOSED") } : offer,
            )
          : previous,
      );
      setClosingOffer(null);
      setBanner({ title: "Offre clôturée", text: closeOfferSuccessText(target.title) });
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 409) {
        setCloseError(
          "Cette offre ne peut plus être clôturée. Rechargez la page pour voir son état à jour.",
        );
      } else {
        setCloseError(CLOSE_ERROR_TEXT);
      }
    } finally {
      setClosing(false);
    }
  }

  if (loading && !offers) return <DashboardSkeleton />;

  if (error && !offers) {
    return (
      <div>
        <PageHeader
          eyebrow="Espace entreprise"
          title="Tableau de bord"
          description="Vos offres de stage : modifiez-les ou clôturez-les pour garder le catalogue à jour."
        />
        <StatePanel
          icon={CircleAlert}
          tone="danger"
          title="Impossible de charger vos offres"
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

  const list = offers ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Espace entreprise"
        title="Tableau de bord"
        description="Vos offres de stage : modifiez-les ou clôturez-les pour garder le catalogue à jour."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/company/offers/new">Publier une offre</Link>
          </Button>
        }
      />

      {banner ? (
        <Alert
          tone="success"
          title={banner.title}
          onDismiss={() => setBanner(null)}
          className="mb-4"
        >
          {banner.text}
        </Alert>
      ) : null}

      <div className="mb-4 flex flex-wrap items-baseline gap-3">
        <h2 className="text-lg font-semibold leading-snug text-foreground">Mes offres</h2>
        <span className="text-[13px] font-medium text-slate-11">
          {countLabel(list.length, "offre")}
        </span>
      </div>

      {list.length === 0 ? (
        <StatePanel
          icon={BriefcaseBusiness}
          tone="royal"
          title="Aucune offre publiée"
          action={
            <Button asChild>
              <Link to="/company/offers/new">Publier une offre</Link>
            </Button>
          }
        >
          Publiez votre première offre : les étudiants des écoles ciblées la verront immédiatement
          dans leur catalogue.
        </StatePanel>
      ) : (
        <ul className="flex flex-col gap-4">
          {list.map((offer) => (
            <li key={offer.id}>
              <OwnerOfferCard offer={offer} onClose={openCloseDialog} />
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={closingOffer !== null}
        onClose={closeDialog}
        title="Clôturer cette offre ?"
        busy={closing}
      >
        {closingOffer ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-red-3 text-red-11">
                <TriangleAlert aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h2 className="text-lg font-semibold leading-snug text-foreground">
                Clôturer cette offre ?
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-11">
              {closeOfferConfirmationText(closingOffer.title)}
            </p>
            {closeError ? (
              <Alert tone="destructive" title="Clôture impossible">
                {closeError}
              </Alert>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeDialog}
                disabled={closing}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="md"
                loading={closing}
                onClick={() => void confirmClose()}
              >
                {closing ? (
                  <>
                    <Spinner size={16} />
                    Clôture…
                  </>
                ) : (
                  "Clôturer l'offre"
                )}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}

function OwnerOfferCard({
  offer,
  onClose,
}: {
  offer: OfferListItem;
  onClose: (offer: OfferListItem) => void;
}) {
  const status = offerStatus(offer);
  const view = ownerOfferStatusView(offer);
  const skills = offer.required_skills ?? [];
  const StatusIcon =
    status === "PUBLISHED"
      ? CircleCheck
      : status === "EXPIRED"
        ? Clock
        : status === "CLOSED"
          ? Lock
          : BriefcaseBusiness;
  const tileClass =
    status === "PUBLISHED"
      ? "bg-royal-3 text-royal-11"
      : status === "EXPIRED"
        ? "bg-amber-3 text-amber-11"
        : "bg-slate-3 text-slate-11";

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span
          className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-[10px]", tileClass)}
        >
          <BriefcaseBusiness aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-label text-slate-10">
              {ownerOfferRefLine(offer)}
            </span>
            <Badge tone={view.tone} icon={StatusIcon}>
              {view.label}
            </Badge>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold leading-snug text-foreground">
            {offer.title}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-label text-slate-11">
            {offer.city ? (
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                {offer.city}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
              {offer.duration_months} mois
            </span>
            {offer.company?.sector ? <span>{offer.company.sector}</span> : null}
          </div>
          {skills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <SkillTag key={skill} size="sm">
                  {skill}
                </SkillTag>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-5 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Button asChild variant="secondary" size="md" className="w-full sm:w-auto">
            <Link to={`/company/offers/${offer.id}/edit`}>Modifier</Link>
          </Button>
          {view.canClose ? (
            <Button
              type="button"
              variant="destructive"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => onClose(offer)}
            >
              Clôturer l'offre
            </Button>
          ) : null}
        </div>
        <p className="text-[13px] leading-[1.45] text-slate-11 sm:text-right">{view.hint}</p>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <PageHeader
        eyebrow="Espace entreprise"
        title="Tableau de bord"
        description="Vos offres de stage : modifiez-les ou clôturez-les pour garder le catalogue à jour."
      />
      <p className="mb-4 flex items-center gap-3 text-[15px] font-medium text-slate-11">
        <Spinner size={24} />
        Chargement de vos offres…
      </p>
      <div className="flex flex-col gap-4">
        {[0, 1].map((index) => (
          <Card key={index} className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-[10px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-6 w-72 max-w-full" />
                <Skeleton className="h-4 w-56 max-w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-lg" />
                  <Skeleton className="h-6 w-24 rounded-lg" />
                  <Skeleton className="h-6 w-16 rounded-lg" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 border-t border-slate-5 pt-4">
              <Skeleton className="h-11 w-28 rounded-[9px]" />
              <Skeleton className="h-11 w-36 rounded-[9px]" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
