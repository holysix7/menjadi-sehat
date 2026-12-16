import type { Level } from "./fitness.types";

// 30 menit kardio, 3 km kardio, atau 3 putaran otot = 1 poin, jadi satu hari sesuai jadwal awal = 1 poin.
export const MINUTES_PER_POINT = 30;
export const KM_PER_POINT = 3;
export const ROUNDS_PER_POINT = 3;
// Supaya satu hari latihan berlebihan tidak bisa menggantikan latihan rutin.
export const MAX_POINTS_PER_DAY = 2;
// Hanya latihan 4 minggu terakhir yang dihitung, jadi level turun kalau lama berhenti.
export const WINDOW_DAYS = 28;

// Jadwal awal yang dijalankan penuh = 6 poin seminggu, 24 poin dalam 28 hari.
export const LEVELS: Array<Level> = [
  {
    number: 1,
    name: "Pemanasan",
    minPoints: 0,
    description: "Badan baru mulai diajak gerak. Satu latihan hari ini sudah berarti.",
    text: "text-istirahat",
    solid: "bg-istirahat",
    soft: "bg-istirahat-soft",
  },
  {
    number: 2,
    name: "Mulai aktif",
    minPoints: 3,
    description: "Sudah mulai jalan. Jaga supaya nggak putus di tengah minggu.",
    text: "text-kardio",
    solid: "bg-kardio",
    soft: "bg-kardio-soft",
  },
  {
    number: 3,
    name: "Rutin",
    minPoints: 8,
    description: "Olahraga sudah jadi kebiasaan, minimal dua kali seminggu.",
    text: "text-brand",
    solid: "bg-brand",
    soft: "bg-sunken",
  },
  {
    number: 4,
    name: "Bugar",
    minPoints: 14,
    description: "Lebih dari tiga kali seminggu. Badan sudah terbiasa kerja keras.",
    text: "text-otot",
    solid: "bg-otot",
    soft: "bg-otot-soft",
  },
  {
    number: 5,
    name: "Prima",
    minPoints: 20,
    description: "Lima kali seminggu selama sebulan. Tinggal dipertahankan.",
    text: "text-prima",
    solid: "bg-prima",
    soft: "bg-prima-soft",
  },
];
