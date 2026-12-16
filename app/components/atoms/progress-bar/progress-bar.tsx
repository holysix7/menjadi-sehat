import { cn } from "@/lib/utils";
import type { ProgressBarProps } from "./progress-bar.props";

// Hanya hiasan: angkanya selalu ditulis sebagai teks di dekatnya.
export const ProgressBar = ({ value, max, barClassName }: ProgressBarProps) => (
  <div aria-hidden className="bg-sunken h-2.5 overflow-hidden rounded-full">
    <div
      className={cn("bg-brand h-full rounded-full transition-[width] duration-300", barClassName)}
      style={{ width: `${(value / max) * 100}%` }}
    />
  </div>
);
