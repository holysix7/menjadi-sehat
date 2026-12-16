import type { Workout } from "@/lib/plan";

export interface ChecklistProps {
  workout: Workout;
  today: string;
  date: string;
}
