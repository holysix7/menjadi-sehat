import { Card, Icon, ProgressBar } from "@/components/atoms";
import { useChallenge } from "@/hooks/use-challenge";
import type { ChallengeCardProps } from "./challenge-card.props";

// Pelengkap saja: kalau gagal dimuat atau minggu ini tidak ada jadwal latihan, kartunya tidak ditampilkan.
export const ChallengeCard = ({ today }: ChallengeCardProps) => {
  const { data: challenge } = useChallenge(today);
  if (!challenge || challenge.goal === 0) return null;

  const { goal, done, members } = challenge;
  const isReached = done >= goal;
  const isShared = members.length > 1;

  return (
    <Card aria-label="Tantangan minggu ini">
      <div className="flex items-center gap-4">
        <span className="bg-prima-soft text-prima grid size-12 shrink-0 place-items-center rounded-full">
          <Icon name="trophy" size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold tracking-tight">
            {isShared ? "Tantangan bareng minggu ini" : "Tantangan minggu ini"}
          </h2>
          <p className="text-muted">
            {isReached ? "Tercapai! " : ""}
            {done} dari {goal} latihan
          </p>
        </div>
      </div>
      <div className="mt-4">
        <ProgressBar value={Math.min(done, goal)} max={goal} barClassName="bg-prima" />
      </div>
      {isShared && (
        <ul className="mt-4 space-y-1">
          {members.map((member) => (
            <li key={member.id} className="flex justify-between gap-4">
              <span className="min-w-0 font-semibold break-words">{member.isMe ? "Lo" : member.name}</span>
              <span className="text-muted shrink-0 tabular-nums">{member.done} latihan</span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-muted mt-3 text-sm">
        Targetnya 80% dari semua latihan di jadwal minggu ini{isShared && ", digabung dari semua yang aktif"}.
      </p>
    </Card>
  );
};
