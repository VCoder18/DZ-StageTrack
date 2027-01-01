import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: 16 | 24;
  className?: string;
}

/** Lucide loader-circle spinner (decorative: the button label carries the progress). */
export function Spinner({ size = 16, className }: SpinnerProps) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn("animate-spin", className)}
      width={size}
      height={size}
      strokeWidth={2}
    />
  );
}
