import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";

import type { Role } from "@/api/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export type AvatarSize = 24 | 32 | 40 | 56 | 96;

const SIZE_STYLES: Record<AvatarSize, { box: string; text: string; icon: number }> = {
  24: { box: "h-6 w-6", text: "text-[10px]", icon: 12 },
  32: { box: "h-8 w-8", text: "text-xs", icon: 15 },
  40: { box: "h-10 w-10", text: "text-sm", icon: 18 },
  56: { box: "h-14 w-14", text: "text-lg", icon: 24 },
  96: { box: "h-24 w-24", text: "text-[28px]", icon: 36 },
};

interface AvatarProps {
  role: Role;
  name?: string | null;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
  /** Overrides the accessible label when the avatar is purely decorative. */
  alt?: string;
}

/**
 * Shared student avatar / company logo display (sizes 24, 32, 40, 56, 96).
 * Images cover the tile; fallback is two-letter initials, "?" for a nameless
 * student, and a building glyph for a company without logo or name.
 */
export function Avatar({ role, name, src, size = 40, className, alt }: AvatarProps) {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  const styles = SIZE_STYLES[size];
  const isStudent = role === "student";
  const shape = isStudent ? "rounded-full" : "rounded-[22%]";
  const label = alt ?? (isStudent ? "Photo de profil" : "Logo de l'entreprise");
  const monogram = initials(name);
  const showImage = Boolean(src) && !broken;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-royal-3 font-semibold text-royal-11",
        shape,
        styles.box,
        styles.text,
        className,
      )}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={label}
          className="h-full w-full object-cover"
          draggable={false}
          onError={() => setBroken(true)}
        />
      ) : monogram ? (
        <span aria-label={alt} className="leading-none">
          {monogram}
        </span>
      ) : isStudent ? (
        <span aria-label={alt} className="leading-none">
          ?
        </span>
      ) : (
        <Building2
          aria-label={alt}
          className="shrink-0"
          width={styles.icon}
          height={styles.icon}
          strokeWidth={1.8}
        />
      )}
    </span>
  );
}
