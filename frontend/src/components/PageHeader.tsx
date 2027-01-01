import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  badge?: ReactNode;
  className?: string;
}

/** Page title block: royal overline, 28/35 bold title, subtitle and right-side actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  badge,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-label text-royal-11">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-[-0.01em] text-foreground sm:text-[35px] sm:leading-[1.14]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-11 lg:text-[15px]">
            {description}
          </p>
        ) : null}
      </div>
      {badge || actions ? (
        <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
          {badge}
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
    </header>
  );
}
