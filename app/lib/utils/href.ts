// Hari ini tidak ditulis di URL, jadi "/" tetap benar setelah lewat tengah malam.
export function dayHref(date: string, today: string) {
  return date === today ? "/" : `/?tanggal=${date}`;
}
