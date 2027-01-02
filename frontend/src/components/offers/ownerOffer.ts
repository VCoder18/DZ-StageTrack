import type { OfferListItem, OfferStatus } from "@/api/types";
import { formatDateShort, offerRef, offerRefDate } from "@/lib/format";
import { offerStatus, offerStatusDate } from "@/lib/offers";

export interface OwnerOfferStatusView {
  label: string;
  tone: "royal" | "amber" | "jade" | "slate";
  hint: string;
  canClose: boolean;
}

/** Presentation of the offer lifecycle in the owner dashboard (12.x). */
export function ownerOfferStatusView(offer: OfferListItem): OwnerOfferStatusView {
  const status = offerStatus(offer);
  const date = offerStatusDate(offer);
  const formattedDate = date ? formatDateShort(date) : "";
  switch (status) {
    case "CLOSED":
      return {
        label: "Clôturée",
        tone: "slate",
        hint: formattedDate
          ? `Retirée du catalogue · clôturée le ${formattedDate}`
          : "Retirée du catalogue",
        canClose: false,
      };
    case "EXPIRED":
      return {
        label: "Expirée",
        tone: "amber",
        hint: formattedDate
          ? `Retirée du catalogue · expirée le ${formattedDate}`
          : "Retirée du catalogue",
        canClose: false,
      };
    case "DRAFT":
      return {
        label: "Brouillon",
        tone: "slate",
        hint: "Brouillon non visible par les étudiants",
        canClose: false,
      };
    default:
      return {
        label: "Publiée",
        tone: "jade",
        hint: "Visible par les étudiants",
        canClose: true,
      };
  }
}

export function ownerOfferRefLine(offer: OfferListItem): string {
  const date = offerRefDate(offer.created_at);
  return date ? `${offerRef(offer.id)} · ${date}` : offerRef(offer.id);
}

export function closeOfferConfirmationText(title: string): string {
  return `L'offre « ${title} » sera retirée du catalogue des étudiants. Elle ne recevra plus de nouvelles candidatures et ne pourra pas être réactivée. Les candidatures déjà reçues restent consultables.`;
}

export function closeOfferSuccessText(title: string): string {
  return `L'offre « ${title} » est retirée du catalogue. Elle ne reçoit plus de nouvelles candidatures.`;
}

export function closedOfferPatch(status: OfferStatus): Partial<OfferListItem> {
  return { status, is_active: false, is_expired: false, closed_at: new Date().toISOString() };
}
