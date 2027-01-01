import { cn } from "@/lib/utils";

/** Pulsing placeholder block built on slate-3. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-slate-3", className)} />
  );
}
