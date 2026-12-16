import { Icon } from "@/components/atoms";
import { cn, formatNumber } from "@/lib/utils";
import type { BadgeItemProps } from "./badge-item.props";

export const BadgeItem = ({ badge: { name, icon, solid, value, goal, isEarned } }: BadgeItemProps) => (
  <li className="flex flex-col items-center gap-1 text-center">
    <span
      className={cn(
        "border-line text-muted grid size-14 place-items-center rounded-full border-2 border-dashed",
        isEarned && [solid, "text-on-accent border-transparent"],
      )}
    >
      <Icon name={icon} size={26} />
    </span>
    <span className={cn("text-muted text-sm leading-tight font-semibold", isEarned && "text-ink font-bold")}>
      {name}
    </span>
    <span className="text-muted text-xs tabular-nums">
      {isEarned ? "Sudah didapat" : `${formatNumber(value)} dari ${goal}`}
    </span>
  </li>
);
