import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[9px] text-[15px] font-medium leading-5",
    "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-royal-10 active:bg-royal-11",
        destructive: "bg-destructive text-destructive-foreground hover:bg-red-10",
        outline: "border border-input bg-card text-foreground hover:bg-royal-2",
        secondary: "bg-secondary text-secondary-foreground hover:bg-slate-4",
        ghost: "text-foreground hover:bg-secondary",
        link: "text-royal-11 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6",
        md: "h-11 px-5",
        sm: "h-9 px-4 text-sm",
        lg: "h-12 px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows the busy state and blocks double submission. */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild = false, loading = false, disabled, children, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      className={cn(
        buttonVariants({ variant, size }),
        loading &&
          variant !== "destructive" &&
          "bg-royal-10 hover:bg-royal-10 disabled:opacity-100",
        loading && variant === "destructive" && "bg-red-10 disabled:opacity-100",
        className,
      )}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={asChild ? undefined : loading || undefined}
      data-loading={loading ? "true" : undefined}
      {...props}
    >
      {children}
    </Comp>
  );
});

export { Button, buttonVariants };
