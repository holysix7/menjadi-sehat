import { ACTIVITY } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { Icon } from "../icon";
import type { ActivityIconProps } from "./activity-icon.props";

export const ActivityIcon = ({ type, size = "md" }: ActivityIconProps) => {
  const { icon, soft, text } = ACTIVITY[type];
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl",
        size === "lg" && "size-14 rounded-2xl",
        soft,
        text,
      )}
    >
      <Icon name={icon} size={size === "lg" ? 28 : 20} />
    </span>
  );
};
