import type { Level } from "@/lib/fitness";

export interface ShareLevelProps {
  getFigure: () => SVGSVGElement | null | undefined;
  level: Level;
  points: number;
  /** Tanggal level itu dihitung, YYYY-MM-DD. */
  date: string;
}
