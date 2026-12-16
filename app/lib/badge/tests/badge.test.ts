import { expect, test } from "vitest";
import { badgesOf, lifetimeStats, rewardFor } from "@/lib/badge";
import { addDays } from "@/lib/date";
import { applyChecks, initialPlan, taskKeys, type Workout } from "@/lib/plan";

const MON = "2026-12-14";
const SUN = "2026-12-20";
const empty: Workout = { ...initialPlan("2026-11-01"), checks: {} };

const complete = (w: Workout, date: string): Workout => ({
  ...w,
  checks: applyChecks(w.checks, date, taskKeys(w, date), true),
});
const completeDays = (w: Workout, end: string, days: number) =>
  Array.from({ length: days }, (_, i) => addDays(end, -i)).reduce(complete, w);
const earned = (w: Workout, today: string) => badgesOf(w, today).flatMap(({ id, isEarned }) => (isEarned ? id : []));

test("belum pernah latihan = belum ada lencana", () => {
  expect(earned(empty, MON)).toEqual([]);
});

test("satu minggu penuh menghitung semua latihan, istirahat dilewati", () => {
  expect(lifetimeStats(completeDays(empty, SUN, 7), SUN)).toEqual({
    done: 6,
    minutes: 90,
    km: 0,
    rounds: 9,
    bestStreak: 6,
    bestFullWeeks: 1,
  });
});

test("beruntun dan minggu penuh memakai rekor terbaik, jadi lencana tidak hilang setelah berhenti", () => {
  const w = completeDays(empty, SUN, 28);
  const later = addDays(SUN, 60);
  expect(lifetimeStats(w, later)).toMatchObject({ bestStreak: 24, bestFullWeeks: 4 });
  expect(earned(w, later)).toEqual(earned(w, SUN));
  expect(earned(w, SUN)).toContain("minggu-4");
});

test("minggu yang bolong memutus hitungan minggu penuh", () => {
  const w = completeDays(empty, SUN, 21);
  const gap = { ...w, checks: { ...w.checks, [addDays(MON, -7)]: [] } };
  expect(lifetimeStats(gap, SUN).bestFullWeeks).toBe(1);
});

test("hadiah hanya berisi yang baru didapat", () => {
  const first = complete(empty, MON);
  expect(rewardFor(empty, first, MON)).toMatchObject({ badges: [{ id: "latihan-1" }], level: null });
  const second = complete(first, addDays(MON, 1));
  expect(rewardFor(first, second, addDays(MON, 1))).toEqual({ badges: [], level: null });
  const third = complete(second, addDays(MON, 2));
  expect(rewardFor(second, third, addDays(MON, 2))).toMatchObject({ badges: [], level: { number: 2 } });
});
