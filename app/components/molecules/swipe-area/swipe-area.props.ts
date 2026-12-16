import type { ReactNode } from "react";

export interface SwipeAreaProps {
  /** Jari digeser ke kanan. null = tidak ada halaman sebelumnya. */
  onPrevious: (() => void) | null;
  /** Jari digeser ke kiri. null = tidak ada halaman berikutnya. */
  onNext: (() => void) | null;
  children: ReactNode;
}
