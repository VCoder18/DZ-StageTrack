import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold leading-4",
  {
    variants: {
      tone: {
        royal: "bg-royal-3 text-royal-11",
        amber: "bg-amber-3 text-amber-11",
        jade: "bg-jade-3 text-jade-11",
        slate: "bg-slate-3 text-slate-11",
      },
    },
    defaultVariants: {
      tone: "royal",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  icon?: LucideIcon;
}

export function Badge({ className, tone, icon: Icon, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {Icon ? <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} /> : null}
      {children}
    </span>
  );
}

export { badgeVariants };
