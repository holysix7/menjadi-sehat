import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Button, buttonVariants, Confetti, Icon, LevelFigure } from "@/components/atoms";
import { Notice } from "@/components/molecules";
import { useShareImage } from "@/hooks/use-share-image";
import { formatDate } from "@/lib/date";
import { fitnessAt } from "@/lib/fitness";
import { planDetail, planFor, planTitle, streak } from "@/lib/plan";
import { cn } from "@/lib/utils";
import type { FinishDialogProps } from "./finish-dialog.props";

// Terbuka sejak dipasang. Untuk menutupnya, induknya berhenti menampilkan komponen ini lewat onClose.
export const FinishDialog = ({ workout, today, date, reward, onClose }: FinishDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const { preview, error, canShare, create, share } = useShareImage();

  const { day } = planFor(workout, date);
  const { level } = fitnessAt(workout, today);
  const currentStreak = streak(workout, today);
  const title = planTitle(day);
  const detail = [planDetail(day), currentStreak > 1 && `${currentStreak}x beruntun`].filter(Boolean).join(", ");
  const news = [
    ...(reward.level ? [`Naik ke level ${reward.level.number}, ${reward.level.name}`] : []),
    ...reward.badges.map(({ name }) => `Lencana baru: ${name}`),
  ];

  // biome-ignore lint/correctness/useExhaustiveDependencies: isinya tidak berubah selama dialog terbuka
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Fokus ke dialognya, supaya tombolnya tidak tampil seperti sedang dipilih.
    dialog.focus();
    const figure = figureRef.current?.querySelector("svg");
    if (!figure) return;
    create({
      figure,
      eyebrow: "Latihan selesai",
      title,
      lines: [detail, ...news],
      footer: `${formatDate(date, { day: "numeric", month: "long", year: "numeric" })}, level ${level.name}`,
      fileName: `latihan-${date}.png`,
    });
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Latihan selesai"
      tabIndex={-1}
      onClose={onClose}
      className="bg-surface text-ink m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl p-5 text-center outline-none backdrop:bg-black/60"
    >
      <Confetti />
      <div
        ref={figureRef}
        className={cn("mx-auto grid size-32 place-items-center rounded-full", level.soft, level.text)}
      >
        <LevelFigure level={level.number} className="size-24" />
      </div>
      <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Latihan selesai!</h2>
      <p className="mt-1 font-semibold wrap-break-word">{title}</p>
      <p className="text-muted">{detail}</p>
      {news.length > 0 && (
        <ul className="bg-prima-soft text-prima mt-4 space-y-1 rounded-xl p-3 font-bold">
          {news.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {reward.badges.length > 0 && (
        <Link to="/riwayat#lencana" className={buttonVariants({ variant: "ghost", className: "mt-1" })}>
          Lihat lencana
        </Link>
      )}
      <div className="mt-5 text-left">{error && <Notice message={error} />}</div>
      <div className="grid grid-cols-2 gap-2">
        <Button size="lg" onClick={() => dialogRef.current?.close()}>
          Tutup
        </Button>
        {preview && !canShare ? (
          <a
            href={preview.url}
            download={preview.file.name}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <Icon name="download" /> Simpan
          </a>
        ) : (
          <Button variant="primary" size="lg" disabled={!preview} onClick={share}>
            <Icon name="share-2" /> Bagikan
          </Button>
        )}
      </div>
    </dialog>
  );
};
