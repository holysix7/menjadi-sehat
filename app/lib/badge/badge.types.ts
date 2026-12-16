import type { Level } from "@/lib/fitness";
import type { IconName } from "@/lib/icons";

/** Angka sejak pertama kali latihan. */
export interface LifetimeStats {
  done: number;
  minutes: number;
  km: number;
  rounds: number;
  bestStreak: number;
  /** Minggu penuh berturut-turut terpanjang. */
  bestFullWeeks: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: IconName;
  metric: keyof LifetimeStats;
  goal: number;
  solid: string;
}

export interface BadgeProgress extends Badge {
  value: number;
  isEarned: boolean;
}

/** Yang baru didapat dari satu latihan. */
export interface Reward {
  badges: Array<Badge>;
  /** null kalau levelnya tidak naik */
  level: Level | null;
}
