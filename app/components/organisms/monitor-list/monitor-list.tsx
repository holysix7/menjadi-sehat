import { Link } from "react-router";
import { Card, Icon, LevelFigure } from "@/components/atoms";
import { weekOf } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";
import { STATUS_LABEL, statusOf, streak, summarize } from "@/lib/plan";
import { cn } from "@/lib/utils";
import type { MonitorListProps } from "./monitor-list.props";

export const MonitorList = ({ accounts, today }: MonitorListProps) => (
  <Card aria-label="Akun lain" className="p-2 sm:p-3">
    <ul>
      {accounts.map(({ id, name, workout }) => {
        const { level } = fitnessAt(workout, today);
        const { done, planned } = summarize(workout, weekOf(today));
        const currentStreak = streak(workout, today);

        return (
          <li key={id}>
            <Link
              to={`/pantau/${id}`}
              className="hover:bg-sunken/60 flex items-center gap-4 rounded-xl p-2 transition-colors sm:p-3"
            >
              <span className={cn("grid size-14 shrink-0 place-items-center rounded-full", level.soft, level.text)}>
                <LevelFigure level={level.number} className="size-11" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold break-words">{name}</span>
                <span className={cn("block text-sm font-semibold", level.text)}>
                  Level {level.number}, {level.name}
                </span>
                <span className="text-muted block text-sm">
                  Hari ini {STATUS_LABEL[statusOf(workout, today, today)]}
                </span>
                <span className="text-muted block text-sm">
                  Minggu ini {done} dari {planned} latihan
                  {currentStreak > 1 && `, ${currentStreak}x beruntun`}
                </span>
              </span>
              <Icon name="chevron-right" />
            </Link>
          </li>
        );
      })}
    </ul>
  </Card>
);
