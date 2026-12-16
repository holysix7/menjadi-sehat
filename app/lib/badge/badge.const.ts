import type { Badge } from "./badge.types";

// Nama kelas ditulis utuh supaya terbaca oleh Tailwind.
export const BADGES: Array<Badge> = [
  { id: "latihan-1", name: "Latihan pertama", icon: "footprints", metric: "done", goal: 1, solid: "bg-brand" },
  { id: "latihan-10", name: "10 latihan", icon: "star", metric: "done", goal: 10, solid: "bg-brand" },
  { id: "latihan-50", name: "50 latihan", icon: "medal", metric: "done", goal: 50, solid: "bg-brand" },
  { id: "latihan-100", name: "100 latihan", icon: "trophy", metric: "done", goal: 100, solid: "bg-prima" },
  { id: "beruntun-7", name: "7x beruntun", icon: "flame", metric: "bestStreak", goal: 7, solid: "bg-otot" },
  { id: "beruntun-14", name: "14x beruntun", icon: "flame", metric: "bestStreak", goal: 14, solid: "bg-otot" },
  { id: "beruntun-30", name: "30x beruntun", icon: "flame", metric: "bestStreak", goal: 30, solid: "bg-prima" },
  { id: "minggu-1", name: "1 minggu penuh", icon: "award", metric: "bestFullWeeks", goal: 1, solid: "bg-istirahat" },
  { id: "minggu-4", name: "4 minggu penuh", icon: "crown", metric: "bestFullWeeks", goal: 4, solid: "bg-prima" },
  { id: "menit-600", name: "600 menit kardio", icon: "timer", metric: "minutes", goal: 600, solid: "bg-kardio" },
  { id: "km-50", name: "50 km kardio", icon: "route", metric: "km", goal: 50, solid: "bg-kardio" },
  { id: "putaran-100", name: "100 putaran otot", icon: "dumbbell", metric: "rounds", goal: 100, solid: "bg-otot" },
];
