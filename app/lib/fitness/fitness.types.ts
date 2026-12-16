export type LevelNumber = 1 | 2 | 3 | 4 | 5;

export interface Level {
  number: LevelNumber;
  name: string;
  minPoints: number;
  description: string;
  text: string;
  solid: string;
  soft: string;
}

export interface Fitness {
  points: number;
  level: Level;
  /** null kalau sudah di level tertinggi */
  next: Level | null;
}
