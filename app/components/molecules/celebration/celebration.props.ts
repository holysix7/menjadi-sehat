import type { Reward } from "@/lib/badge";

export interface CelebrationProps {
  /** null = tidak ada yang dirayakan */
  reward: Reward | null;
  onClose: () => void;
}
