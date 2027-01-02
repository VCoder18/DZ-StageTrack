import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, X } from "lucide-react";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left",
  {
    variants: {
      tone: {
        destructive: "border-destructive-border bg-[#fff7f7]",
        success: "border-success-border bg-[#f4fbf7]",
      },
    },
    defaultVariants: {
      tone: "destructive",
    },
  },
);

const TITLE_TONE: Record<string, string> = {
  destructive: "text-destructive-text-strong",
  success: "text-success-text-strong",
};

const TEXT_TONE: Record<string, string> = {
  destructive: "text-destructive-text",
  success: "text-success-text",
};

const ICON_TONE: Record<string, string> = {
  destructive: "text-[#e5484d]",
  success: "text-[#29a383]",
};

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
  title: string;
  onDismiss?: () => void;
}

/** shadcn Alert callout: soft red for failures, soft jade for confirmations. */
export function Alert({
  tone = "destructive",
  title,
  className,
  children,
  onDismiss,
  ...props
}: AlertProps) {
  const resolvedTone = tone ?? "destructive";
  const Icon = resolvedTone === "success" ? CircleCheck : CircleAlert;
  return (
    <div role="alert" className={cn(alertVariants({ tone }), className)} {...props}>
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 h-[18px] w-[18px] shrink-0", ICON_TONE[resolvedTone])}
        strokeWidth={1.8}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn("text-sm font-semibold leading-5", TITLE_TONE[resolvedTone])}>{title}</p>
        {children ? (
          <p className={cn("text-[13px] leading-[1.42]", TEXT_TONE[resolvedTone])}>{children}</p>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fermer l'alerte"
          className={cn(
            "mt-0.5 rounded p-0.5 transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            TEXT_TONE[resolvedTone],
          )}
        >
          <X aria-hidden="true" className="h-[15px] w-[15px]" strokeWidth={1.8} />
        </button>
      ) : null}
    </div>
  );
}
