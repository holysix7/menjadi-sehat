import type { Exercise } from "@/lib/plan";

export interface ExerciseListProps {
  exercises: Array<Exercise>;
  /** Menerima fungsi supaya perubahan selalu dihitung dari daftar terbaru. */
  onChange: (change: (exercises: Array<Exercise>) => Array<Exercise>) => void;
}
