import type { ComponentProps } from "react";

export interface TextInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "onBlur"> {
  value: string;
  /** Dipanggil sekali saat selesai mengetik (pindah kolom atau Enter), bukan tiap huruf. */
  onCommit: (value: string) => void;
}
