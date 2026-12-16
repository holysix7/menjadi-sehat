import type { Workout } from "@/lib/plan";

export interface MonthHistoryProps {
  workout: Workout;
  today: string;
  /** Diisi saat admin melihat riwayat akun lain: tanggal tidak bisa dibuka dan level tidak bisa dibagikan. */
  ownerName?: string;
}
