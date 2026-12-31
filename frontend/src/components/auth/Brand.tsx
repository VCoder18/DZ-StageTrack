import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

interface BrandProps {
  /** Dark wordmark for white surfaces, OnColor for the royal gradient panel. */
  tone?: "dark" | "onColor";
  className?: string;
  asLink?: boolean;
}

/** DZ-StageTrack brand mark: 32 px royal tile + Inter Tight wordmark (18 px Lucide cap). */
export function Brand({ tone = "dark", className, asLink = false }: BrandProps) {
  const onColor = tone === "onColor";
  const content = onColor ? (
    <span
      className={cn(
        "inline-flex items-center gap-3 rounded-[10px] bg-royal-9 px-4 py-2 text-white",
        className,
      )}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-royal-9">
        <GraduationCap aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <span className="text-[15px] font-semibold leading-none">DZ-StageTrack</span>
    </span>
  ) : (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-royal-9 text-white">
        <GraduationCap aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </span>
      <span className="text-[17px] font-semibold leading-none text-foreground">DZ-StageTrack</span>
    </span>
  );

  if (asLink) {
    return (
      <a
        href="/"
        className="inline-flex rounded-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {content}
      </a>
    );
  }
  return content;
}
