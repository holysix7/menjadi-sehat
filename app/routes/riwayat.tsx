import { Link, useSearchParams } from "react-router";
import { Button, buttonVariants, Icon } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { LevelCard, MonthCalendar, MonthSummary } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";
import { addMonths, formatDate, isDateKey, monthDays } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";
import { streak, summarize } from "@/lib/plan";

export const meta = () => [{ title: "Riwayat | Menjadi Sehat" }];

const ARROW = buttonVariants({ size: "icon" });

export default function Riwayat() {
  const { workout, today } = useAppContext();
  const [params] = useSearchParams();
  const param = params.get("bulan");
  const currentMonth = today.slice(0, 7);
  const month = param && isDateKey(`${param}-01`) ? param : currentMonth;
  const days = monthDays(month);
  const isPast = month < currentMonth;
  const levelDate = isPast ? days[days.length - 1] : today;
  const levelTitle = isPast ? `Level di akhir ${formatDate(days[0], { month: "long" })}` : "Level sekarang";

  return (
    <div className="space-y-5">
      <PageHeader
        title={formatDate(days[0], { month: "long", year: "numeric" })}
        action={
          <div className="flex gap-1">
            <Link
              to={`?bulan=${addMonths(month, -1)}`}
              replace
              preventScrollReset
              aria-label="Bulan sebelumnya"
              className={ARROW}
            >
              <Icon name="chevron-left" />
            </Link>
            {isPast ? (
              <Link
                to={`?bulan=${addMonths(month, 1)}`}
                replace
                preventScrollReset
                aria-label="Bulan berikutnya"
                className={ARROW}
              >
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
      <LevelCard key={month} title={levelTitle} date={levelDate} fitness={fitnessAt(workout, levelDate)} />
      <MonthSummary summary={summarize(workout, days)} streak={streak(workout, today)} />
      <MonthCalendar workout={workout} today={today} days={days} />
    </div>
  );
}
