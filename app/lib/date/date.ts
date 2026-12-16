// Semua tanggal disimpan sebagai "YYYY-MM-DD" memakai waktu lokal, bukan UTC,
// supaya pergantian hari pas tengah malam di HP/laptop.

export function toKey(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function fromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Untuk nilai dari URL: menolak format salah dan tanggal yang tidak ada, misal 2026-02-31. */
export function isDateKey(value: string | null): value is string {
  return value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value) && toKey(fromKey(value)) === value;
}

export function addDays(key: string, n: number) {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** 0 = Senin ... 6 = Minggu */
export function weekdayIndex(key: string) {
  return (fromKey(key).getDay() + 6) % 7;
}

export function weekOf(key: string) {
  const monday = addDays(key, -weekdayIndex(key));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Bulan ditulis "YYYY-MM". */
export function monthDays(month: string) {
  const first = fromKey(`${month}-01`);
  const total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return Array.from({ length: total }, (_, i) => addDays(`${month}-01`, i));
}

export function addMonths(month: string, n: number) {
  const first = fromKey(`${month}-01`);
  return toKey(new Date(first.getFullYear(), first.getMonth() + n, 1)).slice(0, 7);
}

export function formatDate(key: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", options).format(fromKey(key));
}
