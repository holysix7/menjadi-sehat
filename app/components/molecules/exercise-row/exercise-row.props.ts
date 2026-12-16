import type { Exercise } from "@/lib/plan";

export interface ExerciseRowProps {
  exercise: Exercise;
  isNew: boolean;
  onChange: (patch: Partial<Exercise>) => void;
  onRemove: () => void;
}
