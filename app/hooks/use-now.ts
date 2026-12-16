import { useEffect, useState } from "react";

/** Jam sekarang; diperbarui tiap menit dan saat aplikasi dibuka lagi. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return now;
}
