import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({
  tone = "default",
  className,
}: {
  tone?: "default" | "onDark";
  className?: string;
}) {
  const onDark = tone === "onDark";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-[9px]",
          onDark
            ? "bg-white/15 text-white ring-1 ring-inset ring-white/20"
            : "bg-primary text-primary-foreground",
        )}
      >
        <GraduationCap size={18} strokeWidth={2} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "whitespace-nowrap text-[17px] font-semibold leading-none tracking-[-0.01em]",
          onDark ? "text-white" : "text-foreground",
        )}
      >
        StageTrack
      </span>
    </span>
  );
}
