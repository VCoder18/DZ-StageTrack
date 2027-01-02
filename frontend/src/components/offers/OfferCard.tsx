import { ArrowRight, CircleCheck, Clock, Layers, Lock, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import type { OfferListItem } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { SkillTag } from "@/components/ui/card";
import { countLabel, offerRef, offerRefDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function spineClass(offer: OfferListItem): string {
  if (offer.already_applied) return "bg-jade-9";
  if (offer.school_eligible === false) return "bg-slate-6";
  return "bg-royal-8";
}

/** Student catalogue card: spine, ref, status pills, title, meta, skills, Ouvrir. */
export function OfferCard({ offer }: { offer: OfferListItem }) {
  const skills = offer.required_skills ?? [];
  const eligible = offer.school_eligible !== false;
  const date = offerRefDate(offer.created_at);
  const refLine = date ? `${offerRef(offer.id)} · ${date}` : offerRef(offer.id);

  return (
    <Link
      to={`/offers/${offer.id}`}
      className="group relative flex overflow-hidden rounded-2xl border border-slate-6 bg-card transition-shadow hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span aria-hidden="true" className={cn("w-1 shrink-0 self-stretch", spineClass(offer))} />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-label text-slate-10">
              {refLine}
            </span>
            {offer.already_applied ? (
              <Badge tone="jade" icon={CircleCheck}>
                Candidature envoyée
              </Badge>
            ) : null}
            {!eligible ? (
              <Badge tone="amber" icon={Lock}>
                Autres écoles
              </Badge>
            ) : null}
          </div>
          <h2 className="mt-2 text-lg font-semibold leading-snug text-foreground group-hover:text-royal-11">
            {offer.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-11">
            <span className="font-medium text-foreground">{offer.company?.name}</span>
            {offer.company?.sector ? ` · ${offer.company.sector}` : ""}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-label text-slate-11">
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
            <span className="inline-flex items-center gap-1">
              <Layers aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
              {countLabel(skills.length, "compétence")}
            </span>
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

        <span className="inline-flex shrink-0 items-center gap-1.5 self-end text-[13px] font-semibold text-royal-11 sm:self-center">
          Ouvrir
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 text-royal-9 transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.8}
          />
        </span>
      </div>
    </Link>
  );
}

export function OfferCardSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-2xl border border-slate-6 bg-card">
      <span aria-hidden="true" className="w-1 shrink-0 bg-slate-4" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-6">
        <div className="h-4 w-36 animate-pulse rounded-md bg-slate-3" />
        <div className="h-6 w-72 max-w-full animate-pulse rounded-md bg-slate-3" />
        <div className="h-4 w-48 animate-pulse rounded-md bg-slate-3" />
        <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-slate-3" />
        <div className="mt-1 h-14 w-full animate-pulse rounded-xl bg-slate-3" />
      </div>
    </div>
  );
}
