import { useEffect } from "react";
import { Link } from "react-router";
import { Button, buttonVariants, Confetti, Icon } from "@/components/atoms";
import type { CelebrationProps } from "./celebration.props";

const AUTO_CLOSE_MS = 5000;

// Ditaruh di atas layar, supaya tombol untuk membatalkan centangan tidak tertutup.
// Pembungkus role="status" selalu ada, supaya isinya dibacakan pembaca layar saat muncul.
export const Celebration = ({ reward, onClose }: CelebrationProps) => {
  const hasReward = reward !== null && (reward.badges.length > 0 || reward.level !== null);

  // Lencana dan naik level tetap tampil sampai ditutup, supaya tidak terlewat.
  useEffect(() => {
    if (!reward || hasReward) return;
    const id = setTimeout(onClose, AUTO_CLOSE_MS);
    return () => clearTimeout(id);
  }, [reward, hasReward, onClose]);

  return (
    <>
      {reward && <Confetti />}
      <div
        role="status"
        aria-label="Perayaan"
        className="pointer-events-none fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-20 mx-auto max-w-md"
      >
        {reward && (
          <div className="bg-surface border-brand pointer-events-auto rounded-2xl border-2 p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <Icon name="party-popper" size={28} className="text-brand shrink-0" />
              <p className="flex-1 text-lg font-extrabold">Latihan selesai!</p>
              <Button variant="ghost" size="icon" aria-label="Tutup" onClick={onClose}>
                <Icon name="x" />
              </Button>
            </div>
            {hasReward && (
              <>
                <ul className="mt-2 space-y-1 font-semibold">
                  {reward.level && (
                    <li>
                      Naik ke level {reward.level.number}, {reward.level.name}
                    </li>
                  )}
                  {reward.badges.map(({ id, name }) => (
                    <li key={id}>Lencana baru: {name}</li>
                  ))}
                </ul>
                <Link
                  to={reward.badges.length > 0 ? "/riwayat#lencana" : "/riwayat"}
                  className={buttonVariants({ className: "mt-3 w-full" })}
                >
                  {reward.badges.length > 0 ? "Lihat lencana" : "Lihat level"}
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};
