import { Link, useSearchParams } from "react-router";
import { Button, buttonVariants, Icon } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { addMonths, formatDate, isDateKey, monthDays } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";
import { streak, summarize } from "@/lib/plan";
import { BadgeCard } from "../badge-card";
import { LevelCard } from "../level-card";
import { MonthCalendar } from "../month-calendar";
import { MonthSummary } from "../month-summary";
import type { MonthHistoryProps } from "./month-history.props";

const ARROW = buttonVariants({ size: "icon" });

// Bulan yang dibuka disimpan di URL (?bulan=YYYY-MM), paling jauh bulan depan.
export const MonthHistory = ({ workout, today, ownerName }: MonthHistoryProps) => {
  const [params, setParams] = useSearchParams();
  const param = params.get("bulan");
  const currentMonth = today.slice(0, 7);
  const lastMonth = addMonths(currentMonth, 1);
  const month = param && isDateKey(`${param}-01`) && param <= lastMonth ? param : currentMonth;
  const previous = addMonths(month, -1);
  const next = month < lastMonth ? addMonths(month, 1) : null;
  const open = (bulan: string) => setParams({ bulan }, { replace: true, preventScrollReset: true });

  const days = monthDays(month);
  const isPast = month < currentMonth;
  const levelDate = isPast ? days[days.length - 1] : today;
  const levelTitle = isPast ? `Level di akhir ${formatDate(days[0], { month: "long" })}` : "Level sekarang";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={ownerName}
        title={formatDate(days[0], { month: "long", year: "numeric" })}
        action={
          <div className="flex gap-1">
            <Link to={`?bulan=${previous}`} replace preventScrollReset aria-label="Bulan sebelumnya" className={ARROW}>
              <Icon name="chevron-left" />
            </Link>
            {next ? (
              <Link to={`?bulan=${next}`} replace preventScrollReset aria-label="Bulan berikutnya" className={ARROW}>
                <Icon name="chevron-right" />
              </Link>
            ) : (
              <Button size="icon" disabled aria-label="Bulan berikutnya">
                <Icon name="chevron-right" />
              </Button>
            )}
          </div>
        }
      />
      <LevelCard
        key={month}
        title={levelTitle}
        date={levelDate}
        fitness={fitnessAt(workout, levelDate)}
        canShare={!ownerName}
      />
      <MonthSummary summary={summarize(workout, days)} streak={streak(workout, today)} />
      <MonthCalendar
        workout={workout}
        today={today}
        days={days}
        isReadOnly={!!ownerName}
        onPrevious={() => open(previous)}
        onNext={next ? () => open(next) : null}
      />
      <BadgeCard workout={workout} today={today} />
    </div>
  );
};
