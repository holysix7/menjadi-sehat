export type ActivityType = "kardio" | "otot" | "istirahat";

/** Target kardio: "durasi" memakai `minutes`, "jarak" memakai `km`. */
export type CardioTarget = "durasi" | "jarak";

export type DayStatus = "done" | "partial" | "missed" | "open" | "rest";

export interface DayPlan {
  type: ActivityType;
  cardioName: string; // nama kegiatan kardio, misal "Lari-jalan"
  cardioTarget: CardioTarget;
  minutes: number;
  km: number;
  rounds: number;
}

export interface Exercise {
  id: string;
  name: string;
  amount: number;
  unit: "x" | "detik";
}

// Jadwal yang berlaku mulai tanggal `from`, sampai ada versi berikutnya.
export interface PlanVersion {
  from: string; // format YYYY-MM-DD
  week: Array<DayPlan>; // 7 hari, mulai Senin
  exercises: Array<Exercise>;
}

export interface Plan {
  startedOn: string; // tanggal pertama aplikasi dipakai
  versions: Array<PlanVersion>;
}

// Tanggal -> hal yang sudah dicentang di tanggal itu.
export type Checks = Record<string, Array<string>>;

export interface Workout extends Plan {
  checks: Checks;
}

export interface SetChecksInput {
  date: string;
  keys: Array<string>;
  checked: boolean;
}

export interface Summary {
  planned: number;
  done: number;
  minutes: number;
  km: number;
  rounds: number;
}
