import type { IconName } from "@/lib/icons";

export interface IconProps {
  name: IconName;
  size?: number;
  /** Tebal garis bisa diatur dengan kelas, misal "*:stroke-3". */
  className?: string;
}
