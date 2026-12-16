import { Card } from "@/components/atoms";
import { CalendarDay, SwipeArea } from "@/components/molecules";
import { DAY_NAMES, formatDate } from "@/lib/date";
import { planFor, statusOf } from "@/lib/plan";
import { cn, dayHref } from "@/lib/utils";
import type { MonthCalendarProps } from "./month-calendar.props";

const LEGEND = [
  { label: "kardio selesai", className: "bg-kardio" },
  { label: "otot selesai", className: "bg-otot" },
  { label: "istirahat", className: "bg-istirahat-soft" },
  { label: "terlewat", className: "border-2 border-line border-dashed" },
];

export const MonthCalendar = ({ workout, today, days, isReadOnly, onPrevious, onNext }: MonthCalendarProps) => (
  <Card aria-label="Kalender" className="overflow-hidden p-3 sm:p-5">
    <SwipeArea onPrevious={onPrevious} onNext={onNext}>
      {/* Di HP judul halaman sudah tergulir ke atas saat kalendernya terlihat */}
      <h2 className="mb-3 text-center font-extrabold">{formatDate(days[0], { month: "long", year: "numeric" })}</h2>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {DAY_NAMES.map((name) => (
          <span key={name} className="text-muted pb-1 text-center text-xs font-semibold">
            {name.slice(0, 3)}
          </span>
        ))}
        {days.map((date) => (
          <CalendarDay
            key={date}
            date={date}
            day={planFor(workout, date).day}
            status={statusOf(workout, date, today)}
            isToday={date === today}
            to={isReadOnly ? undefined : dayHref(date, today)}
          />
        ))}
      </div>
    </SwipeArea>
    <ul className="text-muted mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {LEGEND.map(({ label, className }) => (
        <li key={label} className="flex items-center gap-2">
          <span className={cn("size-4 rounded", className)} /> {label}
        </li>
      ))}
    </ul>
  </Card>
);
