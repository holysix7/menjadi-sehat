import type { Level } from "@/lib/fitness";

export interface LevelImageInput {
  /** Figur level yang sedang tampil di halaman. Warna kartunya diambil dari figur dan lingkaran di belakangnya. */
  figure: SVGSVGElement;
  level: Level;
  points: number;
  /** Tanggal level itu dihitung, YYYY-MM-DD. */
  date: string;
}
