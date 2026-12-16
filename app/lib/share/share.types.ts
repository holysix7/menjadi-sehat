import type { LevelNumber } from "@/lib/fitness";

export interface ShareImageInput {
  /** Figur level yang sedang tampil di halaman. Warna kartunya diambil dari figur dan lingkaran di belakangnya. */
  figure: SVGSVGElement;
  /** Tulisan kecil di atas judul. */
  eyebrow: string;
  title: string;
  lines: Array<string>;
  /** Diisi kalau tangga level ikut digambar. */
  ladder?: LevelNumber;
  footer: string;
  fileName: string;
}
