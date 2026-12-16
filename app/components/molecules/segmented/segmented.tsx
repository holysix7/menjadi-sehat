import { cn } from "@/lib/utils";
import type { SegmentedProps } from "./segmented.props";

export const Segmented = <T extends string>({ label, value, options, onChange }: SegmentedProps<T>) => (
  <fieldset aria-label={label} className="bg-sunken flex rounded-xl p-1">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={cn(
          "min-h-10 flex-1 rounded-lg px-3 text-sm font-semibold transition-colors",
          option.value === value ? "bg-surface text-ink" : "text-muted hover:text-ink",
        )}
      >
        {option.label}
      </button>
    ))}
  </fieldset>
);
