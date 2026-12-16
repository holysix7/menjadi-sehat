import { Link } from "react-router";
import { buttonVariants, Card, Icon } from "@/components/atoms";
import { WeekDay } from "@/components/molecules";
import { addDays, weekOf } from "@/lib/date";
import { planFor, statusOf, streak, summarize } from "@/lib/plan";
import { dayHref } from "@/lib/utils";
import type { WeekStripProps } from "./week-strip.props";

const ARROW = buttonVariants({ variant: "ghost", size: "icon" });

export const WeekStrip = ({ workout, today, date }: WeekStripProps) => {
  const week = weekOf(date);
  const { done, planned } = summarize(workout, week);
  const currentStreak = streak(workout, today);

  return (
    <Card aria-label="Ringkasan minggu" className="p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between">
        <Link
          to={dayHref(addDays(date, -7), today)}
          replace
          preventScrollReset
          aria-label="Minggu sebelumnya"
          className={ARROW}
        >
          <Icon name="chevron-left" />
        </Link>
        <p className="text-center text-sm font-semibold">
          {done} dari {planned} latihan selesai
          {currentStreak > 1 && (
            <span className="text-otot ml-2 inline-flex items-center gap-1">
              <Icon name="flame" size={16} /> {currentStreak}x beruntun
            </span>
          )}
        </p>
        <Link
          to={dayHref(addDays(date, 7), today)}
          replace
          preventScrollReset
          aria-label="Minggu berikutnya"
          className={ARROW}
        >
          <Icon name="chevron-right" />
        </Link>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {week.map((d) => (
          <WeekDay
            key={d}
            date={d}
            day={planFor(workout, d).day}
            status={statusOf(workout, d, today)}
            isToday={d === today}
            isSelected={d === date}
            to={dayHref(d, today)}
          />
        ))}
      </div>
    </Card>
  );
};
