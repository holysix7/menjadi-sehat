import type { Exercise } from "@/lib/plan";

export interface ExerciseCheckProps {
  exercise: Exercise;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}
