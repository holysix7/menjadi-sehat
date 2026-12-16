import type { DayPlan, DayStatus } from "@/lib/plan";

export interface CalendarDayProps {
  date: string;
  day: DayPlan;
  status: DayStatus;
  isToday: boolean;
  to: string;
}
