import { addDays } from "@/lib/date";
import { type DayPlan, doneKeys, planFor, taskKeys, type Workout } from "@/lib/plan";
import {
  KM_PER_POINT,
  LEVELS,
  MAX_POINTS_PER_DAY,
  MINUTES_PER_POINT,
  ROUNDS_PER_POINT,
  WINDOW_DAYS,
} from "./fitness.const";
import type { Fitness } from "./fitness.types";

function fullPoints(day: DayPlan) {
  if (day.type === "otot") return day.rounds / ROUNDS_PER_POINT;
  return day.cardioTarget === "jarak" ? day.km / KM_PER_POINT : day.minutes / MINUTES_PER_POINT;
}

/** Latihan yang baru sebagian dicentang dihitung sebagian juga. */
export function dayPoints(workout: Workout, date: string) {
  const { day } = planFor(workout, date);
  if (day.type === "istirahat") return 0;
  const portion = doneKeys(workout, date).length / taskKeys(workout, date).length;
  return Math.min(fullPoints(day) * portion, MAX_POINTS_PER_DAY);
}

/** Level pada tanggal tertentu, dihitung dari 28 hari yang berakhir di tanggal itu. */
export function fitnessAt(workout: Workout, date: string): Fitness {
  let total = 0;
  for (let i = 0; i < WINDOW_DAYS; i++) total += dayPoints(workout, addDays(date, -i));
  const points = Math.round(total * 10) / 10;
  const level = LEVELS.findLast((l) => points >= l.minPoints) ?? LEVELS[0];
  return { points, level, next: LEVELS.find((l) => l.number === level.number + 1) ?? null };
}
