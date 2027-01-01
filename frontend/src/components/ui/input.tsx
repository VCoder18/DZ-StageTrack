import * as React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * shadcn Input on the Radix 3.0 / Royal Blue tokens.
 * 48 px tall, radius 9, 16 px text on mobile (no iOS zoom) and 15 px on desktop.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type = "text", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-12 w-full rounded-[9px] border border-input bg-card px-4 text-base leading-6 text-foreground",
        "shadow-[0_1px_2px_rgba(0,0,51,0.04)] transition-[border-color,box-shadow]",
        "placeholder:text-placeholder file:border-0 file:bg-transparent file:text-sm file:font-medium",
        "focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-royal-4",
        "aria-[invalid=true]:border-destructive-border-strong aria-[invalid=true]:ring-[3px] aria-[invalid=true]:ring-[#ffdbdc]",
        "aria-[invalid=true]:focus-visible:border-destructive-border-strong aria-[invalid=true]:focus-visible:ring-[#ffdbdc]",
        "disabled:cursor-not-allowed disabled:border-disabled-border disabled:bg-[#f9f9fb] disabled:text-muted-foreground disabled:opacity-100",
        "sm:text-[15px]",
        className,
      )}
      {...props}
    />
  );
});

export { Input };
