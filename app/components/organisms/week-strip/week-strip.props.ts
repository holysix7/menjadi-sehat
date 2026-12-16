import type { Workout } from "@/lib/plan";

export interface WeekStripProps {
  workout: Workout;
  today: string;
  date: string;
}
