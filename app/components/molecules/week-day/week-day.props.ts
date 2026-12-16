import type { DayPlan, DayStatus } from "@/lib/plan";

export interface WeekDayProps {
  date: string;
  day: DayPlan;
  status: DayStatus;
  isToday: boolean;
  isSelected: boolean;
  to: string;
}
