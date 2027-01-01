import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatePanelProps {
  icon: LucideIcon;
  tone?: "royal" | "danger" | "neutral";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const TONE: Record<NonNullable<StatePanelProps["tone"]>, string> = {
  royal: "bg-royal-3 text-royal-11",
  danger: "bg-red-3 text-red-11",
  neutral: "bg-slate-3 text-slate-11",
};

/** Empty / error / not-found card: 48 px tile, title, copy and a recovery action. */
export function StatePanel({
  icon: Icon,
  tone = "neutral",
  title,
  children,
  action,
  className,
}: StatePanelProps) {
  return (
    <Card className={cn("flex flex-col items-start gap-3", className)}>
      <span className={cn("grid h-12 w-12 place-items-center rounded-xl", TONE[tone])}>
        <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
      </span>
      <div>
        <h2 className="text-lg font-semibold leading-snug text-foreground">{title}</h2>
        {children ? (
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-11">{children}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1 flex flex-wrap items-center gap-2">{action}</div> : null}
    </Card>
  );
}
