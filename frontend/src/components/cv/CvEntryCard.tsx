import { BriefcaseBusiness, GraduationCap, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CvEntryCardProps {
  type: "education" | "experience";
  title: string;
  organization: string;
  period: string;
  description?: string;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

/** Shared CvEntryCard: icon tile, title, organization, period, description and actions. */
export function CvEntryCard({
  type,
  title,
  organization,
  period,
  description,
  onEdit,
  onDelete,
  disabled = false,
}: CvEntryCardProps) {
  const Icon = type === "education" ? GraduationCap : BriefcaseBusiness;
  const editLabel = type === "education" ? "Modifier la formation" : "Modifier l'expérience";
  const deleteLabel = type === "education" ? "Supprimer la formation" : "Supprimer l'expérience";

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
          <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <h3 className="text-base font-semibold leading-snug text-foreground">{title}</h3>
            {period ? (
              <span className="shrink-0 text-xs font-medium leading-5 text-slate-11">{period}</span>
            ) : null}
          </div>
          {organization ? (
            <p className="mt-0.5 text-sm font-medium leading-relaxed text-slate-11">
              {organization}
            </p>
          ) : null}
          {description ? (
            <p className="mt-2 whitespace-pre-line text-[13px] leading-[1.5] text-slate-11">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-5 pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onEdit}
          disabled={disabled}
          aria-label={`${editLabel} : ${title}`}
        >
          <Pencil aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
          Modifier
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onDelete}
          disabled={disabled}
          aria-label={`${deleteLabel} : ${title}`}
          className="border-red-6 text-red-11 hover:border-red-7 hover:bg-red-2 hover:text-red-12"
        >
          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
          Supprimer
        </Button>
      </div>
    </Card>
  );
}
