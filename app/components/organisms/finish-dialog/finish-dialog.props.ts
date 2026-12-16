import type { Reward } from "@/lib/badge";
import type { Workout } from "@/lib/plan";

export interface FinishDialogProps {
  /** Riwayat setelah latihannya dicentang. */
  workout: Workout;
  today: string;
  /** Tanggal latihan yang baru selesai. */
  date: string;
  reward: Reward;
  onClose: () => void;
}
