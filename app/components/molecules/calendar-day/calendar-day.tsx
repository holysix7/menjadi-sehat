import { Link } from "react-router";
import { Icon } from "@/components/atoms";
import { formatDate, weekdayIndex } from "@/lib/date";
import { ACTIVITY, planTitle, STATUS_LABEL } from "@/lib/plan";
import { cn } from "@/lib/utils";
import type { CalendarDayProps } from "./calendar-day.props";

const STATUS_ICON = { done: "check", partial: "minus", missed: "x" } as const;

export const CalendarDay = ({ date, day, status, isToday, to }: CalendarDayProps) => {
  const look = ACTIVITY[day.type];
  const icon = status === "open" || status === "rest" ? null : STATUS_ICON[status];

  return (
    <Link
      to={to}
      aria-current={isToday ? "date" : undefined}
      aria-label={`${formatDate(date, { day: "numeric", month: "long" })}, ${planTitle(day)}, ${STATUS_LABEL[status]}`}
      // Tanggal 1 digeser ke kolom harinya; sisanya mengikuti.
      style={date.endsWith("-01") ? { gridColumnStart: weekdayIndex(date) + 1 } : undefined}
      className={cn(
        "text-muted hover:bg-sunken flex aspect-square flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-transparent text-sm font-bold tabular-nums sm:aspect-4/3",
        isToday && "border-brand text-brand",
        status === "rest" && [look.soft, look.text],
        status === "missed" && "border-line border-dashed",
        status === "partial" && [look.soft, look.border, look.text],
        status === "done" && [look.solid, look.border, "text-on-accent"],
      )}
    >
      {Number(date.slice(8))}
      {icon && <Icon name={icon} size={14} className="*:stroke-4" />}
    </Link>
  );
};
