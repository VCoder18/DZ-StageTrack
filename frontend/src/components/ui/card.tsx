import type { HTMLAttributes, ReactNode } from "react";
import { Info, X, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** White surface card: border slate-6, radius 16, padding 16 mobile / 24 desktop. */
export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-slate-6 bg-card p-4 sm:p-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface SectionHeadProps {
  index?: string;
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Card section header: numbered tile or icon tile, title, description, optional action. */
export function SectionHead({ index, icon: Icon, title, description, action }: SectionHeadProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {index ? (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-royal-3 text-[13px] font-semibold leading-none text-royal-11">
            {index}
          </span>
        ) : Icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-6 text-foreground sm:text-[18px]">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface PanelHeadProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
}

/** Rail card header: small inline icon + title + subtitle. */
export function PanelHead({ icon: Icon, title, description }: PanelHeadProps) {
  return (
    <div>
      <div className="flex items-center gap-2">
        {Icon ? (
          <Icon aria-hidden="true" className="h-4 w-4 text-royal-9" strokeWidth={1.8} />
        ) : null}
        <h2 className="text-base font-semibold leading-6 text-foreground">{title}</h2>
      </div>
      {description ? (
        <p className="mt-1 text-[13px] leading-[1.45] text-slate-11">{description}</p>
      ) : null}
    </div>
  );
}

interface SkillTagProps {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
  size?: "sm" | "md";
  tone?: "slate" | "royal";
  className?: string;
}

/** Skill tag chip (slate.3, radius 8, optional remove button). */
export function SkillTag({
  children,
  onRemove,
  removeLabel,
  size = "md",
  tone = "slate",
  className,
}: SkillTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg font-medium leading-5",
        size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-[13px]",
        tone === "royal" ? "bg-royal-3 text-royal-11" : "bg-slate-3 text-slate-11",
        className,
      )}
    >
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? `Retirer ${String(children)}`}
          className="-mr-1 rounded p-0.5 text-slate-9 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      ) : null}
    </span>
  );
}

/** Blue information note (outlined royal-2 surface). */
export function InfoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-xl border border-royal-4 bg-royal-2 px-4 py-3 text-[13px] leading-[1.45] text-slate-11",
        className,
      )}
    >
      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-royal-9" strokeWidth={1.8} />
      <p>{children}</p>
    </div>
  );
}
