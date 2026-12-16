/** Angka dengan koma ala Indonesia, paling banyak satu angka di belakang koma: 2.5 -> "2,5". */
export function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value);
}
