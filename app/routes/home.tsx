import { Link, useSearchParams } from "react-router";
import { buttonVariants } from "@/components/atoms";
import { LevelBadge, PageHeader } from "@/components/molecules";
import { ChallengeCard, Checklist, WeekStrip } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";
import { formatDate, isDateKey } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";

export const meta = () => [{ title: "Hari ini | Menjadi Sehat" }];

export default function Home() {
  const { workout, today } = useAppContext();
  const [params] = useSearchParams();
  const param = params.get("tanggal");
  const date = isDateKey(param) ? param : today;
  const isToday = date === today;
  const otherDay = date < today ? "Sudah lewat" : "Akan datang";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isToday ? "Hari ini" : otherDay}
        title={formatDate(date, { weekday: "long", day: "numeric", month: "long" })}
        action={
          isToday ? (
            <LevelBadge level={fitnessAt(workout, today).level} />
          ) : (
            <Link to="/" replace preventScrollReset className={buttonVariants()}>
              Ke hari ini
            </Link>
          )
        }
      />
      <WeekStrip workout={workout} today={today} date={date} />
      <Checklist workout={workout} today={today} date={date} />
      {isToday && <ChallengeCard today={today} />}
    </div>
  );
}
