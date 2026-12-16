import { expect, test } from "vitest";
import { addDays } from "@/lib/date";
import { dayPoints, fitnessAt, LEVELS } from "@/lib/fitness";
import { applyChecks, type DayPlan, initialPlan, taskKeys, type Workout } from "@/lib/plan";

const MON = "2026-12-14";
const TUE = "2026-12-15";
const empty: Workout = { ...initialPlan("2026-01-01"), checks: {} };

const complete = (w: Workout, date: string): Workout => ({
  ...w,
  checks: applyChecks(w.checks, date, taskKeys(w, date), true),
});
const completeDays = (w: Workout, end: string, days: number) =>
  Array.from({ length: days }, (_, i) => addDays(end, -i)).reduce(complete, w);
const withPlan = (patch: Partial<DayPlan>): Workout => ({
  ...empty,
  versions: empty.versions.map((v) => ({ ...v, week: v.week.map((d) => ({ ...d, ...patch })) })),
});

test("poin sehari: penuh, sebagian, istirahat, dan batas maksimal", () => {
  expect(dayPoints(complete(empty, MON), MON)).toBe(1);
  expect(dayPoints(complete(empty, TUE), TUE)).toBe(1);
  const half = { ...empty, checks: { [TUE]: taskKeys(empty, TUE).slice(0, 6) } };
  expect(dayPoints(half, TUE)).toBe(0.5);
  expect(dayPoints(empty, "2026-12-18")).toBe(0);
  const long = withPlan({ type: "kardio", minutes: 300 });
  expect(dayPoints(complete(long, MON), MON)).toBe(2);
  const distance = withPlan({ type: "kardio", cardioTarget: "jarak", km: 4.5 });
  expect(dayPoints(complete(distance, MON), MON)).toBe(1.5);
});

test("belum pernah latihan = level 1, jadwal awal penuh sebulan = level tertinggi", () => {
  expect(fitnessAt(empty, MON)).toMatchObject({ points: 0, level: { number: 1 }, next: { number: 2 } });
  expect(fitnessAt(completeDays(empty, MON, 28), MON)).toMatchObject({ points: 24, level: { number: 5 }, next: null });
});

test("satu hari latihan tidak langsung menaikkan level", () => {
  expect(fitnessAt(complete(empty, MON), MON).level.number).toBe(1);
});

test("level turun kalau berhenti latihan", () => {
  const w = completeDays(empty, MON, 28);
  expect(fitnessAt(w, addDays(MON, 14)).level.number).toBeLessThan(5);
  expect(fitnessAt(w, addDays(MON, 28))).toMatchObject({ points: 0, level: { number: 1 } });
});

test("naik level tepat di batas poinnya", () => {
  const w = withPlan({ type: "kardio", minutes: 30 });
  for (const { number, minPoints } of LEVELS.slice(1)) {
    expect(fitnessAt(completeDays(w, MON, minPoints), MON).level.number).toBe(number);
    expect(fitnessAt(completeDays(w, MON, minPoints - 1), MON).level.number).toBe(number - 1);
  }
});
