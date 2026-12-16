import { useRef } from "react";
import { Button, buttonVariants, Icon } from "@/components/atoms";
import { Notice } from "@/components/molecules";
import { useShareImage } from "@/hooks/use-share-image";
import { formatDate } from "@/lib/date";
import { LEVELS } from "@/lib/fitness";
import { formatNumber } from "@/lib/utils";
import type { ShareLevelProps } from "./share-level.props";

export const ShareLevel = ({ getFigure, level, points, date }: ShareLevelProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { preview, error, canShare, create, share } = useShareImage();
  const eyebrow = `Level ${level.number} dari ${LEVELS.length}`;

  const open = () => {
    const figure = getFigure();
    if (!figure) return;
    dialogRef.current?.showModal();
    // Fokus ke dialognya, supaya tombol Tutup tidak tampil seperti sedang dipilih.
    dialogRef.current?.focus();
    const day = formatDate(date, { day: "numeric", month: "long", year: "numeric" });
    create({
      figure,
      eyebrow,
      title: level.name,
      lines: [level.description],
      ladder: level.number,
      footer: `${formatNumber(points)} poin dalam 28 hari, ${day}`,
      fileName: `level-${level.number}-${date}.png`,
    });
  };

  return (
    <>
      <Button onClick={open}>
        <Icon name="share-2" /> Bagikan level
      </Button>
      <dialog
        ref={dialogRef}
        aria-label="Bagikan level"
        tabIndex={-1}
        className="bg-surface text-ink m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl p-4 outline-none backdrop:bg-black/60"
      >
        {error && <Notice message={error} />}
        <div className="bg-sunken mx-auto mb-4 grid aspect-4/5 h-[min(52dvh,27rem)] max-w-full place-items-center overflow-hidden rounded-xl">
          {preview ? (
            <img src={preview.url} alt={`${eyebrow}, ${level.name}`} />
          ) : (
            !error && <p className="text-muted">Membuat gambar...</p>
          )}
        </div>
        <div className="space-y-2">
          {canShare && (
            <Button
              variant="primary"
              size="lg"
              onClick={async () => {
                if (await share()) dialogRef.current?.close();
              }}
            >
              <Icon name="share-2" /> Bagikan
            </Button>
          )}
          {preview && (
            <a
              href={preview.url}
              download={preview.file.name}
              className={buttonVariants({ variant: canShare ? "soft" : "primary", size: "lg" })}
            >
              <Icon name="download" /> Simpan gambar
            </a>
          )}
          <Button variant="ghost" size="lg" onClick={() => dialogRef.current?.close()}>
            Tutup
          </Button>
        </div>
      </dialog>
    </>
  );
};
