import { useState } from "react";
import { ActivityIcon, Card, Icon } from "@/components/atoms";
import { DAY_NAMES } from "@/lib/date";
import { planDetail, planTitle } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { DayEditor } from "./day-editor";
import type { WeeklyScheduleProps } from "./weekly-schedule.props";

export const WeeklySchedule = ({ week, todayIndex, onChange }: WeeklyScheduleProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Card aria-label="Jadwal mingguan" className="overflow-hidden p-0 sm:p-0">
      <ul className="divide-line divide-y">
        {DAY_NAMES.map((name, i) => {
          const day = week[i];
          const isOpen = openIndex === i;
          return (
            <li key={name}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="hover:bg-sunken/50 flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left"
              >
                <ActivityIcon type={day.type} />
                <span className="min-w-0 flex-1 sm:flex sm:items-center">
                  <span className="block font-bold sm:w-36">
                    {name}
                    {i === todayIndex && <span className="text-brand ml-2 text-sm font-semibold">hari ini</span>}
                  </span>
                  <span className="text-muted block truncate">
                    {[planTitle(day), planDetail(day)].filter(Boolean).join(", ")}
                  </span>
                </span>
                <Icon
                  name="chevron-down"
                  className={cn("text-muted shrink-0 transition-transform", isOpen && "rotate-180")}
                />
              </button>
              {isOpen && <DayEditor name={name} day={day} onChange={(patch) => onChange(i, patch)} />}
            </li>
          );
        })}
      </ul>
    </Card>
  );
};
