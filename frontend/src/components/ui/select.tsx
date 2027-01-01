import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

/** Native select styled like the design Select: 48 px tall, chevron-down 16. */
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, children, ...props },
  ref,
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        className={cn(
          "flex h-12 w-full appearance-none rounded-[9px] border border-input bg-card px-4 pr-10 text-base leading-6 text-foreground",
          "shadow-[0_1px_2px_rgba(0,0,51,0.04)] transition-[border-color,box-shadow]",
          "focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-royal-4",
          "aria-[invalid=true]:border-destructive-border-strong aria-[invalid=true]:ring-[3px] aria-[invalid=true]:ring-red-4",
          "disabled:cursor-not-allowed disabled:border-disabled-border disabled:bg-slate-2 disabled:text-muted-foreground disabled:opacity-100",
          "sm:text-[15px]",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-9"
        strokeWidth={1.8}
      />
    </div>
  );
});

export { Select };
