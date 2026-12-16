import type { IconName } from "@/lib/icons";
import type { ActivityType, DayPlan, DayStatus, Exercise, PlanVersion } from "./plan.types";

/** Isi awal tiap hari. Juga mengisi kolom yang belum ada di jadwal lama, yang disimpan sebelum ada target jarak. */
export const DEFAULT_DAY: Omit<DayPlan, "type"> = {
  cardioName: "Lari-jalan",
  cardioTarget: "durasi",
  minutes: 30,
  km: 3,
  rounds: 3,
};

const day = (type: ActivityType): DayPlan => ({ type, ...DEFAULT_DAY });

const DEFAULT_WEEK: Array<DayPlan> = [
  day("kardio"),
  day("otot"),
  day("kardio"),
  day("otot"),
  day("istirahat"),
  day("kardio"),
  day("otot"),
];

const DEFAULT_EXERCISES: Array<Exercise> = [
  { id: "squat", name: "Squat", amount: 10, unit: "x" },
  { id: "push-up", name: "Push-up", amount: 8, unit: "x" },
  { id: "glute-bridge", name: "Glute bridge", amount: 12, unit: "x" },
  { id: "plank", name: "Plank", amount: 20, unit: "detik" },
];

/** Jadwal awal tiap akun. Berlaku juga untuk tanggal lampau, jadi edit pertama pun tidak mengubah riwayat. */
export const FIRST_VERSION: PlanVersion = { from: "1970-01-01", week: DEFAULT_WEEK, exercises: DEFAULT_EXERCISES };

export const STATUS_LABEL: Record<DayStatus, string> = {
  done: "selesai",
  partial: "sebagian selesai",
  missed: "terlewat",
  open: "belum dikerjakan",
  rest: "istirahat",
};

interface ActivityLook {
  label: string;
  icon: IconName;
  text: string;
  solid: string;
  soft: string;
  border: string;
}

// Nama kelas ditulis utuh supaya terbaca oleh Tailwind.
export const ACTIVITY: Record<ActivityType, ActivityLook> = {
  kardio: {
    label: "Kardio",
    icon: "footprints",
    text: "text-kardio",
    solid: "bg-kardio",
    soft: "bg-kardio-soft",
    border: "border-kardio",
  },
  otot: {
    label: "Otot",
    icon: "dumbbell",
    text: "text-otot",
    solid: "bg-otot",
    soft: "bg-otot-soft",
    border: "border-otot",
  },
  istirahat: {
    label: "Istirahat",
    icon: "leaf",
    text: "text-istirahat",
    solid: "bg-istirahat",
    soft: "bg-istirahat-soft",
    border: "border-istirahat",
  },
};
