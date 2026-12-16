import type { Workout } from "@/lib/plan";

export interface MonthCalendarProps {
  workout: Workout;
  today: string;
  days: Array<string>;
  /** Tanggal tidak bisa dibuka, untuk riwayat akun lain. */
  isReadOnly: boolean;
  onPrevious: () => void;
  onNext: (() => void) | null;
}
