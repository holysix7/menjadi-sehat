import type { Fitness } from "@/lib/fitness";

export interface LevelCardProps {
  fitness: Fitness;
  /** Misal "Level sekarang" atau "Level di akhir November". */
  title: string;
}
