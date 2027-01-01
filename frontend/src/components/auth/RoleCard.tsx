import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Building2, Check, User, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface RoleCardProps {
  value: "student" | "company";
  title: string;
  description: string;
  selected: boolean;
  disabled?: boolean;
}

const ICONS: Record<RoleCardProps["value"], LucideIcon> = {
  student: User,
  company: Building2,
};

/**
 * shadcn RadioGroup + Card role option. The whole card is the radio:
 * icon tile + radio circle on top, title, description; selected state gets
 * a 2 px royal border, a soft royal halo and a filled tile.
 */
export function RoleCard({ value, title, description, selected, disabled }: RoleCardProps) {
  const Icon = ICONS[value];
  return (
    <RadioGroupPrimitive.Item
      value={value}
      disabled={disabled}
      className={cn(
        "group flex w-full flex-1 flex-col items-start rounded-xl border-2 bg-card p-4 text-left transition-[border-color,box-shadow,background-color]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:pointer-events-none",
        selected
          ? "border-royal-9 shadow-[0_0_0_3px_rgb(var(--radix-royal-3))]"
          : "border-input hover:border-border-strong",
      )}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-[9px] transition-colors",
            selected ? "bg-royal-9 text-white" : "bg-secondary text-[#60646c]",
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "flex h-[18px] w-[18px] items-center justify-center rounded-full border-[1.5px] transition-colors",
            selected ? "border-royal-9 bg-royal-9 text-white" : "border-[#b9bbc6] bg-white",
          )}
        >
          {selected ? <Check className="h-[11px] w-[11px]" strokeWidth={3} /> : null}
        </span>
      </span>
      <span className="mt-2 block text-[15px] font-semibold leading-[1.45] text-foreground">
        {title}
      </span>
      <span className="mt-1 block text-[13px] font-normal leading-[1.36] text-muted-foreground">
        {description}
      </span>
    </RadioGroupPrimitive.Item>
  );
}
