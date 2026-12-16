import { addDays, weekOf } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";
import { statusOf, summarize, type Workout } from "@/lib/plan";
import { BADGES } from "./badge.const";
import type { BadgeProgress, LifetimeStats, Reward } from "./badge.types";

function bestStreak(workout: Workout, dates: Array<string>, today: string) {
  let best = 0;
  let count = 0;
  for (const date of dates) {
    const status = statusOf(workout, date, today);
    if (status === "done") count++;
    else if (status !== "rest") count = 0;
    best = Math.max(best, count);
  }
  return best;
}

/** Minggu penuh = semua latihan di jadwal Senin sampai Minggu selesai. Minggu tanpa jadwal latihan dilewati. */
function bestFullWeeks(workout: Workout, start: string, today: string) {
  let best = 0;
  let count = 0;
  for (let monday = weekOf(start)[0]; monday <= today; monday = addDays(monday, 7)) {
    const { done, planned } = summarize(workout, weekOf(monday));
    if (planned === 0) continue;
    count = done === planned ? count + 1 : 0;
    best = Math.max(best, count);
  }
  return best;
}

export function lifetimeStats(workout: Workout, today: string): LifetimeStats {
  const start = Object.keys(workout.checks).sort()[0] ?? today;
  const dates: Array<string> = [];
  for (let date = start; date <= today; date = addDays(date, 1)) dates.push(date);
  const { done, minutes, km, rounds } = summarize(workout, dates);
  return {
    done,
    minutes,
    km,
    rounds,
    bestStreak: bestStreak(workout, dates, today),
    bestFullWeeks: bestFullWeeks(workout, start, today),
  };
}

/** Selalu dihitung dari riwayat, jadi latihan sebelum ada lencana ikut terhitung. */
export function badgesOf(workout: Workout, today: string): Array<BadgeProgress> {
  const stats = lifetimeStats(workout, today);
  return BADGES.map((badge) => {
    const value = stats[badge.metric];
    return { ...badge, value, isEarned: value >= badge.goal };
  });
}

/** Membandingkan riwayat sebelum dan sesudah satu latihan dicentang. */
export function rewardFor(before: Workout, after: Workout, today: string): Reward {
  const earned = new Set(badgesOf(before, today).flatMap(({ id, isEarned }) => (isEarned ? id : [])));
  const { level } = fitnessAt(after, today);
  return {
    badges: badgesOf(after, today).filter(({ id, isEarned }) => isEarned && !earned.has(id)),
    level: level.number > fitnessAt(before, today).level.number ? level : null,
  };
}
