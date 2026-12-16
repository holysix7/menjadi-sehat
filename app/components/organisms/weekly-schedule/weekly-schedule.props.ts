import type { DayPlan } from "@/lib/plan";

export interface WeeklyScheduleProps {
  week: Array<DayPlan>;
  todayIndex: number;
  onChange: (index: number, patch: Partial<DayPlan>) => void;
}

export interface DayEditorProps {
  name: string;
  day: DayPlan;
  onChange: (patch: Partial<DayPlan>) => void;
}
