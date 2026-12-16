import { Link } from "react-router";
import { Icon } from "@/components/atoms";
import { DAY_NAMES, formatDate, weekdayIndex } from "@/lib/date";
import { ACTIVITY, planTitle, STATUS_LABEL } from "@/lib/plan";
import { cn } from "@/lib/utils";
import type { WeekDayProps } from "./week-day.props";

export const WeekDay = ({ date, day, status, isToday, isSelected, to }: WeekDayProps) => {
  const look = ACTIVITY[day.type];
  const name = DAY_NAMES[weekdayIndex(date)];

  return (
    <Link
      to={to}
      replace
      preventScrollReset
      aria-current={isSelected ? "date" : undefined}
      aria-label={`${name} ${formatDate(date, { day: "numeric", month: "long" })}, ${planTitle(day)}, ${STATUS_LABEL[status]}`}
      className={cn(
        "hover:bg-sunken/60 flex min-w-0 flex-col items-center gap-1.5 rounded-xl py-2 transition-colors",
        isSelected && "bg-sunken hover:bg-sunken",
      )}
    >
      <span className={cn("text-muted text-xs font-semibold", isToday && "text-brand")}>{name.slice(0, 3)}</span>
      <span
        className={cn(
          "relative grid size-9 place-items-center rounded-full border-2 border-transparent sm:size-11",
          look.soft,
          look.text,
          status === "partial" && look.border,
          status === "done" && [look.solid, look.border, "text-on-accent"],
          status === "missed" && "border-line text-muted border-dashed bg-transparent",
        )}
      >
        {status === "done" ? (
          <Icon name="check" size={18} className="*:stroke-3" />
        ) : (
          <Icon name={look.icon} size={18} />
        )}
        {(status === "partial" || status === "missed") && (
          <span
            className={cn(
              "text-on-accent absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full",
              status === "partial" ? look.solid : "bg-muted",
            )}
          >
            <Icon name={status === "partial" ? "minus" : "x"} size={11} className="*:stroke-4" />
          </span>
        )}
      </span>
      <span className={cn("text-sm font-semibold tabular-nums", isToday && "text-brand font-extrabold")}>
        {Number(date.slice(8))}
      </span>
      <span className="text-muted hidden w-full truncate px-1 text-center text-xs sm:block">{planTitle(day)}</span>
    </Link>
  );
};
