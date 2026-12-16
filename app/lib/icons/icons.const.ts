// Ikon Lucide dari Iconify (https://icon-sets.iconify.design/lucide). Hanya yang tertulis
// di sini yang masuk bundle (lihat vite.config.ts), jadi ikon tetap tampil tanpa internet.
export const ICON_NAMES = [
  "calendar-check",
  "calendar-days",
  "check",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "dumbbell",
  "flame",
  "footprints",
  "leaf",
  "list-checks",
  "log-out",
  "minus",
  "moon",
  "plus",
  "sun",
  "sun-moon",
  "trash-2",
  "user-round",
  "x",
] as const;

export type IconName = (typeof ICON_NAMES)[number];
