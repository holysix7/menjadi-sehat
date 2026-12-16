import { addDays, weekdayIndex } from "@/lib/date";
import { formatNumber } from "@/lib/utils";
import { FIRST_VERSION } from "./plan.const";
import type { Checks, DayPlan, DayStatus, Exercise, Plan, PlanVersion, Summary, Workout } from "./plan.types";

// --- Jadwal ---

export function initialPlan(today: string): Plan {
  return {
    startedOn: today,
    versions: [FIRST_VERSION],
  };
}

export function latestVersion(plan: Plan): PlanVersion {
  return plan.versions[plan.versions.length - 1];
}

export function planFor(plan: Plan, date: string) {
  const version = plan.versions.findLast((v) => v.from <= date) ?? plan.versions[0];
  return { day: version.week[weekdayIndex(date)], exercises: version.exercises };
}

/** Jadwal baru selalu berlaku mulai hari ini. Versi lama tetap ada supaya riwayat tidak ikut berubah. */
export function nextVersion(plan: Plan, today: string, change: (version: PlanVersion) => PlanVersion): PlanVersion {
  const latest = latestVersion(plan);
  return { ...change(latest), from: latest.from >= today ? latest.from : today };
}

export function putVersion(plan: Plan, version: PlanVersion): Plan {
  const others = plan.versions.filter((v) => v.from !== version.from);
  return { ...plan, versions: [...others, version].sort((a, b) => a.from.localeCompare(b.from)) };
}

// --- Checklist ---

export const roundKey = (exerciseId: string, round: number) => `${exerciseId}:${round}`;

/** Semua hal yang harus dicentang di tanggal itu. */
export function taskKeys(plan: Plan, date: string): Array<string> {
  const { day, exercises } = planFor(plan, date);
  if (day.type === "istirahat") return [];
  if (day.type === "kardio") return ["kardio"];
  if (exercises.length === 0) return ["otot"];
  return Array.from({ length: day.rounds }, (_, i) => exercises.map((e) => roundKey(e.id, i + 1))).flat();
}

export function doneKeys(workout: Workout, date: string) {
  const checked = new Set(workout.checks[date]);
  return taskKeys(workout, date).filter((key) => checked.has(key));
}

export function applyChecks(checks: Checks, date: string, keys: Array<string>, checked: boolean): Checks {
  const others = (checks[date] ?? []).filter((key) => !keys.includes(key));
  return { ...checks, [date]: checked ? [...others, ...keys] : others };
}

export function statusOf(workout: Workout, date: string, today: string): DayStatus {
  const total = taskKeys(workout, date).length;
  if (total === 0) return "rest";
  const done = doneKeys(workout, date).length;
  if (done === total) return "done";
  if (done > 0) return "partial";
  // Hari sebelum aplikasi mulai dipakai tidak dihitung terlewat.
  return date < today && date >= workout.startedOn ? "missed" : "open";
}

// --- Statistik ---

/**
 * Jumlah latihan selesai berturut-turut. Hari istirahat dilewati,
 * dan hari ini belum memutus hitungan selama harinya belum habis.
 */
export function streak(workout: Workout, today: string) {
  const earliest = [workout.startedOn, ...Object.keys(workout.checks)].sort()[0];
  let count = 0;
  for (let date = today; date >= earliest; date = addDays(date, -1)) {
    const status = statusOf(workout, date, today);
    if (status === "done") count++;
    else if (status !== "rest" && date !== today) break;
  }
  return count;
}

function roundsDone(day: DayPlan, exercises: Array<Exercise>, done: Array<string>) {
  if (exercises.length === 0) return done.length > 0 ? day.rounds : 0;
  const rounds = Array.from({ length: day.rounds }, (_, i) => i + 1);
  return rounds.filter((round) => exercises.every((e) => done.includes(roundKey(e.id, round)))).length;
}

export function summarize(workout: Workout, dates: Array<string>): Summary {
  const summary: Summary = { planned: 0, done: 0, minutes: 0, km: 0, rounds: 0 };
  for (const date of dates) {
    const { day, exercises } = planFor(workout, date);
    if (day.type === "istirahat") continue;
    const done = doneKeys(workout, date);
    const complete = done.length === taskKeys(workout, date).length;
    summary.planned++;
    if (complete) summary.done++;
    if (complete && day.type === "kardio") {
      if (day.cardioTarget === "jarak") summary.km += day.km;
      else summary.minutes += day.minutes;
    }
    if (day.type === "otot") summary.rounds += roundsDone(day, exercises, done);
  }
  return summary;
}

// --- Teks ---

export function planTitle(day: DayPlan) {
  if (day.type === "kardio") return day.cardioName.trim() || "Kardio";
  return day.type === "otot" ? "Latihan otot" : "Istirahat";
}

export function planDetail(day: DayPlan) {
  if (day.type === "kardio") {
    return day.cardioTarget === "jarak" ? `${formatNumber(day.km)} km` : `${day.minutes} menit`;
  }
  return day.type === "otot" ? `${day.rounds} putaran` : "";
}

export function exerciseTarget(exercise: Exercise) {
  return exercise.unit === "x" ? `${exercise.amount}x` : `${exercise.amount} detik`;
}
