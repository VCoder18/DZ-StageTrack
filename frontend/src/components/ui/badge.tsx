import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium leading-4",
  {
    variants: {
      tone: {
        royal: "bg-royal-3 text-royal-11",
        amber: "bg-[#fff7c2] text-[#ab6400]",
        jade: "bg-[#e6f7ed] text-[#208368]",
        slate: "bg-[#f0f0f3] text-[#60646c]",
      },
    },
    defaultVariants: {
      tone: "royal",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
