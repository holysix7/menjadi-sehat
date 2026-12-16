import { Icon } from "@/components/atoms";
import { exerciseTarget } from "@/lib/plan";
import { cn } from "@/lib/utils";
import type { ExerciseCheckProps } from "./exercise-check.props";

export const ExerciseCheck = ({ exercise, checked, disabled, onChange }: ExerciseCheckProps) => (
  <label
    className={cn(
      "border-line flex min-h-16 cursor-pointer items-center gap-2.5 rounded-xl border-2 p-2.5 transition-colors",
      "has-focus-visible:outline-brand has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
      checked && "border-otot bg-otot-soft",
      disabled && "cursor-not-allowed opacity-60",
    )}
  >
    <input
      type="checkbox"
      className="sr-only"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span
      aria-hidden
      className={cn(
        "border-muted grid size-6 shrink-0 place-items-center rounded-md border-2",
        checked && "border-otot bg-otot text-on-accent",
      )}
    >
      {checked && <Icon name="check" size={16} className="*:stroke-4" />}
    </span>
    <span className="min-w-0">
      <span className="block text-sm leading-tight font-semibold wrap-break-word">
        {exercise.name.trim() || "Latihan"}
      </span>
      <span className="text-muted text-sm">{exerciseTarget(exercise)}</span>
    </span>
  </label>
);
