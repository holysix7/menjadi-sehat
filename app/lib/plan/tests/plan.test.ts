import { expect, test } from "vitest";
import { isDateKey, weekdayIndex, weekOf } from "@/lib/date";
import {
  applyChecks,
  initialPlan,
  nextVersion,
  type PlanVersion,
  planDetail,
  planFor,
  putVersion,
  statusOf,
  streak,
  summarize,
  taskKeys,
  type Workout,
} from "@/lib/plan";
import { planVersionSchema } from "@/lib/plan/plan.schema";

const MON = "2026-12-14";
const [, TUE, WED, THU, FRI, SAT, SUN] = weekOf(MON);

const start = (today: string): Workout => ({ ...initialPlan(today), checks: {} });
const check = (w: Workout, date: string, keys = taskKeys(w, date)): Workout => ({
  ...w,
  checks: applyChecks(w.checks, date, keys, true),
});
const edit = (w: Workout, today: string, change: (v: PlanVersion) => PlanVersion): Workout => ({
  ...w,
  ...putVersion(w, nextVersion(w, today, change)),
});

test("minggu dimulai Senin, termasuk saat tanggalnya hari Minggu", () => {
  expect(weekdayIndex(MON)).toBe(0);
  expect(weekOf(SUN)[0]).toBe(MON);
});

test("tanggal dari URL divalidasi", () => {
  expect(isDateKey(MON)).toBe(true);
  for (const value of [null, "", "besok", "2026-02-31", "2026-13-01"]) expect(isDateKey(value)).toBe(false);
});

test("jadwal awal sesuai REQUIREMENT.md", () => {
  const w = start(MON);
  const types = weekOf(MON).map((date) => planFor(w, date).day.type);
  expect(types).toEqual(["kardio", "otot", "kardio", "otot", "istirahat", "kardio", "otot"]);
  expect(taskKeys(w, TUE)).toHaveLength(12);
});

test("status: sebagian, selesai, terlewat, istirahat", () => {
  const w = check(start(MON), TUE, ["squat:1"]);
  expect(statusOf(w, TUE, TUE)).toBe("partial");
  expect(statusOf(check(w, TUE), TUE, TUE)).toBe("done");
  expect(statusOf(w, MON, TUE)).toBe("missed");
  expect(statusOf(w, "2026-12-12", TUE)).toBe("open");
  expect(statusOf(w, FRI, TUE)).toBe("rest");
});

test("mengubah jadwal tidak mengubah riwayat", () => {
  const before = check(start(MON), MON);
  const w = edit(before, WED, (v) => ({ ...v, week: v.week.map((d) => ({ ...d, type: "otot" })), exercises: [] }));
  expect(planFor(w, MON).day.type).toBe("kardio");
  expect(statusOf(w, MON, WED)).toBe("done");
  expect(planFor(w, TUE).exercises).toHaveLength(4);
  expect(planFor(w, WED).day.type).toBe("otot");
  expect(edit(w, WED, (v) => v).versions).toHaveLength(2);
});

test("edit di hari pertama tidak mengubah checklist kemarin", () => {
  const w = edit(check(start(WED), TUE), WED, (v) => ({
    ...v,
    exercises: [...v.exercises, { id: "lunges", name: "Lunges", amount: 10, unit: "x" }],
  }));
  expect(statusOf(w, TUE, WED)).toBe("done");
  expect(taskKeys(w, THU)).toHaveLength(15);
});

test("streak melewati hari istirahat dan putus kalau terlewat", () => {
  const w = [MON, WED, THU].reduce((acc, date) => check(acc, date), start(MON));
  expect(streak(w, SAT)).toBe(2);
  expect(streak(check(w, SAT), SAT)).toBe(3);
  expect(streak(w, SUN)).toBe(0);
});

test("jadwal istirahat semua tidak bikin streak berputar terus", () => {
  const w = edit(start(MON), MON, (v) => ({ ...v, week: v.week.map((d) => ({ ...d, type: "istirahat" })) }));
  expect(streak(w, SUN)).toBe(0);
});

test("ringkasan menghitung menit dan putaran yang penuh saja", () => {
  const monday = check(start(MON), MON);
  const w = check(monday, TUE, taskKeys(monday, TUE).slice(0, 5));
  expect(summarize(w, weekOf(MON))).toEqual({ planned: 6, done: 1, minutes: 30, km: 0, rounds: 1 });
});

test("kardio dengan target jarak dihitung dalam km, bukan menit", () => {
  const w = edit(start(MON), MON, (v) => ({
    ...v,
    week: v.week.map((d) => ({ ...d, cardioTarget: "jarak" as const, km: 2.5 })),
  }));
  expect(planDetail(planFor(w, MON).day)).toBe("2,5 km");
  expect(summarize(check(check(w, MON), WED), weekOf(MON))).toMatchObject({ done: 2, minutes: 0, km: 5 });
});

test("jadwal lama tanpa target kardio tetap diterima sebagai durasi", () => {
  const { from, week, exercises } = initialPlan(MON).versions[0];
  const oldWeek = week.map(({ type, cardioName, minutes, rounds }) => ({ type, cardioName, minutes, rounds }));
  expect(planVersionSchema.parse({ from, week: oldWeek, exercises }).week).toEqual(week);
});
