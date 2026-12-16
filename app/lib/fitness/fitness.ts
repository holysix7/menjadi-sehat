import { addDays } from "@/lib/date";
import { doneKeys, planFor, taskKeys, type Workout } from "@/lib/plan";
import { LEVELS, MAX_POINTS_PER_DAY, MINUTES_PER_POINT, ROUNDS_PER_POINT, WINDOW_DAYS } from "./fitness.const";
import type { Fitness } from "./fitness.types";

/** Latihan yang baru sebagian dicentang dihitung sebagian juga. */
export function dayPoints(workout: Workout, date: string) {
  const { day } = planFor(workout, date);
  if (day.type === "istirahat") return 0;
  const full = day.type === "kardio" ? day.minutes / MINUTES_PER_POINT : day.rounds / ROUNDS_PER_POINT;
  const portion = doneKeys(workout, date).length / taskKeys(workout, date).length;
  return Math.min(full * portion, MAX_POINTS_PER_DAY);
}

/** Level pada tanggal tertentu, dihitung dari 28 hari yang berakhir di tanggal itu. */
export function fitnessAt(workout: Workout, date: string): Fitness {
  let total = 0;
  for (let i = 0; i < WINDOW_DAYS; i++) total += dayPoints(workout, addDays(date, -i));
  const points = Math.round(total * 10) / 10;
  const level = LEVELS.findLast((l) => points >= l.minPoints) ?? LEVELS[0];
  return { points, level, next: LEVELS.find((l) => l.number === level.number + 1) ?? null };
}

export function formatPoints(points: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(points);
}
