import { useEffect, useRef, useState } from "react";
import { Button, buttonVariants, Icon } from "@/components/atoms";
import { Notice } from "@/components/molecules";
import { LEVELS } from "@/lib/fitness";
import { createLevelImage } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { ShareLevelProps } from "./share-level.props";

interface Preview {
  file: File;
  url: string;
}

// Gambarnya dibuat dulu dan ditampilkan, baru dibagikan lewat ketukan kedua. Safari hanya
// mengizinkan menu share dibuka langsung dari ketukan, tidak setelah menunggu gambar selesai.
export const ShareLevel = ({ getFigure, level, points, date }: ShareLevelProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Menu share hanya ada di HTTPS. Lewat http://192.168.x.x yang tersisa cuma simpan gambar.
  const canShare = preview !== null && !!navigator.canShare?.({ files: [preview.file] });

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const open = async () => {
    const figure = getFigure();
    if (!figure) return;
    setPreview(null);
    setError(null);
    dialogRef.current?.showModal();
    // Fokus ke dialognya, supaya tombol Tutup tidak tampil seperti sedang dipilih.
    dialogRef.current?.focus();
    try {
      const file = await createLevelImage({ figure, level, points, date });
      setPreview({ file, url: URL.createObjectURL(file) });
    } catch {
      setError("Gambar gagal dibuat. Coba lagi.");
    }
  };

  const share = async (file: File) => {
    setError(null);
    try {
      await navigator.share({ files: [file] });
      dialogRef.current?.close();
    } catch (cause) {
      // AbortError = menu share ditutup tanpa memilih apa pun.
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError("Gagal membagikan. Simpan gambarnya lalu bagikan manual.");
    }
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
            <img src={preview.url} alt={`Level ${level.number} dari ${LEVELS.length}, ${level.name}`} />
          ) : (
            !error && <p className="text-muted">Membuat gambar...</p>
          )}
        </div>
        <div className="space-y-2">
          {preview && canShare && (
            <Button variant="primary" size="lg" onClick={() => share(preview.file)}>
              <Icon name="share-2" /> Bagikan
            </Button>
          )}
          {preview && (
            <a
              href={preview.url}
              download={preview.file.name}
              className={cn(buttonVariants({ variant: canShare ? "soft" : "primary", size: "lg" }))}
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
