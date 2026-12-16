import type { Workout } from "@/lib/plan";

export interface MonthCalendarProps {
  workout: Workout;
  today: string;
  days: Array<string>;
}
