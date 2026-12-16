import { useCallback, useEffect, useState } from "react";
import { createShareImage, type ShareImageInput } from "@/lib/share";

interface Preview {
  file: File;
  url: string;
}

// Gambarnya dibuat dulu, baru dibagikan lewat ketukan berikutnya. Safari hanya mengizinkan
// menu share dibuka langsung dari ketukan, tidak setelah menunggu gambar selesai.
export function useShareImage() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const create = useCallback(async (input: ShareImageInput) => {
    setPreview(null);
    setError(null);
    try {
      const file = await createShareImage(input);
      setPreview({ file, url: URL.createObjectURL(file) });
    } catch {
      setError("Gambar gagal dibuat. Coba lagi.");
    }
  }, []);

  /** Mengembalikan true kalau gambarnya jadi dibagikan. */
  const share = async () => {
    if (!preview) return false;
    setError(null);
    try {
      await navigator.share({ files: [preview.file] });
      return true;
    } catch (cause) {
      // AbortError = menu share ditutup tanpa memilih apa pun.
      const isCancelled = cause instanceof DOMException && cause.name === "AbortError";
      if (!isCancelled) setError("Gagal membagikan. Simpan gambarnya lalu bagikan manual.");
      return false;
    }
  };

  // Menu share hanya ada di HTTPS. Lewat http://192.168.x.x yang tersisa cuma simpan gambar.
  const canShare = preview !== null && !!navigator.canShare?.({ files: [preview.file] });

  return { preview, error, canShare, create, share };
}
