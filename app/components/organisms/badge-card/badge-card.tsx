import { Card } from "@/components/atoms";
import { BadgeItem } from "@/components/molecules";
import { badgesOf } from "@/lib/badge";
import type { BadgeCardProps } from "./badge-card.props";

export const BadgeCard = ({ workout, today }: BadgeCardProps) => {
  const badges = badgesOf(workout, today);

  return (
    <Card id="lencana" aria-label="Lencana" className="scroll-mt-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-extrabold tracking-tight">Lencana</h2>
        <p className="text-muted text-sm font-semibold tabular-nums">
          {badges.filter((badge) => badge.isEarned).length} dari {badges.length}
        </p>
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-4">
        {badges.map((badge) => (
          <BadgeItem key={badge.id} badge={badge} />
        ))}
      </ul>
      <p className="text-muted mt-5 text-sm">
        Dihitung sejak latihan pertama dan tidak hilang kalau lagi berhenti. Minggu penuh artinya semua latihan dari
        Senin sampai Minggu selesai; untuk 4 minggu harus berturut-turut.
      </p>
    </Card>
  );
};
